import { format, parse } from 'date-fns';
import { normalizeIconUrl } from '../utils/weather';
import './CurrentWeather.css';

const getWindDescription = (value) => {
  if (value < 10) return 'Calm';
  if (value < 20) return 'Light breeze';
  if (value < 30) return 'Windy';
  return 'Very windy';
};

const getHumidityDescription = (value) => {
  if (value < 30) return 'Dry';
  if (value < 60) return 'Comfortable';
  if (value < 85) return 'Humid';
  return 'Very humid';
};

const getUVDescription = (value) => {
  if (value < 3) return 'Low';
  if (value < 6) return 'Moderate';
  if (value < 8) return 'High';
  if (value < 11) return 'Very high';
  return 'Extreme';
};

const formatLocalTime = (rawDate) => {
  const date = parse(rawDate, 'yyyy-MM-dd HH:mm', new Date(0));
  if (Number.isNaN(date.getTime())) return rawDate;
  return format(date, 'EEEE, h:mm a');
};

const CurrentWeather = ({ data, location, astro, unit = 'C' }) => {
  const { localtime, name, region, country } = location;
  const {
    temp_c,
    temp_f,
    condition,
    feelslike_c,
    feelslike_f,
    maxtemp_c,
    maxtemp_f,
    mintemp_c,
    mintemp_f,
    wind_kph,
    wind_mph,
    humidity,
    uv,
  } = data;

  const isMetric = unit === 'C';
  const temp = Math.round(isMetric ? temp_c : temp_f);
  const maxTemp = Math.round(isMetric ? maxtemp_c : maxtemp_f);
  const minTemp = Math.round(isMetric ? mintemp_c : mintemp_f);
  const feelsLike = Math.round(isMetric ? feelslike_c : feelslike_f);
  const windDisplay = isMetric
    ? `${Math.round(wind_kph)} km/h`
    : `${Math.round(wind_mph)} mph`;

  const subtitle = [region, country].filter(Boolean).join(', ');

  return (
    <section className="current-weather" aria-label="Current weather">
      <div className="card hero-card">
        <div className="hero-header">
          <div>
            <h1 className="city-name">{name}</h1>
            {subtitle && <p className="city-subtitle">{subtitle}</p>}
          </div>
          <span className="local-time">{formatLocalTime(localtime)}</span>
        </div>

        <div className="hero-main">
          <div className="temp-block">
            <span className="hero-temp">
              {temp}°<span className="temp-unit">{unit}</span>
            </span>
            <p className="temp-range">
              H: {maxTemp}° · L: {minTemp}° · Feels like {feelsLike}°
            </p>
          </div>

          <div className="condition-block">
            <img
              src={normalizeIconUrl(condition.icon)}
              alt={condition.text}
              className="hero-icon"
            />
            <span className="condition-text">{condition.text}</span>
          </div>
        </div>
      </div>

      <div className="card metrics-card">
        <div className="metric-tile">
          <div className="metric-label">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
              <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
              <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
            </svg>
            <span>Wind</span>
          </div>
          <div className="metric-value">{windDisplay}</div>
          <div className="metric-hint">{getWindDescription(wind_kph)}</div>
        </div>

        <div className="metric-tile">
          <div className="metric-label">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
            </svg>
            <span>Humidity</span>
          </div>
          <div className="metric-value">{humidity}%</div>
          <div className="metric-hint">{getHumidityDescription(humidity)}</div>
        </div>

        <div className="metric-tile">
          <div className="metric-label">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2" />
              <path d="M12 20v2" />
              <path d="m4.93 4.93 1.41 1.41" />
              <path d="m17.66 17.66 1.41 1.41" />
              <path d="M2 12h2" />
              <path d="M20 12h2" />
              <path d="m6.34 17.66-1.41 1.41" />
              <path d="m19.07 4.93-1.41 1.41" />
            </svg>
            <span>UV Index</span>
          </div>
          <div className="metric-value">{uv}</div>
          <div className="metric-hint">{getUVDescription(uv)}</div>
        </div>

        <div className="metric-tile">
          <div className="metric-label">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 2v4" />
              <path d="m4.93 10.93 1.41 1.41" />
              <path d="M2 18h2" />
              <path d="M20 18h2" />
              <path d="m19.07 10.93-1.41 1.41" />
              <path d="M22 22H2" />
              <path d="m8 6 4-4 4 4" />
              <path d="M16 18a4 4 0 0 0-8 0" />
            </svg>
            <span>Sun Cycle</span>
          </div>
          <div className="sun-times">
            <div>
              <span className="sun-tag">Sunrise</span>
              <strong>{astro?.sunrise ?? '--'}</strong>
            </div>
            <div>
              <span className="sun-tag">Sunset</span>
              <strong>{astro?.sunset ?? '--'}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CurrentWeather;
