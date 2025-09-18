const apiKey = "794d631cd5c6459bada641c1b11acfd2"; // OpenWeatherMap
const geoKey = "fbdcf39263mshd7314ecc661a203p160df5jsn9cda8ab0e327"; // GeoDB

// 🌈 Enhanced Weather Data Configuration
const weatherConfig = {
  units: 'metric',
  lang: 'en'
};

function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}

function showLoading() {
  document.getElementById("weatherResult").innerHTML = "<p id='loadingText'>⏳ Fetching weather…</p>";
}

function saveToCache(key, data) {
  localStorage.setItem(key, JSON.stringify({ timestamp: new Date().getTime(), data }));
}

function loadFromCache(key, maxAgeMinutes = 30) {
  const cached = localStorage.getItem(key);
  if (!cached) return null;
  const { timestamp, data } = JSON.parse(cached);
  const age = (new Date().getTime() - timestamp) / 60000;
  return age <= maxAgeMinutes ? data : null;
}

function showResult(resultHTML, lat = null, lon = null, weatherData = null) {
  setTimeout(() => {
    let mapEmbed = "";
    if (lat && lon) {
      mapEmbed = `
        <div id="map" style="margin-top:20px;">
          <iframe width="100%" height="200" style="border:0; border-radius: 12px;" loading="lazy"
            src="https://www.google.com/maps?q=${lat},${lon}&z=12&output=embed"></iframe>
        </div>`;
    }
    
    // Generate enhanced widgets if weather data is available
    let widgetsHTML = "";
    if (weatherData) {
      widgetsHTML = generateWeatherWidgets(weatherData, lat, lon);
    }
    
    document.getElementById("weatherResult").innerHTML = resultHTML + mapEmbed + widgetsHTML;
  }, 3000);
}

// 🌈 Enhanced Weather Widget Functions

function generateWeatherWidgets(data, lat, lon) {
  return `
    <div class="weather-widgets">
      ${generateAnimatedWeatherIcon(data)}
      ${generateAirQualityWidget(lat, lon)}
      ${generateSunriseSunsetWidget(data)}
      ${generateMoonPhaseWidget()}
      ${generateWeatherRadarWidget(lat, lon)}
    </div>
  `;
}

function generateAnimatedWeatherIcon(data) {
  const weatherMain = data.weather[0].main.toLowerCase();
  const weatherIcon = getAnimatedWeatherIcon(weatherMain, data.weather[0].description);
  
  return `
    <div class="widget">
      <h3>🌤️ Current Weather</h3>
      <div class="weather-icon-container">
        ${weatherIcon}
      </div>
      <p><strong>${data.weather[0].description}</strong></p>
      <p>Feels like ${data.main.feels_like}°C</p>
    </div>
  `;
}

function getAnimatedWeatherIcon(weatherMain, description) {
  const iconContent = {
    'clear': '☀️',
    'clouds': '☁️',
    'rain': '🌧️',
    'drizzle': '🌦️',
    'thunderstorm': '⛈️',
    'snow': '❄️',
    'mist': '🌫️',
    'fog': '🌫️'
  };

  const icon = iconContent[weatherMain] || '🌤️';
  
  let animationElements = '';
  let iconClass = weatherMain;

  switch (weatherMain) {
    case 'rain':
    case 'drizzle':
      iconClass = 'rainy';
      animationElements = `
        <div class="rain-drop"></div>
        <div class="rain-drop"></div>
        <div class="rain-drop"></div>
        <div class="rain-drop"></div>
        <div class="rain-drop"></div>
      `;
      break;
    case 'snow':
      iconClass = 'snowy';
      animationElements = `
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
        <div class="snowflake">❆</div>
        <div class="snowflake">❄</div>
        <div class="snowflake">❅</div>
      `;
      break;
    case 'clear':
      iconClass = 'sunny';
      break;
    case 'clouds':
      iconClass = 'cloudy cloud-move';
      break;
  }

  return `
    <div class="weather-icon ${iconClass}">
      ${icon}
      ${animationElements}
    </div>
  `;
}

