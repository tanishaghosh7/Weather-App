# 🌦️ Weather App

A full-stack weather forecasting application that provides real-time weather information, hourly forecasts, weekly forecasts, and an AI-powered weather assistant.

The application allows users to search for weather conditions in different cities or use their current location to get local weather updates.

## ✨ Features

- **Current Weather:** View real-time temperature, weather conditions, humidity, wind speed, and other weather details.
- **City Search:** Search for weather information in different cities.
- **Location Detection:** Get weather updates based on your current location.
- **Hourly Forecast:** Check upcoming weather conditions hour by hour.
- **7-Day Forecast:** View the weather forecast for the upcoming week.
- **Temperature Conversion:** Switch between Celsius (°C) and Fahrenheit (°F).
- **AI Weather Assistant:** Get weather-related information and suggestions using Google Gemini.
- **Dynamic UI:** Background gradients change according to the time of day.

## 🛠️ Tech Stack

**Frontend**
- React
- TypeScript
- Vite
- CSS

**Backend**
- Node.js
- Express.js

**APIs**
- WeatherAPI – Weather information and forecasts.
- Google Gemini API – AI-powered weather assistance.

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm (comes with Node.js)
- A code editor such as VS Code

### 1. Clone the Repository

```bash
git clone https://github.com/tanishaghosh7/Weather-App.git
```

### 2. Navigate to the Project

```bash
cd Weather-App
```

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend directory and add:

```env
WEATHER_API_KEY=your_weather_api_key
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
```

Replace the placeholder values with your actual API keys.

### 5. Start the Backend

Run the backend using the start command configured in your `package.json`.

For example:

```bash
npm start
```

### 6. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🔑 API Configuration

This project uses:

- **WeatherAPI:** To retrieve current weather conditions and forecasts.
- **Google Gemini API:** To provide AI-powered weather assistance.

You can obtain API keys from:

- [WeatherAPI](https://www.weatherapi.com/)
- [Google AI Studio](https://aistudio.google.com/)

**Security Note:** Keep your API keys private. Never upload your `.env` file to GitHub. Use a `.env.example` file with placeholder values when sharing the project.

## 🔮 Future Improvements

- Add weather alerts and notifications.
- Improve AI assistant responses.
- Add more detailed weather visualizations.
- Improve responsiveness across different devices.
- Add additional weather-related features.

## 👩‍💻 Author

**Tanisha Ghosh**

- GitHub: [@tanishaghosh7](https://github.com/tanishaghosh7)

---

⭐ If you find this project useful, feel free to star the repository!