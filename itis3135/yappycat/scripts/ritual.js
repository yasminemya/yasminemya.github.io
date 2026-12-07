/*
    ritual.js - The Ritual page
    Bonus dynamic feature: a brew timer. Start it after the fresh water goes in,
    and it counts down the steeping time, then tells you to pour high.
*/

const timerDisplay = document.getElementById("timer-display");
const timerMessage = document.getElementById("timer-message");
const startButton = document.getElementById("timer-start");
const resetButton = document.getElementById("timer-reset");
const lengthMenu = document.getElementById("timer-length");

let secondsLeft = Number(lengthMenu.value);
let countdown = null;

// 125 -> "2:05"
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return minutes + ":" + seconds;
}

function showTime() {
    timerDisplay.textContent = formatTime(secondsLeft);
}

function stopTimer() {
    clearInterval(countdown);
    countdown = null;
    startButton.textContent = "Start";
}

function tick() {
    secondsLeft -= 1;
    showTime();
    if (secondsLeft <= 0) {
        stopTimer();
        timerMessage.textContent = "Done! Add the mint and sugar, then pour it high.";
    }
}

// one button starts and pauses
function startOrPause() {
    if (countdown) {
        stopTimer();
        timerMessage.textContent = "Paused.";
        return;
    }
    if (secondsLeft <= 0) {
        secondsLeft = Number(lengthMenu.value);
    }
    countdown = setInterval(tick, 1000);
    startButton.textContent = "Pause";
    timerMessage.textContent = "Steeping... the cat is watching the pot.";
}

function resetTimer() {
    stopTimer();
    secondsLeft = Number(lengthMenu.value);
    showTime();
    timerMessage.textContent = "Ready when you are.";
}

startButton.addEventListener("click", startOrPause);
resetButton.addEventListener("click", resetTimer);
lengthMenu.addEventListener("change", resetTimer);
showTime();
