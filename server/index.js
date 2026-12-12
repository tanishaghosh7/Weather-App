const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const { GoogleGenAI } = require('@google/genai');
require('dotenv').config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json({ limit: '256kb' }));

function getGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return null;
    }
    return new GoogleGenAI({ apiKey });
}

function buildCompactForecast(weather, unit) {
    const isMetric = unit !== 'F';
    return {
        preferredUnit: isMetric ? '°C and km/h' : '°F and mph',
        location: weather.location,
        current: {
            temp: isMetric ? weather.current?.temp_c : weather.current?.temp_f,
            feelsLike: isMetric ? weather.current?.feelslike_c : weather.current?.feelslike_f,
            high: isMetric ? weather.current?.maxtemp_c : weather.current?.maxtemp_f,
            low: isMetric ? weather.current?.mintemp_c : weather.current?.mintemp_f,
            condition: weather.current?.condition?.text,
            wind: isMetric ? weather.current?.wind_kph : weather.current?.wind_mph,
            humidity: weather.current?.humidity,
            uv: weather.current?.uv,
        },
        astro: weather.astro
            ? { sunrise: weather.astro.sunrise, sunset: weather.astro.sunset }
            : null,
        hourlyNext24: (weather.hourly || []).map((h) => ({
            time: h.time,
            temp: isMetric ? h.temp_c : h.temp_f,
            condition: h.condition?.text,
            chanceOfRain: h.chance_of_rain,
        })),
        upcomingDays: (weather.weekly || []).map((d) => ({
            date: d.date,
            high: isMetric ? d.day?.maxtemp_c : d.day?.maxtemp_f,
            low: isMetric ? d.day?.mintemp_c : d.day?.mintemp_f,
            condition: d.day?.condition?.text,
            chanceOfRain: d.day?.daily_chance_of_rain,
        })),
    };
}

async function fetchWeatherApi(endpoint, params, res) {
    const query = new URLSearchParams({
        key: process.env.API_KEY || '',
        ...params,
    });
    try {
        const response = await fetch(`https://api.weatherapi.com/v1/${endpoint}?${query}`);
        const data = await response.json();
        if (!response.ok) {
            console.error('Weather API responded with status', response.status, data);
            return res.status(response.status).json({
                error: data?.error?.message || 'Failed to fetch from server.',
            });
        }
        return res.json(data);
    } catch (e) {
        console.error('Weather API error:', e);
        return res.status(500).json({ error: 'Error fetching weather data.' });
    }
}

app.get('/api/weather', async (req, res) => {
    const { city } = req.query;
    if (!city || typeof city !== 'string' || !city.trim()) {
        return res.status(400).json({ error: 'City query parameter is required.' });
    }
    return fetchWeatherApi('forecast.json', { q: city.trim(), days: '7' }, res);
});
app.get('/api/ai/test', async (req, res) => {
    console.log("GEMINI TEST ROUTE CALLED");
    try {
        const ai = getGeminiClient();

        const result = await ai.interactions.create({
            model: 'gemini-4-hydrogen',
            input: 'Say hello in one sentence.'
        });

        console.log('Full Gemini response:', JSON.stringify(result, null, 2));

        res.json({
            answer: result.output_text,
            status: result.status
        });

    } catch (error) {
        console.error('Gemini test failed:', error);
        res.status(500).json({ error: error.message });
    }
});
app.get('/api/search', async (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length < 2) {
        return res.json([]);
    }
    return fetchWeatherApi('search.json', { q: q.trim() }, res);
});

app.post('/api/ai/ask', async (req, res) => {
    const { question, weather, unit = 'C', previousInteractionId } = req.body || {};

    if (!question || typeof question !== 'string' || !question.trim()) {
        return res.status(400).json({ error: 'Please enter a question.' });
    }
    if (!weather || !weather.location || !weather.current) {
        return res.status(400).json({ error: 'Weather forecast context is required.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
        return res.status(503).json({
            error: 'GEMINI_API_KEY is not configured in server/.env.',
        });
    }

    const forecastContext = buildCompactForecast(weather, unit);
    const trimmedQuestion = question.trim().slice(0, 500);

    try {
        const request = {
    system_instruction: 'You are a concise, practical weather assistant inside a weather app. ' +
                'Answer the user question using ONLY the provided forecast JSON for the active city. ' +
                'Use the user preferredUnit, mention specific times or days when helpful, ' +
                'and keep replies clear and brief (2-4 short sentences). ' +
                'If the forecast data does not cover the question, state that plainly.',
    input: `Forecast data:\n${JSON.stringify(forecastContext)}\n\nQuestion: ${trimmedQuestion}`,
    ...(previousInteractionId
        ? { previous_interaction_id: previousInteractionId }
        : {}),
    generation_config: {
        thinking_level: 'low',
        max_output_tokens: 2048,
    },
};

let interaction;
try {
    interaction = await ai.interactions.create({ ...request, model: 'gemini-4-hydrogen' });
} catch (err) {
    if (err.status !== 503) throw err;
    console.log('Hydrogen busy, trying Flash-Lite');
    interaction = await ai.interactions.create({ ...request, model: 'gemini-3.5-flash-lite' });
}
        console.log('Gemini interaction response:');
        console.log(JSON.stringify(interaction, null, 2)); 
        console.log('Output text:', interaction.output_text);
        console.log('Interaction status:', interaction.status); 
        console.log('Interaction steps:', interaction.steps);

        if (!interaction.output_text) {
           return res.status(502).json({
           error: `Gemini returned no text (status: ${interaction.status}).`,
        });
    }

        return res.json({
            answer: interaction.output_text ,
            interactionId: interaction.id,
        });
    } catch (e) {
        console.error('Gemini API error:', e);
        const status = typeof e?.status === 'number' ? e.status : 500;
        return res.status(status).json({
            error: e?.message || 'Failed to get an answer from Gemini.',
        });
    }
});

app.listen(PORT, () => {
    console.log('Server running on port', PORT);
});
