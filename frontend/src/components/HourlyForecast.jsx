import { format, parse } from 'date-fns';
import { normalizeIconUrl } from '../utils/weather';
import './HourlyForecast.css';

const formatHourLabel = (rawTime, index) => {
  if (index === 0) return 'Now';
  const parsed = parse(rawTime, 'yyyy-MM-dd HH:mm', new Date(0));
  if (Number.isNaN(parsed.getTime())) return rawTime;
  return format(parsed, 'h a');
};

const HourlyForecast = ({ data = [], unit = 'C' }) => {
  const isMetric = unit === 'C';

  return (
    <section className="card hourly-section" aria-label="Hourly forecast">
      <h2 className="section-title">Next 24 Hours</h2>
      <div className="hourly-container">
        {data.map((hour, index) => {
          const temp = Math.round(isMetric ? hour.temp_c : hour.temp_f);
          return (
            <div
              className={`hour-card ${index === 0 ? 'hour-now' : ''}`}
              key={hour.time ?? index}
            >
              <div className="hour-time">{formatHourLabel(hour.time, index)}</div>
              <img
                src={normalizeIconUrl(hour.condition.icon)}
                alt={hour.condition.text}
                className="hour-icon"
              />
              <div className="hour-temp">{temp}°</div>
              <div className="hour-rain">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
                <span>{hour.chance_of_rain}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default HourlyForecast;
