# Weather App

A full-stack weather forecast application built with React, TypeScript, Vite, and an Express backend proxy powered by [WeatherAPI](https://www.weatherapi.com/). Features an atmospheric glassmorphism UI that adapts to the searched city's local time of day.

## Features

- **Current Weather & Metrics:** Displays current temperature, daily high/low, feels-like temperature, weather condition icon, local time, wind speed, humidity, UV index, and sunrise/sunset times.
- **City Search Autocomplete:** Debounced location search dropdown with keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`) and unambiguous coordinate selection.
- **Current Location Support:** One-click **My location** button using the browser Geolocation API.
- **Unit Toggle:** Switch seamlessly between `°C` / `km/h` and `°F` / `mph`.
- **Next 24 Hours Forecast:** Horizontal hourly strip starting from the searched city's current hour with temperature and rain probability.
- **Upcoming Multi-Day Forecast:** Daily forecast rows with precipitation chance, weather conditions, and relative temperature range bars.
- **Time-of-Day Themes:** Dynamic sunrise, day, sunset, and night gradient backgrounds based on the selected city's local time.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, `date-fns`, CSS3
- **Backend:** Node.js, Express 5, `node-fetch`, `cors`, `dotenv`
- **API:** WeatherAPI (`forecast.json` & `search.json`)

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

### 1. Backend Setup

```bash
cd server
npm install
```

Create a `server/.env` file with your API key:

```env
API_KEY=your_weatherapi_key_here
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

The Express server exposes two proxy endpoints so your API key stays off the client:

- `GET /api/weather?city=<query>` — Fetches current weather, astronomy, hourly, and multi-day forecast data (`days=7`). Accepts a city name or `lat,lon` coordinates.
- `GET /api/search?q=<query>` — Returns matching city suggestions for queries of 2 or more characters.

## Available Scripts

### Backend (`server/`)
- `npm start` — Start the Express proxy server (`node index.js`)

### Frontend (`frontend/`)
- `npm run dev` — Start the Vite development server
- `npm run build` — Type-check and build for production (`tsc -b && vite build`)
- `npm run lint` — Run `oxlint`
- `npm run preview` — Preview the production build locally
