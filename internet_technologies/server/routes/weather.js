import { Router } from "express";

const router = Router();

// Retrieve the weather for Paisley.
router.get("/", async (_req, res) => {
  try {
    // OpenWeather API key is stored in the environment variables for security.
    // Not sure whether JS has getenv() like in Php, so i used process.env.OPENWEATHER_API_KEY to get the key from the environment variables.
    const apiKey = process.env.OPENWEATHER_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ message: "OpenWeather API key is missing." });
    }

    const location = "lat=55.8456&lon=-4.4239";
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?${location}&appid=${apiKey}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?${location}&appid=${apiKey}&units=metric`;

    // Retrieve the current weather and forecast.
    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl),
    ]);

    if (!currentResponse.ok || !forecastResponse.ok) {
      throw new Error("OpenWeather could not retrieve the weather.");
    }

    const current = await currentResponse.json();
    const forecast = await forecastResponse.json();

    // Group forecast readings by date.
    const days = {};

    forecast.list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];

      if (!days[date]) {
        days[date] = {
          date,
          min: item.main.temp_min,
          max: item.main.temp_max,
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          rainChance: item.pop,
        };
      } else {
        days[date].min = Math.min(days[date].min, item.main.temp_min);
        days[date].max = Math.max(days[date].max, item.main.temp_max);
        days[date].rainChance = Math.max(days[date].rainChance, item.pop);
      }
    });

    res.json({
      current: {
        temperature: current.main.temp,
        feelsLike: current.main.feels_like,
        humidity: current.main.humidity,
        windSpeed: current.wind.speed,
        description: current.weather[0].description,
        icon: current.weather[0].icon,
      },
      forecast: Object.values(days).slice(0, 3),
    });
  } catch (error) {
    console.error("Weather request failed:", error.message);
    res.status(502).json({ message: "Weather information is currently unavailable." });
  }
});

export default router;
