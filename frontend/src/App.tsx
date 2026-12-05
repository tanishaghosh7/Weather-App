import { useEffect, useState } from 'react'
import './App.css'
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import HourlyForecast from './components/HourlyForecast';
import WeeklyForecast from './components/WeeklyForecast';
import {parse} from 'date-fns'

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

const getGradientClass=(hour: number)=>{
  if(hour>=6&&hour<9) return 'bg-sunrise';
  if(hour>=9&&hour<17) return 'bg-day';
  if(hour>=17&&hour<20) return 'bg-sunset';
  return 'bg-night'
};

function App() {
  const [city, setCity] = useState('Delhi');
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(``);
  const [fallbackHour] = useState(() => new Date().getHours());

  const hour=weatherData?.location?.localtime?parse(
    weatherData.location.localtime,
    'yyyy-MM-dd HH:mm',
    new Date(0)
  ).getHours()
  : fallbackHour;
  
  const gradientClass=getGradientClass(hour);
  useEffect(()=>{
    const fetchWeather=async()=>{
      setLoading(true);
      setError('');
      try{
        const data=await getWeatherData(city);
        const {mintemp_c, maxtemp_c}= data.forecast.forecastday[0].day
        
        setWeatherData({
          current: {...data.current,mintemp_c,maxtemp_c},
          hourly: data.forecast.forecastday[0].hour,
          weekly: data.forecast.forecastday.slice(1),
          location: data.location
        })
      }
      catch(e){
        setError(e instanceof Error ? e.message : 'An error occurred');
      }
      finally{
        setLoading(false);
      }
    };
    fetchWeather();
  },[city]);

  console.log(weatherData)
;
  return (
    <div className={`app ${gradientClass}`}>
      <div className="container">
        <SearchBar onSearch={setCity}/>
        {loading && <p>Loading...</p>}
        {error &&<p>{error}</p>}
        {weatherData&&(
          <>
          <CurrentWeather
             data={weatherData.current}
             location={weatherData.location}
          />
          <HourlyForecast data={weatherData.hourly}/>
          <WeeklyForecast data={weatherData.weekly}/>
          </>
        )}
      </div>
    </div>
  )
}

export default App
