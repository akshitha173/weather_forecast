const apiKey = "18d75078feede6c6708a250b2cda9fa1";

const cityInput = document.getElementById("cityInput");
const clearBtn = document.getElementById("clearBtn");
const weatherInfo = document.getElementById("weatherInfo");

document
  .getElementById("getWeatherBtn")
  .addEventListener("click", fetchWeather);

// Show/Hide clear button when typing
cityInput.addEventListener("input", () => {
  clearBtn.style.display = cityInput.value ? "inline-block" : "none";
});

// Clear input when clicking ❌
clearBtn.addEventListener("click", () => {
  cityInput.value = "";
  clearBtn.style.display = "none";
  weatherInfo.innerHTML = "";
});

async function fetchWeather() {
  const city = cityInput.value.trim();
  if (!city) return;

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("City not found or API error");
    }

    const data = await response.json();
    displayMainWeather(data);
  } catch (error) {
    weatherInfo.innerHTML = `<p style="color:red;">${error.message}</p>`;
  }
}

// Popular Cities
const fixedCities = [
  "Hyderabad",
  "Delhi",
  "Mumbai",
  "Chennai",
  "Bengaluru",
  "Warangal",
];

async function fetchFixedCities() {
  const container = document.getElementById("popularCities");
  container.innerHTML = "";

  for (let city of fixedCities) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
      const response = await fetch(url);
      const data = await response.json();
      displayPopularCity(data, container);
    } catch (error) {
      console.error("Error fetching city:", city, error);
    }
  }
}

function displayMainWeather(data) {
  const temp = data.main.temp;
  const desc = data.weather[0].description;
  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  weatherInfo.innerHTML = `
          <div class="weather-card">
            <h3>${data.name}, ${data.sys.country}</h3>
            <img src="${icon}" alt="${desc}">
            <p><strong>${temp}°C</strong></p>
            <p>${desc}</p>
            <button onclick="showForecast('${data.name}')">Show Detailed</button>
          </div>
        `;
}

function displayPopularCity(data, container) {
  const temp = data.main.temp;
  const desc = data.weather[0].description;
  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  const card = document.createElement("div");
  card.classList.add("weather-card");
  card.innerHTML = `
          <h4>${data.name}, ${data.sys.country}</h4>
          <img src="${icon}" alt="${desc}">
          <p><strong>${temp}°C</strong></p>
          <p>${desc}</p>
          <button onclick="showForecast('${data.name}')">Show Detailed</button>
        `;

  container.appendChild(card);
}

let chart = null;

async function showForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
  );
  const forecastData = await res.json();

  // Show right panel
  document.getElementById("forecastSection").style.display = "block";

  const current = forecastData.list[0];
  document.getElementById("currentWeather").innerHTML = `
          <h3>${forecastData.city.name}, ${forecastData.city.country}</h3>
          <img src="https://openweathermap.org/img/wn/${
            current.weather[0].icon
          }@2x.png" />
          <p><strong>${Math.round(current.main.temp)}°C</strong></p>
          <p>${current.weather[0].description}</p>
          <p>Humidity: ${current.main.humidity}% | Wind: ${
    current.wind.speed
  } m/s</p>
        `;

  // Group into daily forecast
  const daily = {};
  forecastData.list.forEach((item) => {
    const date = item.dt_txt.split(" ")[0];
    if (!daily[date]) {
      daily[date] = { min: item.main.temp_min, max: item.main.temp_max };
    } else {
      daily[date].min = Math.min(daily[date].min, item.main.temp_min);
      daily[date].max = Math.max(daily[date].max, item.main.temp_max);
    }
  });

  const labels = Object.keys(daily)
    .slice(0, 5)
    .map((d) => new Date(d).toLocaleDateString("en-US", { weekday: "short" }));
  const minTemps = Object.values(daily)
    .slice(0, 5)
    .map((d) => d.min);
  const maxTemps = Object.values(daily)
    .slice(0, 5)
    .map((d) => d.max);

  if (chart) chart.destroy();
  chart = new Chart(document.getElementById("forecastChart"), {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Min Temp (°C)",
          data: minTemps,
          borderColor: "blue",
          backgroundColor: "rgba(0,123,255,0.2)",
          fill: true,
        },
        {
          label: "Max Temp (°C)",
          data: maxTemps,
          borderColor: "red",
          backgroundColor: "rgba(255,99,132,0.2)",
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: "top" },
      },
    },
  });
}

// Load fixed cities at start
fetchFixedCities();