function generateAirQualityWidget(lat, lon) {
  // Air quality will be fetched separately
  return `
    <div class="widget">
      <h3>🌬️ Air Quality</h3>
      <div id="air-quality-content">
        <p>Loading air quality data...</p>
      </div>
    </div>
  `;
}

function generateSunriseSunsetWidget(data) {
  const sunrise = new Date(data.sys.sunrise * 1000);
  const sunset = new Date(data.sys.sunset * 1000);
  const now = new Date();
  
  const sunriseTime = sunrise.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const sunsetTime = sunset.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  // Calculate sun position (0-100%)
  const dayLength = sunset - sunrise;
  const timeFromSunrise = now - sunrise;
  let sunPosition = (timeFromSunrise / dayLength) * 100;
  
  // Clamp between 0 and 100
  sunPosition = Math.max(0, Math.min(100, sunPosition));
  
  const isDaytime = now >= sunrise && now <= sunset;
  const statusText = isDaytime ? 
    `Sun is ${sunPosition.toFixed(0)}% across the sky` : 
    now < sunrise ? 'Before sunrise' : 'After sunset';

  return `
    <div class="widget">
      <h3>🌅 Sun Timeline</h3>
      <div class="sun-timeline">
        <div class="sun-progress" style="left: ${sunPosition}%"></div>
      </div>
      <div class="timeline-labels">
        <span>🌅 ${sunriseTime}</span>
        <span>${statusText}</span>
        <span>🌇 ${sunsetTime}</span>
      </div>
    </div>
  `;
}

function generateMoonPhaseWidget() {
  return `
    <div class="widget">
      <h3>🌙 Moon Phase</h3>
      <div id="moon-phase-content">
        <p>Loading moon phase data...</p>
      </div>
    </div>
  `;
}

function generateWeatherRadarWidget(lat, lon) {
  if (!lat || !lon) return '';
  
  return `
    <div class="widget">
      <h3>🌪️ Weather Radar</h3>
      <div class="radar-container">
        <iframe class="radar-map" 
          src="https://embed.windy.com/embed2.html?lat=${lat}&lon=${lon}&detailLat=${lat}&detailLon=${lon}&width=650&height=450&zoom=8&level=surface&overlay=radar&product=radar&menu=&message=&marker=&calendar=now&pressure=&type=map&location=coordinates&detail=&metricWind=default&metricTemp=default&radarRange=-1"
          frameborder="0"></iframe>
      </div>
    </div>
  `;
}

