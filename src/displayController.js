import { getWeather } from "./data.js"
// const images = import.meta.webpackContext("./images", {
//   recursive: true,
//   regExp: /^\.\/.*$/,
//   mode: "sync",
// });

// console.log(images.keys())
import menuDownImg from "./images/menu-down.svg"
import menuUpImg from "./images/menu-up.svg"
// import rainImg from "./images/rain.png"
import cloudySunnyImg from "./images/cloudy-sunny.png"
import sunImg from "./images/sun.png"
import snowImg from "./images/snow.png"
import stormImg from "./images/storm.png"
import cloudyImg from "./images/clouds.png"
import windImg from "./images/wind.png"
import fogImg from "./images/fog.png"

export default function displayController() {
    const params = (() => {
        let location = "New York"
        let IncludeDate = false
        let date1 = null
        let unitSystem = "metric"
        let additionalConditions = ["precipprob"]
        
        return {location, IncludeDate, date1, unitSystem, additionalConditions,}
    })()
    let weather = null
    let menusCache = {
        day1Menu: {
            isOpen: false,
            hasOpenHourMenu: null,
            lastHourLine: null,
            lastMenuIconRef: null,
            lastAdditionalConditionsUlRef: null,
            hoursMenus: []
        },
        day2Menu: {
            isOpen: "closed",
            hasOpenHourMenu: null,
            lastMenuIconRef: null,
            lastAdditionalConditionsUlRef: null,
            hoursMenus: []
        }
    }

    const daysArr = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

    for (let i=0; i<24; i++){
        menusCache.day1Menu.hoursMenus.push("closed")
        menusCache.day2Menu.hoursMenus.push("closed")
    }

    let userLocation = null



    let refs = {
        body: document.querySelector("body"),
        changeParamBtn: document.querySelector(".change-param-btn"),
        getWeatherBtn: document.querySelector(".get-weather-btn"),
        currentConditionsDiv: document.querySelector(".current-conditions-div"),
        weatherCards: [...document.querySelectorAll(".weather-card")],
        hourWrappers: [...document.querySelectorAll(".hours-ul")],
        dialog: document.querySelector(".change-param-dialog"),
    }
    
    refs.currentConditionsDiv.datetime = refs.currentConditionsDiv.querySelector(".datetime")
    refs.currentConditionsDiv.location = refs.currentConditionsDiv.querySelector(".location")
    refs.currentConditionsDiv.temp = refs.currentConditionsDiv.querySelector(".temp")
    refs.currentConditionsDiv.weatherIcon = refs.currentConditionsDiv.querySelector(".weather-icon")
    refs.currentConditionsDiv.additionalConditionsUl = refs.currentConditionsDiv.querySelector(".additional-conditions-ul")
    refs.currentConditionsDiv.additionalConditionsLis = []




    refs.weatherCards[0].menuBtn = refs.weatherCards[0].querySelector(".menu-icon")
    refs.weatherCards[1].menuBtn = refs.weatherCards[1].querySelector(".menu-icon")

    refs.hourWrappers[0].hourlines = [...refs.hourWrappers[0].querySelectorAll(".hour-line")]
    refs.hourWrappers[1].hourlines = [...refs.hourWrappers[1].querySelectorAll(".hour-line")]

    for (let line of [...refs.hourWrappers[0].hourlines, ...refs.hourWrappers[1].hourlines]){
        line["datetime"] = line.querySelector(".datetime");
        line["temp"] = line.querySelector(".temp");
        // line["weatherIcon"] = line.querySelector(".weather-icon");
        line["additionalConditionsUl"] = line.querySelector(".additional-conditions-ul")
        line["additionalConditionsLis"] = [];

        //additional configurations cause I'm too lazy to write it on the html
        line["additionalConditionsUl"].setAttribute("hidden", "")
    }


    for (let wrapper of refs.weatherCards){
        wrapper["datetime"] = wrapper.querySelector(".datetime");
        wrapper["temp"] = wrapper.querySelector(".temp");
        wrapper["weatherIcon"] = wrapper.querySelector(".weather-icon");
        wrapper["additionalConditionsUl"] = wrapper.querySelector(".additional-conditions-ul")
        wrapper["additionalConditionsLis"] = [];
    }

    refs.dialog.form = refs.dialog.querySelector(".change-param-form")
    refs.dialog.locationInput = document.getElementById("location")
    refs.dialog.getUserLocationBtn = refs.dialog.querySelector(".get-user-location-btn")
    refs.dialog.includeDatesInput = document.getElementById("include-dates")
    refs.dialog.date1Input = document.getElementById("date1")
    refs.dialog.unitsInputs = [...document.querySelectorAll("#unit-system-fieldset input")]
    refs.dialog.additionalConditionsInputs = [...document.querySelectorAll("#additional-conditions-fieldset input")]
    refs.dialog.cancelBtn = refs.dialog.querySelector(".cancel-btn")
    refs.dialog.SubmitBtn = refs.dialog.querySelector(".submit-btn")






    function setCachesFromChangeParamsForm () {
        if (userLocation){
            params.location = `${userLocation.latitude}%2C${userLocation.longitude}`
        } else {
            params.location = refs.dialog.locationInput.value
        }
        params.IncludeDate = refs.dialog.includeDatesInput.checked
        params.date1 = refs.dialog.date1Input.value
        params.unitSystem = refs.dialog.unitsInputs.find(radioBtn => radioBtn.checked).value
        params.additionalConditions = refs.dialog.additionalConditionsInputs.reduce((valuesArr, checkBox) => {
            if (checkBox.checked){
                valuesArr.push(checkBox.value)
            }
            return valuesArr
        }, [])
    }
    
    function displayWeather() {
        class Display {

            // constructor(wrapperElem){
            //     this.elem = wrapperElem
            // }

            static location(wrapperElem, data){
                wrapperElem.location.textContent = data.location
            }

            static datetime(wrapperElem, data){
                if (wrapperElem.matches(".weather-card")) {
                    const date = data.datetime
                    const day = daysArr[(new Date(date)).getDay()]
                    wrapperElem.datetime.textContent = `${date}, ${day}`
                } else {
                    wrapperElem.datetime.textContent = data.datetime
                }
            }

            static temp(wrapperElem, data){
                const temp = Math.round(+data.temp)
                if (params.unitSystem === "metric"){
                    wrapperElem.temp.textContent = `${temp}℃`
                } else if (params.unitSystem === "us"){
                    wrapperElem.temp.textContent = `${temp}℉`
                }
            }

            static async icon(wrapperElem, data){
                const icon = data.icon
                if (icon === "rain"){
                    const {default: img} = await import("./images/rain.png")
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${img})`
                } else if (icon === "partly-cloudy-day") {
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${cloudySunnyImg})`
                } else if (icon === "clear-day") {
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${sunImg})`
                } else if (icon === "snow" || icon === "snow-showers-day" || icon === "snow-showers-night") {
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${snowImg})`
                } else if (icon === "thunder-rain" || icon === "thunder-showers-day" || icon === "thunder-showers-night") {
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${stormImg})`
                } else if (icon === "cloudy") {
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${cloudyImg})`
                } else if (icon === "wind"){
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${windImg})`
                } else if (icon === "fog"){
                    wrapperElem.weatherIcon.style.backgroundImage = `url(${fogImg})`
                }
            }

            static additionalConditions(wrapperElem, data){
                const lis = [...wrapperElem.additionalConditionsUl.children]
                if (lis) {
                    lis.forEach(li => li.remove())
                }
                const allConditionsKeys = Object.keys(data)
                const additionalConditionsKeys = allConditionsKeys.filter(key => {
                    if (!(key === "datetime" || key === "temp" || key === "icon" || key === "hours")){
                        return true
                    }
                })
                additionalConditionsKeys.forEach(key => {
                    const li = document.createElement("li")
                    li.classList.add("additional-condition")
                    let conditionName
                    let percentage = ""
                    if (key === "precipprob") {
                        conditionName = "Precipitation Prob."
                        percentage = "%"
                    } else if (key === "humidity") {
                        conditionName = key
                    } else if (key === "tempmin") {
                        conditionName = "Min Temp."
                    } else if (key === "tempmax") {
                        conditionName = "Max Temp."
                    }
                    li.textContent = `${conditionName} : ${data[key]}${percentage}`
                    wrapperElem.additionalConditionsUl.appendChild(li)
                })
            }


        }
        // function basicDisplayLoop(wrapperElem) {

        // }
        const displayCurrentConditions = () => {
            const wrapper = refs.currentConditionsDiv
            const data = weather.currentConditions
            Display.location(wrapper, weather)
            Display.datetime(wrapper, data)
            Display.temp(wrapper, data)
            Display.icon(wrapper, data)
            Display.additionalConditions(wrapper, data)
        }

        const displayCards = () => {
            refs.weatherCards.forEach((card, index) => {
                const data = weather.days[index]
                Display.datetime(card, data)
                Display.temp(card, data)
                Display.icon(card, data)
                Display.additionalConditions(card, data)
            })
        }

        const displayHours = () => {
            refs.hourWrappers.forEach((wrapper, indexDay) => {
                wrapper.hourlines.forEach((line, indexHour) => {
                    const data = weather.days[indexDay].hours[indexHour]
                    Display.datetime(line, data)
                    Display.temp(line, data)
                    Display.additionalConditions(line, data)
                })
            })
        }


        displayCurrentConditions()
        displayCards()
        displayHours()
        // const displayCurrentConditions = (() => {

        // })()
    }







    const eventController = (function() {
        refs.changeParamBtn.addEventListener("click", () => {
            refs.dialog.showModal()
        })

        refs.dialog.cancelBtn.addEventListener("click", () => {
            refs.dialog.close()
        })

        refs.dialog.form.addEventListener("submit", async (e) => {
            e.preventDefault()
            setCachesFromChangeParamsForm()
            weather = await getWeather(params)
            displayWeather()

        })
        refs.getWeatherBtn.addEventListener("click", async () => {
            weather = await getWeather(params)
            displayWeather()
            
        })

        refs.dialog.includeDatesInput.addEventListener("change", () => {
            if (refs.dialog.includeDatesInput.checked) {                
                refs.dialog.date1Input.removeAttribute("disabled")
            } else {
                refs.dialog.date1Input.setAttribute("disabled", "")
                refs.dialog.date1Input.value = ""
            }
        })

        refs.weatherCards[0].menuBtn.addEventListener("click", () => {
            if (!menusCache.day2Menu.isOpen){
                menusCache.day2Menu.isOpen = true
                refs.weatherCards[0].menuBtn.style.backgroundImage = `url(${menuUpImg})`
                refs.hourWrappers[0].removeAttribute("hidden")
            } else {
                menusCache.day2Menu.isOpen = false
                refs.weatherCards[0].menuBtn.style.backgroundImage = `url(${menuDownImg})`
                refs.hourWrappers[0].setAttribute("hidden", "")
            }
        })

        refs.weatherCards[1].menuBtn.addEventListener("click", () => {
            if (!menusCache.day2Menu.isOpen){
                menusCache.day2Menu.isOpen = true
                refs.weatherCards[1].menuBtn.style.backgroundImage = `url(${menuUpImg})`
                refs.hourWrappers[1].removeAttribute("hidden")
            } else {
                menusCache.day2Menu.isOpen = false
                refs.weatherCards[1].menuBtn.style.backgroundImage = `url(${menuDownImg})`
                refs.hourWrappers[1].setAttribute("hidden", "")
            }
        })
        refs.hourWrappers.forEach(wrapper => {
            wrapper.addEventListener("click", (e) => {
                const hourLine = e.target.closest(".hour-line")
                if (hourLine){
                    const menuIcon = hourLine.querySelector(".menu-icon")
                    const additionalConditionsUl = hourLine.querySelector(".additional-conditions-ul")
                    if (!menusCache.day2Menu.hasOpenHourMenu){
                        menusCache.day2Menu.hasOpenHourMenu = true
                        menuIcon.style.backgroundImage = `url(${menuUpImg})`
                        additionalConditionsUl.removeAttribute("hidden")
                        menusCache.day2Menu.lastMenuIconRef = menuIcon
                        menusCache.day2Menu.lastAdditionalConditionsUlRef = additionalConditionsUl
                        menusCache.day2Menu.lastHourLine = hourLine
                    } else {
                        if (hourLine === menusCache.day2Menu.lastHourLine) {
                            menusCache.day2Menu.hasOpenHourMenu = false
                            menuIcon.style.backgroundImage = `url(${menuDownImg})`
                            additionalConditionsUl.setAttribute("hidden", "")                            
                        } else {
                            menusCache.day2Menu.lastMenuIconRef.style.backgroundImage = `url(${menuDownImg})`
                            menusCache.day2Menu.lastAdditionalConditionsUlRef.setAttribute("hidden", "")
                            menuIcon.style.backgroundImage = `url(${menuUpImg})`
                            additionalConditionsUl.removeAttribute("hidden")
                            menusCache.day2Menu.lastMenuIconRef = menuIcon
                            menusCache.day2Menu.lastAdditionalConditionsUlRef = additionalConditionsUl
                            menusCache.day2Menu.lastHourLine = hourLine                            
                        }
                    }
                }
            })
        })

        refs.dialog.getUserLocationBtn.addEventListener("click", () => {
            if (!userLocation){
                if ("geolocation" in navigator) {
                /* geolocation is available */
                    navigator.geolocation.getCurrentPosition((position) => {
                    userLocation = {
                        latitude: position.coords.latitude, 
                        longitude: position.coords.longitude}
                    });
                    refs.dialog.locationInput.removeAttribute("required")
                    refs.dialog.locationInput.setAttribute("disabled", "")
                    refs.dialog.getUserLocationBtn.style.backgroundColor = "rgb(117, 255, 117)"

                } else {
                /* geolocation IS NOT available */
                return
                } 
            } else {
                userLocation = null
                refs.dialog.locationInput.removeAttribute("disabled")
                refs.dialog.locationInput.setAttribute("required", "")
                refs.dialog.getUserLocationBtn.style.backgroundColor = "initial"                
            }

        })


    })() 
    return {params}
}