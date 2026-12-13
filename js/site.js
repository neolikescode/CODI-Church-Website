/*
    City of Destiny International (CODI) website
    File name: site.js
    Used on every page:
      - floating "back to top" button (appears after scrolling)
      - copy buttons for the banking details (Give page)
*/

(function () {
    "use strict";

    /* ---------- responsive navigation ---------- */

    var mainNav = document.getElementById("main-nav");
    var navLinks = document.querySelectorAll("#main-nav .nav-link");

    if (mainNav && navLinks.length) {
        var currentPath = new URL(window.location.href).pathname;

        Array.prototype.forEach.call(navLinks, function (link) {
            var target = new URL(link.href, window.location.href);
            var isCurrentPage = target.pathname === currentPath;

            link.classList.toggle("active", isCurrentPage);
            if (isCurrentPage) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }

            link.addEventListener("click", function () {
                if (window.matchMedia("(max-width: 991.98px)").matches &&
                    window.bootstrap && window.bootstrap.Collapse) {
                    window.bootstrap.Collapse.getOrCreateInstance(mainNav).hide();
                }
            });
        });
    }

    /* ---------- back to top ---------- */

    var topButton = document.getElementById("back-to-top");

    if (topButton) {
        var updateTopButton = function () {
            var scrolled = window.pageYOffset || document.documentElement.scrollTop;
            topButton.classList.toggle("is-visible", scrolled > 400);
        };
        window.addEventListener("scroll", updateTopButton, { passive: true });
        updateTopButton();
    }


    /* ---------- copy buttons ---------- */

    var copyButtons = document.querySelectorAll("[data-copy-target], [data-copy-rows]");
    if (!copyButtons.length) {
        return;
    }

    var statusBox = document.getElementById("copy-status");

    function announce(message) {
        if (statusBox) {
            statusBox.textContent = "";
            // a short delay makes screen readers read the same message again
            setTimeout(function () { statusBox.textContent = message; }, 50);
        }
    }

    // Copies text. Uses the modern clipboard when the page is secure (https or
    // localhost) and an older method otherwise.
    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise(function (resolve, reject) {
            var area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            var copied = false;
            try {
                copied = document.execCommand("copy");
            } catch (error) {
                copied = false;
            }
            document.body.removeChild(area);
            if (copied) { resolve(); } else { reject(new Error("copy failed")); }
        });
    }

    // Builds "Label: value" lines from the rows of the banking details
    function collectRows(selector) {
        var box = document.querySelector(selector);
        var lines = [];
        if (!box) { return ""; }
        Array.prototype.forEach.call(box.querySelectorAll(".bank-row"), function (row) {
            if (row.hasAttribute("data-no-copy")) { return; }
            var label = row.querySelector("dt");
            var value = row.querySelector(".bank-value");
            if (label && value) {
                lines.push(label.textContent.trim() + ": " + value.textContent.trim());
            }
        });
        return lines.join("\n");
    }

    function textFor(button) {
        if (button.hasAttribute("data-copy-rows")) {
            return collectRows(button.getAttribute("data-copy-rows"));
        }
        var target = document.querySelector(button.getAttribute("data-copy-target"));
        return target ? target.textContent.trim() : "";
    }

    function setButton(button, iconClass, label, copied) {
        var icon = button.querySelector("i");
        var text = button.querySelector(".copy-label");
        if (icon) { icon.className = iconClass; }
        if (text) { text.textContent = label; }
        button.classList.toggle("is-copied", copied);
    }

    Array.prototype.forEach.call(copyButtons, function (button) {
        var icon = button.querySelector("i");
        var text = button.querySelector(".copy-label");
        var startIcon = icon ? icon.className : "";
        var startLabel = text ? text.textContent : "";
        var timer = null;

        button.addEventListener("click", function () {
            var what = button.getAttribute("data-copy-name") || "Banking details";
            var value = textFor(button);

            copyText(value).then(function () {
                setButton(button, "fas fa-check", "Copied!", true);
                announce(what + " copied");
            }).catch(function () {
                setButton(button, startIcon, "Copy failed", false);
                announce("Sorry, " + what.toLowerCase() + " could not be copied");
            }).then(function () {
                clearTimeout(timer);
                timer = setTimeout(function () {
                    setButton(button, startIcon, startLabel, false);
                }, 2000);
            });
        });
    });
})();
