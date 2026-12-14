/*
    City of Destiny International (CODI) website
    File name: service-countdown.js
    Counts down to the next Sunday service in the visitor's local time.
*/

(function () {
    "use strict";

    var countdown = document.querySelector("[data-service-countdown]");
    if (!countdown) { return; }

    var label = countdown.querySelector(".countdown-label");
    var announcement = countdown.querySelector("[data-countdown-announcement]");
    var daysOutput = countdown.querySelector("[data-countdown-days]");
    var hoursOutput = countdown.querySelector("[data-countdown-hours]");
    var minutesOutput = countdown.querySelector("[data-countdown-minutes]");
    var secondsOutput = countdown.querySelector("[data-countdown-seconds]");
    var startParts = (countdown.getAttribute("data-start") || "09:30").split(":");
    var endParts = (countdown.getAttribute("data-end") || "12:30").split(":");
    var startHour = Number(startParts[0]);
    var startMinute = Number(startParts[1]);
    var endHour = Number(endParts[0]);
    var endMinute = Number(endParts[1]);
    var lastAnnouncement = "";

    function nextSundayAt(hour, minute, from) {
        var target = new Date(from.getFullYear(), from.getMonth(), from.getDate(), hour, minute, 0, 0);
        var daysUntilSunday = (7 - from.getDay()) % 7;
        target.setDate(target.getDate() + daysUntilSunday);
        if (target.getTime() <= from.getTime()) {
            target.setDate(target.getDate() + 7);
        }
        return target;
    }

    function announceOnce(message) {
        if (message !== lastAnnouncement) {
            announcement.textContent = message;
            lastAnnouncement = message;
        }
    }

    function updateCountdown() {
        var now = new Date();
        var serviceStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), startHour, startMinute, 0, 0);
        var serviceEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), endHour, endMinute, 0, 0);
        var isSunday = now.getDay() === 0;

        if (isSunday && now >= serviceStart && now < serviceEnd) {
            label.textContent = "Sunday service is happening now";
            daysOutput.textContent = "00";
            hoursOutput.textContent = "00";
            minutesOutput.textContent = "00";
            secondsOutput.textContent = "00";
            announceOnce("Sunday service is happening now.");
            return;
        }

        var target = nextSundayAt(startHour, startMinute, now);
        var remainingSeconds = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
        var days = Math.floor(remainingSeconds / 86400);
        var hours = Math.floor((remainingSeconds % 86400) / 3600);
        var minutes = Math.floor((remainingSeconds % 3600) / 60);
        var seconds = remainingSeconds % 60;

        label.textContent = "Next Sunday service starts in";
        daysOutput.textContent = String(days).padStart(2, "0");
        hoursOutput.textContent = String(hours).padStart(2, "0");
        minutesOutput.textContent = String(minutes).padStart(2, "0");
        secondsOutput.textContent = String(seconds).padStart(2, "0");
        announceOnce("Countdown to the next Sunday service. " + days + " days, " + hours + " hours, and " + minutes + " minutes remaining.");
    }

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
})();
