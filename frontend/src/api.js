export const getWeatherData = async (cityName) => {
    const response = await fetch(
        `http://localhost:5000/api/weather?city=${encodeURIComponent(cityName)}`
    );
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(data?.error || 'Failed to fetch weather data');
    }
    return data;
};