// Fetch additional weather data
async function fetchAirQuality(lat, lon) {
  try {
    const response = await fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${apiKey}`);
    const data = await response.json();
    
    const aqi = data.list[0].main.aqi;
    const aqiLabels = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    const aqiColors = ['', 'aqi-good', 'aqi-moderate', 'aqi-unhealthy-sensitive', 'aqi-unhealthy', 'aqi-very-unhealthy'];
    const aqiDescriptions = [
      '',
      'Air quality is satisfactory',
      'Air quality is acceptable',
      'Unhealthy for sensitive groups',
      'Unhealthy for everyone',
      'Very unhealthy conditions'
    ];
    
    const aqiPercent = (aqi / 5) * 100;
    
    document.getElementById('air-quality-content').innerHTML = `
      <div class="air-quality-meter">
        <div class="air-quality-bar ${aqiColors[aqi]}" style="width: ${aqiPercent}%"></div>
      </div>
      <p><strong>AQI: ${aqi}/5 - ${aqiLabels[aqi]}</strong></p>
      <p class="aqi-description">${aqiDescriptions[aqi]}</p>
      <small>PM2.5: ${data.list[0].components.pm2_5?.toFixed(1) || 'N/A'} μg/m³</small>
    `;
  } catch (error) {
    document.getElementById('air-quality-content').innerHTML = `
      <p style="color: #999;">Air quality data unavailable</p>
    `;
  }
}

async function fetchMoonPhase() {
  try {
    // Calculate moon phase based on current date
    const now = new Date();
    const moonPhase = calculateMoonPhase(now);
    
    document.getElementById('moon-phase-content').innerHTML = `
      <div class="moon-phase ${moonPhase.class}"></div>
      <p><strong>${moonPhase.name}</strong></p>
      <p>${moonPhase.illumination}% illuminated</p>
      <small>Next: ${moonPhase.next}</small>
    `;
  } catch (error) {
    document.getElementById('moon-phase-content').innerHTML = `
      <p style="color: #999;">Moon phase data unavailable</p>
    `;
  }
}

function calculateMoonPhase(date) {
  // Simplified moon phase calculation
  const knownNewMoon = new Date(2024, 0, 11); // January 11, 2024
  const lunarCycle = 29.53058867; // days
  
  const daysSinceNewMoon = (date - knownNewMoon) / (1000 * 60 * 60 * 24);
  const currentPhase = (daysSinceNewMoon % lunarCycle) / lunarCycle;
  
  const phases = [
    { name: 'New Moon', class: 'new-moon', min: 0, max: 0.0625 },
    { name: 'Waxing Crescent', class: 'waxing-crescent', min: 0.0625, max: 0.1875 },
    { name: 'First Quarter', class: 'first-quarter', min: 0.1875, max: 0.3125 },
    { name: 'Waxing Gibbous', class: 'waxing-gibbous', min: 0.3125, max: 0.4375 },
    { name: 'Full Moon', class: 'full-moon', min: 0.4375, max: 0.5625 },
    { name: 'Waning Gibbous', class: 'waning-gibbous', min: 0.5625, max: 0.6875 },
    { name: 'Last Quarter', class: 'last-quarter', min: 0.6875, max: 0.8125 },
    { name: 'Waning Crescent', class: 'waning-crescent', min: 0.8125, max: 1.0 }
  ];
  
  const phase = phases.find(p => currentPhase >= p.min && currentPhase < p.max) || phases[0];
  
  // Calculate illumination percentage
  let illumination;
  if (currentPhase <= 0.5) {
    illumination = currentPhase * 2 * 100;
  } else {
    illumination = (1 - currentPhase) * 2 * 100;
  }
  
  const nextPhaseIndex = (phases.indexOf(phase) + 1) % phases.length;
  const nextPhase = phases[nextPhaseIndex];
  
  return {
    name: phase.name,
    class: phase.class,
    illumination: Math.round(illumination),
    next: nextPhase.name
  };
}

async function getWeather() {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return;
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  showLoading();

  try {
    let data = loadFromCache(city);
    if (!data) {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error("City not found");
      data = await response.json();
      saveToCache(city, data);
    }

    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    const result = `
      <div class="weather-main-info">
        <h2 style="color: white; font-weight: 600; margin-bottom: 1rem;">${data.name}, ${data.sys.country}</h2>
        <div style="display: flex; align-items: center; justify-content: center; gap: 20px; margin: 20px 0;">
          <img src="${iconUrl}" alt="Weather icon" width="80" />
          <div style="text-align: left;">
            <p style="font-size: 2rem; margin: 5px 0; font-weight: 700; color: white;"><strong>${data.main.temp}°C</strong></p>
            <p style="margin: 5px 0; color: rgba(255,255,255,0.9); font-weight: 500;">💨 Wind: ${data.wind.speed} m/s</p>
            <p style="margin: 5px 0; color: rgba(255,255,255,0.9); font-weight: 500;">💧 Humidity: ${data.main.humidity}%</p>
          </div>
        </div>
      </div>
    `;
    showResult(result, data.coord.lat, data.coord.lon, data);
    
    // Fetch additional data for widgets
    setTimeout(() => {
      fetchAirQuality(data.coord.lat, data.coord.lon);
      fetchMoonPhase();
    }, 3500);
  } catch (err) {
    const cached = loadFromCache(city);
    if (cached) {
      const iconUrl = `https://openweathermap.org/img/wn/${cached.weather[0].icon}@2x.png`;
      const result = `
        <div class="weather-main-info">
          <h2 style="color: white; font-weight: 600; margin-bottom: 1rem;">${cached.name}, ${cached.sys.country}</h2>
          <div style="display: flex; align-items: center; justify-content: center; gap: 20px; margin: 20px 0;">
            <img src="${iconUrl}" alt="Weather icon" width="80" />
            <div style="text-align: left;">
              <p style="font-size: 2rem; margin: 5px 0; font-weight: 700; color: white;"><strong>${cached.main.temp}°C</strong> <small style="opacity: 0.7;">(cached)</small></p>
              <p style="margin: 5px 0; color: rgba(255,255,255,0.9); font-weight: 500;">💨 Wind: ${cached.wind.speed} m/s</p>
              <p style="margin: 5px 0; color: rgba(255,255,255,0.9); font-weight: 500;">💧 Humidity: ${cached.main.humidity}%</p>
            </div>
          </div>
        </div>
      `;
      showResult(result, cached.coord.lat, cached.coord.lon, cached);
      
      // Fetch additional data for widgets
      setTimeout(() => {
        fetchAirQuality(cached.coord.lat, cached.coord.lon);
        fetchMoonPhase();
      }, 3500);
    } else {
      showResult("<p style='color:red;'>City not found and no cached data available.</p>");
    }
  }
}

