// ====== CONFIG ======
const API_KEY = "e23e99d2301f5f3ad504bc2be11eaff2"; // <-- Replace with your OpenWeatherMap API key
// ====================

const elements = {
  cityInput: document.getElementById("cityInput"),
  searchBtn: document.getElementById("searchBtn"),
  card: document.getElementById("card"),
  error: document.getElementById("error"),
  cityName: document.getElementById("cityName"),
  localTime: document.getElementById("localTime"),
  icon: document.getElementById("icon"),
  description: document.getElementById("description"),
  temp: document.getElementById("temp"),
  humidity: document.getElementById("humidity"),
  wind: document.getElementById("wind"),
};

async function fetchWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&appid=${API_KEY}&units=metric`;

  console.log("Fetching URL:", url); // DEBUG: check URL

  try {
    const res = await fetch(url);
    console.log("Fetch response status:", res.status); // DEBUG: check HTTP status

    if (!res.ok) {
      const errorData = await res.json();
      console.error("API Error:", errorData);
      throw new Error(errorData.message || "City not found");
    }

    const data = await res.json();
    console.log("API Data:", data); // DEBUG: see full API response
    return data;
  } catch (err) {
    console.error("Fetch Error:", err);
    throw err;
  }
}

function unixToLocalTime(unix, tzOffsetSeconds) {
  const utcMs = unix * 1000;
  const localMs = utcMs + tzOffsetSeconds * 1000;
  const d = new Date(localMs);
  return d.toLocaleString();
}

function showWeather(data) {
  elements.error.classList.add("hidden");
  elements.card.classList.remove("hidden");

  elements.cityName.textContent = `${data.name}, ${data.sys.country}`;
  elements.description.textContent = data.weather[0].description;
  elements.temp.textContent = Math.round(data.main.temp);
  elements.humidity.textContent = data.main.humidity;
  elements.wind.textContent = data.wind.speed;

  const iconCode = data.weather[0].icon;
  elements.icon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  elements.icon.alt = data.weather[0].description;

  const nowUnix = Math.floor(Date.now() / 1000);
  elements.localTime.textContent = unixToLocalTime(nowUnix, data.timezone);
}

function showError(msg) {
  elements.card.classList.add("hidden");
  elements.error.textContent = msg;
  elements.error.classList.remove("hidden");
}

async function doSearch() {
  const city = elements.cityInput.value.trim();

  console.log("Searching for city:", city); // DEBUG

  if (!city) {
    showError("Please enter a city name.");
    return;
  }

  try {
    elements.error.classList.add("hidden");
    elements.card.classList.add("hidden");

    const data = await fetchWeather(city);

    // Validate response data
    if (!data || !data.main || !data.weather) {
      console.error("Invalid API response structure:", data);
      showError("Unexpected API response");
      return;
    }

    showWeather(data);
  } catch (err) {
    showError(err.message || "Could not fetch weather.");
  }
}

// Event listeners
elements.searchBtn.addEventListener("click", doSearch);
elements.cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") doSearch();
});
