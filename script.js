const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container")

const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");

// initially vairables need?

let oldTab = userTab;
const API_KEY = "b77aa11fa9f1c083d57dcfed8d42fd64"; 
oldTab.classList.add("current-tab");
getfromSessionStorage();

// ek kaam or pending hai ???


function switchTab(newTab){
    if (newTab != oldTab) {
      oldTab.classList.remove("current-tab");
      oldTab = newTab;
      oldTab.classList.add("current-tab");

      if (!searchForm.classList.contains("active")) {
        //kya search form wala container is invisible , if yes then make it visible
        userInfoContainer.classList.remove("active");
        grantAccessContainer.classList.remove("active");
        searchForm.classList.add("active");
      } 
      else {
        // main pehle serch wale tab pr tha , ab your weather tab visible karna h
        searchForm.classList.remove("active");
        userInfoContainer.classList.remove("active");
        // ab main your weather tab me aagya hu , toh weather bhi display karna padega , so lets check local storage first
        //for coordinates, if we haved saved them there
        getfromSessionStorage();
      }
    }
}

userTab.addEventListener("click",() =>{
    //pass clicked tab as input parameter
    switchTab(userTab);

});

searchTab.addEventListener("click", () => {
    // pass clicked tab as input parameter
    switchTab(searchTab);
});

// check if coordinates are already present in session storage
function getfromSessionStorage(){
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if(!localCoordinates){
        // agar local coordinates nhi mile 
        grantAccessContainer.classList.add("active");

    }
    else{
        // agar local coordinates padhe h 
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const {lat,lon} = coordinates;
    // make grantcontainer invisible
    grantAccessContainer.classList.remove("active");
    // make laoder visible
    loadingScreen.classList.add("active");

    // API call
    try{
        let res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        const data = await res.json();

        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");

        renderWeatherInfo(data);
    }
    catch(err){
        // hw
        loadingScreen.classList.remove("active");
    }
}

function renderWeatherInfo(weatherInfo){

    // firstly , we have to fetch the elements
    const cityName = document.querySelector("[data-cityName]");
    const countryIcon = document.querySelector("[data-countryIcon]");
    const desc = document.querySelector("[data-weatherDesc]");
    const weatherIcon = document.querySelector("[data-weatherIcon]");
    const temp = document.querySelector("[data-temp]");
    const windspeed = document.querySelector("[data-windspeed]");
    const humidity = document.querySelector("[data-humidity]");
    const cloudiness = document.querySelector("[data-cloudiness]");

    // fetch values from weatherInfo
    cityName.innerText = weatherInfo?.name;
    countryIcon.src = `https://flagcdn.com/144x108/${weatherInfo.sys?.country.toLowerCase()}.png`;
    desc.innerText = weatherInfo?.weather?.[0]?.description;
    weatherIcon.src = `https://openweathermap.org/img/w/${weatherInfo.weather?.[0].icon}.png`;
    temp.innerText = `${weatherInfo?.main?.temp} °C`;
    windspeed.innerText = `${ weatherInfo?.wind?.speed} m/s`;
    humidity.innerText = `${weatherInfo?.main?.humidity} %`;
    cloudiness.innerText = `${weatherInfo?.clouds?.all} %`;  
}

function getLocation() {

    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition(showPosition);
        // navigator.geolocation.getCurrentPosition(showPosition, (err) => {
        //   console.error("Location error:", err.message);
        // });
    }
    else{
        // hw - show an alert for no geolocation support available
        console.log("No geolocation support available");
    }
}

function showPosition(position){

    console.log("show postion");
    const userCoordinates = {
        lat : position.coords.latitude,
        lon : position.coords.longitude
    }
    
    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}

const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);

const searchInput = document.querySelector("[data-searchInput]");

searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let cityName = searchInput.value;

    if(cityName === ""){
        return ;
    }
    else{
        fetchSearchWeatherInfo(cityName);
    }
    })

    async function fetchSearchWeatherInfo(city){
    loadingScreen.classList.add("active");
    userInfoContainer.classList.remove("active");
    grantAccessContainer.classList.remove("active");

    try{
        const response = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
        );

        const data = await response.json();
        loadingScreen.classList.remove("active");
        userInfoContainer.classList.add("active");
        renderWeatherInfo(data);
    
    }
    
    catch(err){

        //hw

        console.error("Error fetching weather data:", err);
        loadingScreen.classList.remove("active");
    }
}