function getWeatherByGPS() {
  showLoading();
  if (!navigator.geolocation) {
    showResult("<p style='color:red;'>Geolocation not supported.</p>");
    return;
  }

  navigator.geolocation.getCurrentPosition(async (pos) => {
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

    try {
      let data = loadFromCache("gps");
      if (!data) {
        const response = await fetch(apiUrl);
        if (!response.ok) throw new Error("Location error");
        data = await response.json();
        saveToCache("gps", data);
      }

      const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
      const result = `
        <div class="weather-main-info">
          <h2 style="color: white; font-weight: 600; margin-bottom: 1rem;">${data.name}, ${data.sys.country}</h2>
          <div style="display: flex; align-items: center; justify-content: center; gap: 20px; margin: 20px 0;">
            <img src="${iconUrl}" alt="Weather icon" width="80" />
            <div style="text-align: left;">
              <p style="font-size: 2rem; margin: 5px 0; font-weight: 700; color: white;"><strong>${data.main.temp}°C</strong></p>
              <p style="margin: 5px 0; color: rgba(255,255,255,0.9); font-weight: 500;">💨 Wind: ${data.wind.speed} m/s</p>
              <p style="margin: 5px 0; color: rgba(255,255,255,0.9); font-weight: 500;">💧 Humidity: ${data.main.humidity}%</p>
            </div>
          </div>
          <p style="color: rgba(255,255,255,0.7); font-size: 14px; margin-top: 1rem;">📍 Current location</p>
        </div>
      `;
      showResult(result, lat, lon, data);
      
      // Fetch additional data for widgets
      setTimeout(() => {
        fetchAirQuality(lat, lon);
        fetchMoonPhase();
      }, 3500);
    } catch {
      showResult("<p style='color:red;'>Could not fetch location-based weather.</p>");
    }
  });
}

// 🔽 Autocomplete & dropdown logic

const cityInput = document.getElementById("cityInput");
const suggestions = document.getElementById("suggestions");
const dropdownBtn = document.getElementById("dropdownBtn");

async function fetchSuggestions(query = "") {
  try {
    const res = await fetch(`https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${query}&limit=10`, {
      method: 'GET',
      headers: {
        'X-RapidAPI-Key': geoKey,
        'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com'
      }
    });

    const data = await res.json();
    suggestions.innerHTML = "";

    data.data.forEach(city => {
      const li = document.createElement("li");
      li.textContent = `${city.city}, ${city.countryCode}`;
      li.addEventListener("click", () => {
        cityInput.value = `${city.city}, ${city.countryCode}`;
        suggestions.innerHTML = "";
        getWeather();
      });
      suggestions.appendChild(li);
    });
  } catch (err) {
    console.error("GeoDB fetch error", err);
  }
}

// Show suggestions when typing
cityInput.addEventListener("input", () => {
  const query = cityInput.value.trim();
  if (query.length >= 2) {
    fetchSuggestions(query);
  } else {
    suggestions.innerHTML = "";
  }
});

// Show top cities when clicking ▼
function toggleSuggestions() {
  const query = cityInput.value.trim();
  if (query.length === 0) {
    fetchSuggestions(); // fetch top cities when dropdown is clicked
  }
}
