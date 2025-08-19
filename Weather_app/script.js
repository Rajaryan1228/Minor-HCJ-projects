document.addEventListener("DOMContentLoaded", () => {
  const cityInput = document.getElementById("city-input");
  const getWeatherBtn = document.getElementById("get-weather-btn");
  const geoBtn = document.getElementById("geo-btn");
  const weatherInfo = document.getElementById("weather-info");
  const cityNameDisplay = document.getElementById("city-name");
  const temperatureDisplay = document.getElementById("temperature");
  const descriptionDisplay = document.getElementById("description");
  const weatherIcon = document.getElementById("weather-icon");
  const errorMessage = document.getElementById("error-message");
  const loader = document.getElementById("loader");
  const historyContainer = document.getElementById("history");
  const forecastContainer = document.getElementById("forecast");
  const celsiusBtn = document.getElementById("celsius-btn");
  const fahrenheitBtn = document.getElementById("fahrenheit-btn");

  const API_KEY = "97e44778536e9ce73c3636a039a56234";
  let currentUnit = "metric"; // or "imperial"
  let searchHistory = JSON.parse(localStorage.getItem("searchHistory")) || [];

  function getWeatherEmoji(main) {
    if (!main) return "❓";
    switch (main.toLowerCase()) {
      case "clear": return "☀️";
      case "clouds": return "☁️";
      case "rain": return "🌧️";
      case "drizzle": return "🌦️";
      case "thunderstorm": return "⛈️";
      case "snow": return "❄️";
      case "mist":
      case "fog":
      case "haze": return "🌫️";
      case "smoke": return "💨";
      case "tornado": return "🌪️";
      default: return "🌈";
    }
  }

  function setBodyTheme(main) {
    console.log("Applying theme for weather condition:", main);
    document.body.classList.remove(
      'theme-clear', 'theme-clouds', 'theme-rain', 'theme-drizzle',
      'theme-thunderstorm', 'theme-snow', 'theme-mist', 'theme-haze',
      'theme-fog', 'theme-tornado', 'theme-default'
    );
    if (!main) {
      document.body.classList.add('theme-default');
      return;
    }
    switch (main.toLowerCase()) {
      case "clear": document.body.classList.add('theme-clear'); break;
      case "clouds": document.body.classList.add('theme-clouds'); break;
      case "rain": document.body.classList.add('theme-rain'); break;
      case "drizzle": document.body.classList.add('theme-drizzle'); break;
      case "thunderstorm": document.body.classList.add('theme-thunderstorm'); break;
      case "snow": document.body.classList.add('theme-snow'); break;
      case "mist":
      case "haze":
      case "fog": document.body.classList.add('theme-mist'); break;
      case "tornado": document.body.classList.add('theme-tornado'); break;
      default: document.body.classList.add('theme-default');
    }
  }

  function setLoader(show) {
    loader.classList.toggle("hidden", !show);
  }

  function updateHistory(city) {
    searchHistory = searchHistory.filter((c) => c.toLowerCase() !== city.toLowerCase());
    searchHistory.unshift(city);
    if (searchHistory.length > 6) searchHistory.pop();
    localStorage.setItem("searchHistory", JSON.stringify(searchHistory));
    renderHistory();
  }

  function renderHistory() {
    historyContainer.innerHTML = "";
    searchHistory.forEach((city) => {
      const btn = document.createElement("button");
      btn.className = "history-btn";
      btn.textContent = city;
      btn.onclick = () => {
        cityInput.value = city;
        getWeather(city);
      };
      historyContainer.appendChild(btn);
    });
  }

  async function fetchWeatherData(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("City not found");
    return await response.json();
  }

  async function fetchForecast(city) {
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=${currentUnit}&appid=${API_KEY}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Forecast not found");
    return await response.json();
  }

  function displayWeatherData(data) {
    const { name, main, weather } = data;
    cityNameDisplay.textContent = name || "";
    temperatureDisplay.textContent =
      main && typeof main.temp !== "undefined"
        ? `Temperature: ${main.temp.toFixed(1)}${currentUnit === "metric" ? "°C" : "°F"}`
        : "";
    descriptionDisplay.textContent =
      weather && weather[0] && weather.description ? weather.description : "";

    if (weather && weather && weather.main) {
      weatherIcon.textContent = getWeatherEmoji(weather.main);
      weatherIcon.style.display = "inline";
      setBodyTheme(weather.main);
    } else {
      weatherIcon.textContent = "";
      weatherIcon.style.display = "none";
      setBodyTheme(null);
    }

    weatherInfo.classList.remove("hidden");
    errorMessage.classList.add("hidden");
  }

  function displayForecast(data) {
    const forecastList = data.list.filter(
      (item) => item.dt_txt && item.dt_txt.includes("12:00:00")
    );
    forecastContainer.innerHTML = "";

    forecastList.slice(0, 5).forEach((item) => {
      const dayName = new Date(item.dt * 1000).toLocaleDateString(undefined, { weekday: "short" });
      const temp = item.main && typeof item.main.temp !== "undefined" ? item.main.temp.toFixed(1) : "--";

      let mainWeather = "";
      if (item.weather && Array.isArray(item.weather) && item.weather.length > 0) {
        mainWeather = item.weather[0].main || "";
      }
      const iconEmoji = getWeatherEmoji(mainWeather);
      const mainDesc = mainWeather ? mainWeather : "";

      const card = `
        <div class="forecast-card">
          <div class="forecast-day">${dayName}</div>
          <span class="forecast-icon weather-emoji">${iconEmoji}</span>
          <div class="forecast-temp">${temp}${currentUnit === "metric" ? "°C" : "°F"}</div>
          <div>${mainDesc}</div>
        </div>
      `;
      forecastContainer.insertAdjacentHTML("beforeend", card);
    });
    forecastContainer.classList.remove("hidden");
  }

  function showError(msg = "City not found! Please try again.") {
    weatherInfo.classList.add("hidden");
    forecastContainer.classList.add("hidden");
    setLoader(false);
    errorMessage.textContent = msg;
    errorMessage.classList.remove("hidden");
  }

  async function getWeather(city) {
    setLoader(true);
    errorMessage.classList.add("hidden");
    try {
      const data = await fetchWeatherData(city);
      updateHistory(city);
      displayWeatherData(data);
      const forecastData = await fetchForecast(city);
      displayForecast(forecastData);
    } catch (err) {
      showError();
    }
    setLoader(false);
  }

  getWeatherBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) return;
    getWeather(city);
  });

  cityInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") getWeatherBtn.click();
  });

  geoBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showError("Geolocation is not supported!");
      return;
    }
    setLoader(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=${currentUnit}&appid=${API_KEY}`;
          const response = await fetch(url);
          if (!response.ok) throw new Error();
          const data = await response.json();
          displayWeatherData(data);
          updateHistory(data.name);
          const forecast = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&units=${currentUnit}&appid=${API_KEY}`
          );
          const foreData = await forecast.json();
          displayForecast(foreData);
        } catch {
          showError("Couldn't get weather for your location.");
        }
        setLoader(false);
      },
      () => {
        showError("Location access denied.");
        setLoader(false);
      }
    );
  });

  celsiusBtn.addEventListener("click", () => {
    if (currentUnit !== "metric") {
      currentUnit = "metric";
      celsiusBtn.classList.add("active");
      fahrenheitBtn.classList.remove("active");
      const city = cityNameDisplay.textContent || cityInput.value.trim();
      if (city) getWeather(city);
    }
  });

  fahrenheitBtn.addEventListener("click", () => {
    if (currentUnit !== "imperial") {
      currentUnit = "imperial";
      fahrenheitBtn.classList.add("active");
      celsiusBtn.classList.remove("active");
      const city = cityNameDisplay.textContent || cityInput.value.trim();
      if (city) getWeather(city);
    }
  });

  // Load search history on page load
  renderHistory();
});
