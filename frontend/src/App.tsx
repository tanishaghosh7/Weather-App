import { useEffect, useState } from 'react';
import { parse } from 'date-fns';
import './App.css';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import WeeklyForecast from './components/WeeklyForecast';
import WeatherAssistant from './components/WeatherAssistant';

type TempUnit = 'C' | 'F';

const getWeatherData = async (city: string) => {
  const response = await fetch(
    `http://localhost:5000/api/weather?city=${encodeURIComponent(city)}`
  );
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error || 'Failed to fetch weather data');
  }
  return data;
};

const getGradientClass = (hour: number) => {
  if (hour >= 6 && hour < 9) return 'bg-sunrise';
  if (hour >= 9 && hour < 17) return 'bg-day';
  if (hour >= 17 && hour < 20) return 'bg-sunset';
  return 'bg-night';
};

const getUpcomingHours = (forecastDays: any[], localtime?: string) => {
  const todayHours = forecastDays[0]?.hour ?? [];
  const tomorrowHours = forecastDays[1]?.hour ?? [];
  const combined = [...todayHours, ...tomorrowHours];

  if (!localtime || combined.length === 0) {
    return todayHours;
  }

  const localNow = parse(localtime, 'yyyy-MM-dd HH:mm', new Date(0));
  if (Number.isNaN(localNow.getTime())) {
    return todayHours;
  }

  const currentHourFloor = new Date(localNow);
  currentHourFloor.setMinutes(0, 0, 0);

  const upcoming = combined.filter((hourItem) => {
    const parsedHour = parse(hourItem.time, 'yyyy-MM-dd HH:mm', new Date(0));
    return parsedHour.getTime() >= currentHourFloor.getTime();
  });

  return (upcoming.length > 0 ? upcoming : todayHours).slice(0, 24);
};

function App() {
  const [city, setCity] = useState('Delhi, India');
  const [unit, setUnit] = useState<TempUnit>('C');
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState('');
  const [fallbackHour] = useState(() => new Date().getHours());

  const parsedLocalTime = weatherData?.location?.localtime
    ? parse(weatherData.location.localtime, 'yyyy-MM-dd HH:mm', new Date(0))
    : null;
  const hour =
    parsedLocalTime && !Number.isNaN(parsedLocalTime.getTime())
      ? parsedLocalTime.getHours()
      : fallbackHour;

  const gradientClass = getGradientClass(hour);

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getWeatherData(city);
        const today = data.forecast.forecastday[0];
        const {
          mintemp_c,
          maxtemp_c,
          mintemp_f,
          maxtemp_f,
        } = today.day;

        setWeatherData({
          current: {
            ...data.current,
            mintemp_c,
            maxtemp_c,
            mintemp_f,
            maxtemp_f,
          },
          astro: today.astro,
          hourly: getUpcomingHours(
            data.forecast.forecastday,
            data.location?.localtime
          ),
          weekly: data.forecast.forecastday.slice(1),
          location: data.location,
        });
      } catch (e) {
        setError(e instanceof Error ? e.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, [city]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCity(`${latitude.toFixed(4)},${longitude.toFixed(4)}`);
        setLocating(false);
      },
      (geoError) => {
        const message =
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location permission was denied.'
            : 'Unable to retrieve your current location.';
        setError(message);
        setLocating(false);
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className={`app ${gradientClass}`}>
      <main className="container">
        <div className="top-bar">
          <SearchBar
            onSearch={setCity}
            onUseLocation={handleUseLocation}
            locating={locating}
            loading={loading}
          />
          <div className="unit-toggle" role="group" aria-label="Temperature unit">
            <button
              type="button"
              className={`unit-btn ${unit === 'C' ? 'active' : ''}`}
              onClick={() => setUnit('C')}
              aria-pressed={unit === 'C'}
            >
              °C
            </button>
            <button
              type="button"
              className={`unit-btn ${unit === 'F' ? 'active' : ''}`}
              onClick={() => setUnit('F')}
              aria-pressed={unit === 'F'}
            >
              °F
            </button>
          </div>
        </div>

        {error && (
          <div className="status-banner status-error" role="alert">
            <span>{error}</span>
          </div>
        )}

        {loading && !weatherData && (
          <div className="skeleton-stack" aria-busy="true" aria-label="Loading forecast">
            <div className="skeleton-grid">
              <div className="card skeleton-card" />
              <div className="card skeleton-card" />
            </div>
            <div className="card skeleton-card skeleton-strip" />
            <div className="card skeleton-card" />
          </div>
        )}

        {weatherData && (
          <>
            <CurrentWeather
              data={weatherData.current}
              location={weatherData.location}
              astro={weatherData.astro}
              unit={unit}
            />
            <HourlyForecast data={weatherData.hourly} unit={unit} />
            <WeatherAssistant
              key={`${weatherData.location?.name}-${weatherData.location?.country}`}
              weather={weatherData}
              unit={unit}
            />
            <WeeklyForecast data={weatherData.weekly} unit={unit} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;
