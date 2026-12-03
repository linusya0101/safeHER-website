
// 1. Determine the current time period
function getTimePeriod() {
    const currentHour = new Date().getHours();

    if (currentHour >= 6 && currentHour < 18) {
        return "Day";
    }
    else if (currentHour >= 18 && currentHour < 21) {
        return "Evening";
    }
    else {
        return "Night";
    }
}


// 2. Get the current time
function getCurrentTime() {
    return new Date().toLocaleTimeString();
}


// 3. Update the website's time information
function updateTimePeriod() {
    const timePeriod = getTimePeriod();
    // Display the current time period
    const periodDisplay = document.getElementById("time-period");
    if (periodDisplay) {
        periodDisplay.textContent = timePeriod;
    }
    // Display the current time
    const clockDisplay = document.getElementById("current-time");
    if (clockDisplay) {
        clockDisplay.textContent = getCurrentTime();
    }
    // Update safety information based on time
    document.body.setAttribute("data-time-period", timePeriod);

}


// 4. Automatically check the time every minute
updateTimePeriod();
setInterval(updateTimePeriod, 60000);
