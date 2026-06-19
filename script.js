// getting elements from the page
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const messageBox = document.getElementById("message");
const weatherBox = document.getElementById("weatherBox");

const cityName = document.getElementById("cityName");
const temp = document.getElementById("temp");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");

// when button is clicked, run the function
searchBtn.addEventListener("click", function () {
  getWeather();
});

// also allow pressing enter key to search
cityInput.addEventListener("keyup", function (event) {
  if (event.key === "Enter") {
    getWeather();
  }
});

function getWeather() {
  const city = cityInput.value.trim();

  // check if input is empty
  if (city === "") {
    messageBox.textContent = "Please enter a city name";
    weatherBox.style.display = "none";
    return;
  }

  messageBox.textContent = "Loading...";
  weatherBox.style.display = "none";

  // first we need to convert city name into latitude and longitude
  const geoUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" + city + "&count=1";

  fetch(geoUrl)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      if (!data.results) {
        messageBox.textContent = "City not found. Try again.";
        return;
      }

      const lat = data.results[0].latitude;
      const lon = data.results[0].longitude;
      const foundName = data.results[0].name;
      const country = data.results[0].country;

      // now get the weather using lat and lon
      const weatherUrl = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon + "&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code";

      fetch(weatherUrl)
        .then(function (response) {
          return response.json();
        })
        .then(function (weatherData) {
          showWeather(weatherData, foundName, country);
        })
        .catch(function (error) {
          messageBox.textContent = "Something went wrong. Try again.";
        });
    })
    .catch(function (error) {
      messageBox.textContent = "Something went wrong. Try again.";
    });
}

function showWeather(data, city, country) {
  const current = data.current;

  cityName.textContent = city + ", " + country;
  temp.textContent = Math.round(current.temperature_2m) + "°C";
  description.textContent = getWeatherDescription(current.weather_code);
  humidity.textContent = "Humidity: " + current.relative_humidity_2m + "%";
  wind.textContent = "Wind Speed: " + current.wind_speed_10m + " km/h";

  messageBox.textContent = "";
  weatherBox.style.display = "block";
}

// weather code se matlab nikalne ke liye function
// open-meteo numbers deta hai, hum unko text mein convert kar rahe hain
function getWeatherDescription(code) {
  if (code === 0) {
    return "Clear sky";
  } else if (code === 1 || code === 2 || code === 3) {
    return "Partly cloudy";
  } else if (code === 45 || code === 48) {
    return "Foggy";
  } else if (code >= 51 && code <= 57) {
    return "Drizzle";
  } else if (code >= 61 && code <= 67) {
    return "Rainy";
  } else if (code >= 71 && code <= 77) {
    return "Snowy";
  } else if (code >= 80 && code <= 82) {
    return "Rain showers";
  } else if (code >= 95) {
    return "Thunderstorm";
  } else {
    return "Unknown weather";
  }
}
