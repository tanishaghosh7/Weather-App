const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
require('dotenv').config()

const app = express();
const PORT= 5000;

app.use(cors())
app.use(express.json())

app.get('/api/weather', async(req,res)=>{
    const {city} = req.query;
    if(!city || typeof city !== 'string'){
        return res.status(400).json({error:'City query parameter is required.'});
    }
    try{
        const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${process.env.API_KEY}&q=${encodeURIComponent(city)}&days=7`);
        const data = await response.json();
        if(!response.ok){
            console.error('Weather API responded with status',response.status, data);
            return res.status(response.status).json({error: data?.error?.message || 'Failed to fetch from server.'});
        }
        return res.json(data);
    }
    catch(e){
        console.error("Weather API error: ",e);
        return res.status(500).json({error:'Error fetching weather data.'})
    }
})

app.listen(PORT,()=>{
    console.log('Server running on port', PORT);
})