 // unsafe.js

// ==========================================
// 1. FAKE COMMUNITY REVIEWS
// ==========================================

// These are fictional reviews for testing.
// locationId must match the IDs in your app.js.

export const reviews = [
    {
        id: 1,
        locationId: 1,
        visitor: "Anonymous",
        visitTime: "2026-12-03T14:30:00",
        safetyColor: "green",
        comment: "Felt comfortable walking here. Lots of people around."
    },
    {
        id: 2,
        locationId: 1,
        visitor: "Anonymous",
        visitTime: "2026-12-03T21:45:00",
        safetyColor: "red",
        comment: "The area was quiet and poorly lit."
    },
    {
        id: 3,
        locationId: 1,
        visitor: "Anonymous",
        visitTime: "2026-12-03T19:00:00",
        safetyColor: "orange",
        comment: "Some areas were busy, but other parts were empty."
    },
    {
        id: 4,
        locationId: 2,
        visitor: "Anonymous",
        visitTime: "2026-12-03T13:00:00",
        safetyColor: "green",
        comment: "Busy area with good visibility."
    },
    {
        id: 5,
        locationId: 2,
        visitor: "Anonymous",
        visitTime: "2026-12-03T22:30:00",
        safetyColor: "orange",
        comment: "Not many people around at night."
    },
    {
        id: 6,
        locationId: 3,
        visitor: "Anonymous",
        visitTime: "2026-12-03T23:00:00",
        safetyColor: "red",
        comment: "I did not feel comfortable walking here."
    }
];


// ==========================================
// 2. SAFETY COLOR VALUES
// ==========================================

const safetyValues = {
    green: 3,
    orange: 2,
    red: 1
};


// ==========================================
// 3. DETERMINE TIME PERIOD OF A REVIEW
// ==========================================

export function getTimePeriod(visitTime) {

    const hour = new Date(visitTime).getHours();

    if (hour >= 6 && hour < 18) {
        return "Day";
    }
    else if (hour >= 18 && hour < 21) {
        return "Evening";
    }
    else {
        return "Night";
    }
}


// ==========================================
// 4. GET REVIEWS FOR A LOCATION
// ==========================================

export function getReviews(locationId) {

    return reviews.filter(review => {
        return review.locationId === locationId;
    });

}


// ==========================================
// 5. CALCULATE COMMUNITY SAFETY FEEDBACK
// ==========================================

export function calculateSafety(locationId, timePeriod = null) {

    let locationReviews = getReviews(locationId);

    // Filter reviews according to time period
    if (timePeriod) {

        locationReviews = locationReviews.filter(review => {
            return getTimePeriod(review.visitTime) === timePeriod;
        });

    }

    // No reviews available
    if (locationReviews.length === 0) {

        return {
            status: "No reviews",
            score: null,
            reviewCount: 0
        };

    }

    // Calculate average review score
    const total = locationReviews.reduce((sum, review) => {

        return sum + safetyValues[review.safetyColor];

    }, 0);

    const average = total / locationReviews.length;

    // Determine community feedback color
    let status;

    if (average >= 2.5) {
        status = "green";
    }
    else if (average >= 1.5) {
        status = "orange";
    }
    else {
        status = "red";
    }

    return {
        status: status,
        score: Number(average.toFixed(2)),
        reviewCount: locationReviews.length
    };

}


// ==========================================
// 6. ADD A NEW REVIEW
// ==========================================

export function addReview(locationId, safetyColor, comment, visitTime) {

    // Validate safety color
    if (!Object.hasOwn(safetyValues, safetyColor)) {
        console.log("Invalid safety color!");
        return null;
    }

    // Validate location ID
    if (!Number.isInteger(locationId) || locationId <= 0) {
        console.log("Invalid location ID!");
        return null;
    }

    // Validate visit time
    if (!visitTime || Number.isNaN(new Date(visitTime).getTime())) {
        console.log("Invalid visit time!");
        return null;
    }

    // Create new review
    const newReview = {

        id: reviews.length + 1,
        locationId: locationId,
        visitor: "Anonymous",
        visitTime: visitTime,
        safetyColor: safetyColor,
        comment: comment

    };

    // Store review
    reviews.push(newReview);

    console.log("Review successfully added!");

    // Return updated community feedback
    return calculateSafety(locationId);

}


// ==========================================
// 7. EXPORT AVAILABLE FUNCTIONS
// ==========================================

export { safetyValues };