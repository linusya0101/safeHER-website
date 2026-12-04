// time.js

import { calculateSafety } from "./unsafe.js";


// ==========================================
// 1. DETERMINE CURRENT TIME PERIOD
// ==========================================

export function getTimePeriod() {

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


// ==========================================
// 2. GET CURRENT TIME
// ==========================================

export function getCurrentTime() {

    return new Date().toLocaleTimeString();

}


// ==========================================
// 3. UPDATE SAFETY INFORMATION ON MAP
// ==========================================

function updateMapSafety(timePeriod) {

    // Find every location marker on the map
    const markers = document.querySelectorAll("[data-location-id]");

    markers.forEach(marker => {

        const locationId = Number(marker.dataset.locationId);

        // Calculate community feedback for current time
        const safety = calculateSafety(locationId, timePeriod);

        // Update marker information
        marker.setAttribute("data-safety", safety.status);

        marker.setAttribute("data-review-count", safety.reviewCount);

        // Update visible color through CSS
        marker.classList.remove(
            "safety-green",
            "safety-orange",
            "safety-red",
            "safety-none"
        );

        if (safety.status === "green") {
            marker.classList.add("safety-green");
        }
        else if (safety.status === "orange") {
            marker.classList.add("safety-orange");
        }
        else if (safety.status === "red") {
            marker.classList.add("safety-red");
        }
        else {
            marker.classList.add("safety-none");
        }

    });

}


// ==========================================
// 4. UPDATE WEBSITE TIME INFORMATION
// ==========================================

export function updateTimePeriod() {

    const timePeriod = getTimePeriod();

    // Display current time period
    const periodDisplay = document.getElementById("time-period");

    if (periodDisplay) {
        periodDisplay.textContent = timePeriod;
    }

    // Display current clock time
    const clockDisplay = document.getElementById("current-time");

    if (clockDisplay) {
        clockDisplay.textContent = getCurrentTime();
    }

    // Store current time period on website
    document.body.setAttribute("data-time-period", timePeriod);

    // Update map safety information
    updateMapSafety(timePeriod);

}


// ==========================================
// 5. INITIALIZE TIME UPDATES
// ==========================================

// Run immediately when the page loads
updateTimePeriod();

// Automatically update every minute
setInterval(updateTimePeriod, 60000);