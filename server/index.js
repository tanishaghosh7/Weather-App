const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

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

app.get('/api/search', async (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length < 2) {
        return res.json([]);
    }
    return fetchWeatherApi('search.json', { q: q.trim() }, res);
});

app.listen(PORT, () => {
    console.log('Server running on port', PORT);
});
