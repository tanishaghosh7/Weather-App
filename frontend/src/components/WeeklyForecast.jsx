import { format, parseISO } from 'date-fns';
import { normalizeIconUrl } from '../utils/weather';
import './WeeklyForecast.css';

const WeeklyForecast = ({ data = [], unit = 'C' }) => {
  if (!data.length) return null;

  const isMetric = unit === 'C';
  const mins = data.map((d) => (isMetric ? d.day.mintemp_c : d.day.mintemp_f));
  const maxs = data.map((d) => (isMetric ? d.day.maxtemp_c : d.day.maxtemp_f));
  const weekMin = Math.min(...mins);
  const weekMax = Math.max(...maxs);
  const span = Math.max(weekMax - weekMin, 1);

  return (
    <section className="card weekly-section" aria-label="Upcoming forecast">
      <h2 className="section-title">Upcoming Forecast</h2>
      <div className="day-container">
        {data.map((day, index) => {
          const low = isMetric ? day.day.mintemp_c : day.day.mintemp_f;
          const high = isMetric ? day.day.maxtemp_c : day.day.maxtemp_f;
          const leftPct = ((low - weekMin) / span) * 100;
          const widthPct = Math.max(((high - low) / span) * 100, 8);

          return (
            <div className="day-row" key={day.date ?? index}>
              <div className="day-label">
                {index === 0 ? 'Tomorrow' : format(parseISO(day.date), 'EEE')}
              </div>

              <div className="day-rain">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                </svg>
                <span>{day.day.daily_chance_of_rain}%</span>
              </div>

              <div className="day-condition">
                <img
                  src={normalizeIconUrl(day.day.condition.icon)}
                  alt={day.day.condition.text}
                  className="day-icon"
                />
                <span className="day-text">{day.day.condition.text}</span>
              </div>

              <div className="day-temp-group">
                <span className="temp-low">{Math.round(low)}°</span>
                <div className="temp-bar-track" aria-hidden="true">
                  <div
                    className="temp-bar-fill"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(widthPct, 100 - leftPct)}%`,
                    }}
                  />
                </div>
                <span className="temp-high">{Math.round(high)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default WeeklyForecast;
