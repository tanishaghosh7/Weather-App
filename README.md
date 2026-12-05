# Weather App

A full-stack weather forecast application built with React, TypeScript, Vite, and an Express backend proxy powered by [WeatherAPI](https://www.weatherapi.com/) and the Google Gemini Interactions API. Features an atmospheric glassmorphism UI that adapts to the searched city's local time of day and includes an AI weather Q&A assistant.

## Features

- **Current Weather & Metrics:** Displays current temperature, daily high/low, feels-like temperature, weather condition icon, local time, wind speed, humidity, UV index, and sunrise/sunset times.
- **City Search Autocomplete:** Debounced location search dropdown with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) and unambiguous coordinate selection.
- **Current Location Support:** One-click **My location** button using the browser Geolocation API.
- **Unit Toggle:** Switch seamlessly between `°C` / `km/h` and `°F` / `mph`.
- **Next 24 Hours Forecast:** Horizontal hourly strip starting from the searched city's current hour with temperature and rain probability.
- **Upcoming Multi-Day Forecast:** Daily forecast rows with precipitation chance, weather conditions, and relative temperature range bars.
- **Time-of-Day Themes:** Dynamic sunrise, day, sunset, and night gradient backgrounds based on the selected city's local time.
- **Ask Weather AI (Q&A):** Multi-turn weather Q&A assistant powered by Gemini (`gemini-4-hydrogen`) with quick-prompt suggestions grounded in the active city's live forecast.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, `date-fns`, CSS3
- **Backend:** Node.js, Express 5, `@google/genai`, `node-fetch`, `cors`, `dotenv`
- **APIs:** WeatherAPI (`forecast.json` & `search.json`), Google Gemini Interactions API

## Project Structure

```text
Weather-App/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CurrentWeather.jsx / .css
│   │   │   ├── HourlyForecast.jsx / .css
│   │   │   ├── SearchBar.jsx / .css
│   │   │   ├── WeatherAssistant.jsx / .css
│   │   │   └── WeeklyForecast.jsx / .css
│   │   ├── utils/
│   │   │   └── weather.js
│   │   ├── api.js
│   │   ├── App.tsx / .css
│   │   ├── index.css
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
└── server/
    ├── .env            # Local environment variables (do not commit)
    ├── index.js
    └── package.json
```

## Getting Started

### Prerequisites

- Node.js (v18+ recommended)
- A WeatherAPI key from [weatherapi.com](https://www.weatherapi.com/)
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/) (for the Ask Weather AI Q&A feature)

### 1. Backend Setup

```bash
cd server
npm install
```

Create a `server/.env` file with your API keys:

```env
API_KEY=your_weatherapi_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the Express server (runs on port `5000`):

```bash
npm start
```

### 2. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

## API Endpoints

The Express server exposes three endpoints so your API keys stay off the client:

- `GET /api/weather?city=<query>` — Fetches current weather, astronomy, hourly, and multi-day forecast data (`days=7`). Accepts a city name or `lat,lon` coordinates.
- `GET /api/search?q=<query>` — Returns matching city suggestions for queries of 2 or more characters.
- `POST /api/ai/ask` — Answers natural-language weather questions grounded in the active forecast using Gemini (`gemini-4-hydrogen`).

## Available Scripts

### Backend (`server/`)
- `npm start` — Start the Express proxy server (`node index.js`)

### Frontend (`frontend/`)
- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build for production (`tsc -b && vite build`)
- `npm run lint` — Run `oxlint`
- `npm run preview` — Preview the production build locally
