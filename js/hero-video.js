/*
    City of Destiny International (CODI) website
    File name: hero-video.js
    Home page hero video: play/pause and sound buttons.
*/

(function () {
    var video = document.getElementById("hero-video");
    var playBtn = document.getElementById("hero-play");
    var muteBtn = document.getElementById("hero-mute");

    if (!video || !playBtn || !muteBtn) {
        return;
    }

    function updatePlayButton() {
        var playing = !video.paused;
        playBtn.setAttribute("aria-label", playing ? "Pause video" : "Play video");
        playBtn.querySelector("i").className = playing ? "fas fa-pause" : "fas fa-play";
    }

    function updateMuteButton() {
        muteBtn.setAttribute("aria-label", video.muted ? "Turn sound on" : "Turn sound off");
        muteBtn.querySelector("i").className = video.muted ? "fas fa-volume-mute" : "fas fa-volume-up";
    }

    // Visitors who ask their device for less motion get a still picture
    // (the poster) until they press play.
    var reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) {
        video.pause();
    }

    playBtn.addEventListener("click", function () {
        if (video.paused) {
            var promise = video.play();
            if (promise && promise.catch) {
                promise.catch(function () { /* browser blocked playback */ });
            }
        } else {
            video.pause();
        }
    });

    muteBtn.addEventListener("click", function () {
        video.muted = !video.muted;
    });

    video.addEventListener("play", updatePlayButton);
    video.addEventListener("pause", updatePlayButton);
    video.addEventListener("volumechange", updateMuteButton);

    updatePlayButton();
    updateMuteButton();
})();
