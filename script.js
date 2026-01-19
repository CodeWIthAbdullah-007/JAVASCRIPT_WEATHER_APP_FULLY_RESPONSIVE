document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');
    const weatherCard = document.getElementById('weatherCard');
    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const errorMessage = document.getElementById('errorMessage');
    const bgWrapper = document.getElementById('bgWrapper');
    const themeBtn = document.getElementById('themeBtn');
    const themeIcon = document.getElementById('themeIcon');
    const cityName = document.getElementById('cityName');
    const tempValue = document.getElementById('tempValue');
    const humidityValue = document.getElementById('humidityValue');
    const windValue = document.getElementById('windValue');
    const weatherDesc = document.getElementById('weatherDesc');
    const weatherIcon = document.getElementById('weatherIcon');

    let isDarkMode = false;

    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const city = searchInput.value.trim();
            if (city) {
                fetchWeather(city);
            }
        });
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', toggleTheme);
    }

    async function fetchWeather(city) {
        showLoading();
        hideError();
        hideWeather();

        try {
            const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
            const geoRes = await fetch(geoUrl);
            const geoData = await geoRes.json();

            if (!geoData.results || geoData.results.length === 0) {
                throw new Error('City not found');
            }

            const { latitude, longitude, name } = geoData.results[0];

            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m`;
            const weatherRes = await fetch(weatherUrl);
            const weatherData = await weatherRes.json();

            updateUI(name, weatherData.current);
        } catch (err) {
            showError(err.message);
        } finally {
            hideLoading();
        }
    }

    function updateUI(city, current) {
        cityName.textContent = city;
        tempValue.textContent = Math.round(current.temperature_2m);
        humidityValue.textContent = `${current.relative_humidity_2m}%`;
        windValue.textContent = `${current.wind_speed_10m} km/h`;
        
        const description = getWeatherDescription(current.weather_code);
        weatherDesc.textContent = description;

        const iconClass = getWeatherIcon(current.weather_code, current.is_day);
        weatherIcon.className = `ph ${iconClass}`;

        updateBackground(current.weather_code, current.is_day);

        showWeather();
    }

    function updateBackground(code, isDay) {
        bgWrapper.className = 'background-wrapper';
        
        let bgClass = 'bg-clear-day';

        if ([95, 96, 99].includes(code)) {
            bgClass = 'bg-thunder';
        } else if ([71, 73, 75, 77, 85, 86].includes(code)) {
            bgClass = 'bg-snow';
        } else if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
            bgClass = 'bg-rain';
        } else if ([1, 2, 3, 45, 48].includes(code)) {
            bgClass = isDay ? 'bg-cloudy-day' : 'bg-cloudy-night';
        } else if (code === 0) {
            bgClass = isDay ? 'bg-clear-day' : 'bg-clear-night';
        }

        bgWrapper.classList.add(bgClass);
    }

    function getWeatherDescription(code) {
        const codes = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Fog',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            56: 'Light freezing drizzle',
            57: 'Dense freezing drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            66: 'Light freezing rain',
            67: 'Heavy freezing rain',
            71: 'Slight snow fall',
            73: 'Moderate snow fall',
            75: 'Heavy snow fall',
            77: 'Snow grains',
            80: 'Slight rain showers',
            81: 'Moderate rain showers',
            82: 'Violent rain showers',
            85: 'Slight snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with slight hail',
            99: 'Thunderstorm with heavy hail',
        };
        return codes[code] || 'Unknown';
    }

    function getWeatherIcon(code, isDay) {
        if ([95, 96, 99].includes(code)) return 'ph-cloud-lightning';
        if ([71, 73, 75, 77, 85, 86].includes(code)) return 'ph-snowflake';
        if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'ph-cloud-rain';
        if ([1, 2, 3, 45, 48].includes(code)) return 'ph-cloud';
        if (code === 0) return isDay ? 'ph-sun' : 'ph-moon';
        return 'ph-cloud';
    }

    function toggleTheme() {
        isDarkMode = !isDarkMode;
        if (isDarkMode) {
            document.body.classList.add('dark-mode');
            themeIcon.classList.replace('ph-moon', 'ph-sun');
        } else {
            document.body.classList.remove('dark-mode');
            themeIcon.classList.replace('ph-sun', 'ph-moon');
        }
    }

    function showLoading() {
        loading.classList.remove('hidden');
    }

    function hideLoading() {
        loading.classList.add('hidden');
    }

    function showError(msg) {
        errorDiv.classList.remove('hidden');
        errorMessage.textContent = msg;
    }

    function hideError() {
        errorDiv.classList.add('hidden');
    }

    function showWeather() {
        weatherCard.classList.remove('hidden');
    }

    function hideWeather() {
        weatherCard.classList.add('hidden');
    }
});