/*
    visit.js - Find the Cart page
    Dynamic feature 3: checks the visitor's current day and time against the
    weekly schedule, says whether the cart is open right now (and where),
    and highlights today's row in the hours table.
*/

// day numbers follow JavaScript's Date.getDay(): 0 = Sunday ... 6 = Saturday
// open/close are hours in 24-hour time; null means closed that day
const schedule = [
    { day: 0, place: "private events only", open: null, close: null },
    { day: 1, place: "closed (the cat naps)", open: null, close: null },
    { day: 2, place: "UNC Charlotte campus, near the Student Union", open: 10, close: 15 },
    { day: 3, place: "UNC Charlotte campus, near the Student Union", open: 10, close: 15 },
    { day: 4, place: "UNC Charlotte campus, near the Student Union", open: 10, close: 15 },
    { day: 5, place: "UNC Charlotte campus, near the library", open: 10, close: 13 },
    { day: 6, place: "the weekend farmers market", open: 8, close: 13 }
];

const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const statusBox = document.getElementById("open-status");

// 13 -> "1 p.m.", 10 -> "10 a.m."
function formatHour(hour) {
    const suffix = hour >= 12 ? "p.m." : "a.m.";
    const twelveHour = hour % 12 === 0 ? 12 : hour % 12;
    return twelveHour + " " + suffix;
}

// look ahead up to a week for the next day the cart opens
function findNextOpening(now) {
    for (let daysAhead = 0; daysAhead < 8; daysAhead += 1) {
        const entry = schedule[(now.getDay() + daysAhead) % 7];
        if (entry.open === null) {
            continue;
        }
        if (daysAhead === 0 && now.getHours() >= entry.open) {
            continue;
        }
        const when = daysAhead === 0 ? "today" : daysAhead === 1 ? "tomorrow" : dayNames[entry.day];
        return when + " at " + formatHour(entry.open) + ", " + entry.place;
    }
    return "soon";
}

function updateOpenStatus() {
    const now = new Date();
    const today = schedule[now.getDay()];
    const hour = now.getHours() + now.getMinutes() / 60;
    const isOpen = today.open !== null && hour >= today.open && hour < today.close;

    statusBox.dataset.state = isOpen ? "open" : "closed";
    statusBox.textContent = isOpen
        ? "Open now! We're at " + today.place + " until " + formatHour(today.close)
        : "Closed right now. Next pour: " + findNextOpening(now) + ".";

    // highlight today in the table
    document.querySelectorAll("#hours-table tbody tr").forEach(function (row) {
        const days = row.dataset.days.split(",").map(Number);
        if (days.includes(now.getDay()) && !row.classList.contains("today")) {
            row.classList.add("today");
            const label = document.createElement("strong");
            label.textContent = " (today)";
            row.querySelector("td").append(label);
        }
    });
}

updateOpenStatus();
// check again every minute in case the visitor leaves the page open
setInterval(updateOpenStatus, 60000);
