/*
    City of Destiny International (CODI) website
    File name: contact-form.js
    Contact page form:
      - live checks with friendly messages
      - "Other" ministry box only works when "Other" is ticked
      - character counter on the comments box
      - sends the message with fetch() to Web3Forms, then opens success.html
*/

(function () {
    "use strict";

    var form = document.getElementById("contact-form");
    if (!form) {
        return;
    }

    var SUCCESS_PAGE = "success.html";
    var KEY_PLACEHOLDER = "YOUR_ACCESS_KEY_HERE";
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Field names -> readable labels used in the email you receive
    var LABELS = {
        "phone": "Phone",
        "gender": "Gender",
        "visitor-type": "Visitor type",
        "heard-about": "How they heard about us",
        "event-invitation": "Wants event invitations",
        "communication": "Preferred way to be contacted",
        "accepted-jesus": "Has accepted Jesus Christ",
        "ministry": "Ministries interested in",
        "other-ministry-name": "Other ministry",
        "prayer-comments": "Prayer requests or comments"
    };

    var MESSAGES = {
        "name": "Please enter your name.",
        "surname": "Please enter your surname.",
        "email": "Please enter your email address.",
        "phone": "Please enter your phone number.",
        "heard-about": "Please choose how you heard about us.",
        "other-ministry-name": "Please tell us which ministry."
    };

    var statusBox = document.getElementById("form-status");
    var submitButton = document.getElementById("submit-contact");
    var otherCheck = document.getElementById("other-ministry");
    var otherText = document.getElementById("other-ministry-name");
    var otherLabel = form.querySelector('label[for="other-ministry-name"]');
    var comments = document.getElementById("prayer-comments");
    var counter = null;
    var sending = false;

    // Every control the visitor fills in
    var fields = Array.prototype.slice.call(
        form.querySelectorAll("input, select, textarea")
    ).filter(function (c) {
        return c.type !== "hidden" && c.type !== "submit" && c.type !== "reset" &&
            c.type !== "checkbox" && c.name !== "botcheck";
    });

    form.noValidate = true;   // we show our own messages instead of the browser's


    /* ---------- small helpers ---------- */

    function radiosNamed(name) {
        return fields.filter(function (c) { return c.type === "radio" && c.name === name; });
    }

    function groupContainer(radio) {
        return radio.closest(".mb-3, .col-12") || radio.parentNode;
    }

    function isPhone(value) {
        var compact = value.replace(/[\s\-()]/g, "");
        return /^0\d{9}$/.test(compact) || /^\+\d{8,15}$/.test(compact);
    }

    function tidyPhone(value) {
        var compact = value.replace(/[\s\-()]/g, "");
        if (/^0\d{9}$/.test(compact)) {
            return compact.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
        }
        if (/^\+27\d{9}$/.test(compact)) {
            return compact.replace(/^(\+27)(\d{2})(\d{3})(\d{4})$/, "$1 $2 $3 $4");
        }
        return value.trim();
    }

    function showStatus(type, text) {
        if (!statusBox) { return; }
        statusBox.textContent = "";
        if (!text) { return; }
        var box = document.createElement("div");
        box.className = "alert alert-" + type;
        box.textContent = text;
        statusBox.appendChild(box);
    }


    /* ---------- checking one field ---------- */

    function getError(control) {
        if (control.disabled) { return ""; }

        if (control.type === "radio") {
            var group = radiosNamed(control.name);
            var required = group.some(function (r) { return r.required; });
            var picked = group.some(function (r) { return r.checked; });
            return required && !picked ? "Please choose an option." : "";
        }

        var value = control.value.trim();

        if (control.required && value === "") {
            return MESSAGES[control.id] || "This field is required.";
        }
        if (value === "") { return ""; }

        if ((control.id === "name" || control.id === "surname") &&
            (value.length < 2 || !/[A-Za-z\u00C0-\u024F]/.test(value))) {
            return "Please enter at least 2 letters.";
        }
        if (control.id === "email" && !EMAIL_RE.test(value)) {
            return "Enter a valid email address, like name@example.com.";
        }
        if (control.id === "phone" && !isPhone(value)) {
            return "Enter a valid phone number, like 071 790 4025 or +27 71 790 4025.";
        }
        return "";
    }

    function feedbackFor(control) {
        var isRadio = control.type === "radio";
        var host = isRadio ? groupContainer(control) : control;
        if (!host._feedback) {
            var el = document.createElement("div");
            el.className = "invalid-feedback";
            el.id = (isRadio ? control.name : control.id) + "-error";
            if (isRadio) {
                host.appendChild(el);
            } else {
                control.insertAdjacentElement("afterend", el);
            }
            host._feedback = el;
        }
        return host._feedback;
    }

    function showResult(control, message, markValid) {
        var feedback = feedbackFor(control);
        var isRadio = control.type === "radio";
        var targets = isRadio ? radiosNamed(control.name) : [control];

        targets.forEach(function (c) {
            c.classList.toggle("is-invalid", message !== "");
            c.classList.toggle("is-valid", message === "" && markValid);
            if (message) {
                c.setAttribute("aria-invalid", "true");
                c.setAttribute("aria-describedby", feedback.id);
            } else {
                c.removeAttribute("aria-invalid");
                c.removeAttribute("aria-describedby");
            }
        });

        feedback.textContent = message;
        // Radio groups have no sibling control, so show the message ourselves
        feedback.classList.toggle("d-block", isRadio && message !== "");
    }

    function validate(control) {
        var message = getError(control);
        var markValid = control.type !== "radio" && !control.disabled &&
            control.value.trim() !== "";
        showResult(control, message, markValid);
        return message === "";
    }


    /* ---------- "Other" ministry box ---------- */

    function updateOtherField() {
        if (!otherCheck || !otherText) { return; }
        var on = otherCheck.checked;
        otherText.disabled = !on;
        otherText.required = on;
        if (otherLabel) { otherLabel.classList.toggle("is-required", on); }
        if (!on) {
            otherText.value = "";
            showResult(otherText, "", false);
        }
    }


    /* ---------- comments counter ---------- */

    function updateCounter() {
        if (!comments || !counter) { return; }
        var max = comments.maxLength > 0 ? comments.maxLength : 500;
        counter.textContent = comments.value.length + " / " + max;
    }

    if (comments) {
        counter = document.createElement("div");
        counter.className = "form-text text-end";
        counter.id = "prayer-count";
        comments.insertAdjacentElement("afterend", counter);
        updateCounter();
    }


    /* ---------- required-field stars ---------- */

    fields.forEach(function (c) {
        if (c.type === "radio") { return; }
        var label = form.querySelector('label[for="' + c.id + '"]');
        if (c.required && label) { label.classList.add("is-required"); }
    });
    ["gender", "visitor-type", "event-invitation", "communication", "accepted-jesus"].forEach(function (name) {
        var radios = radiosNamed(name);
        if (radios.length && radios.some(function (r) { return r.required; })) {
            var title = groupContainer(radios[0]).querySelector(".form-label");
            if (title) { title.classList.add("is-required"); }
        }
    });


    /* ---------- live checking ---------- */

    form.addEventListener("focusout", function (e) {
        var c = e.target;
        if (fields.indexOf(c) === -1 || c.type === "radio") { return; }
        if (c.id === "phone") { c.value = tidyPhone(c.value); }
        c.dataset.touched = "1";
        validate(c);
    });

    form.addEventListener("input", function (e) {
        var c = e.target;
        if (c === comments) { updateCounter(); }
        if (fields.indexOf(c) !== -1 && c.dataset.touched) { validate(c); }
    });

    form.addEventListener("change", function (e) {
        var c = e.target;
        if (c === otherCheck) { updateOtherField(); if (otherCheck.checked) { otherText.focus(); } }
        if (fields.indexOf(c) !== -1 && (c.type === "radio" || c.tagName === "SELECT")) {
            c.dataset.touched = "1";
            validate(c);
        }
    });

    form.addEventListener("reset", function () {
        // wait for the browser to clear the values, then clear our messages
        setTimeout(function () {
            fields.forEach(function (c) {
                c.classList.remove("is-valid", "is-invalid");
                c.removeAttribute("aria-invalid");
                c.removeAttribute("aria-describedby");
                delete c.dataset.touched;
                var host = c.type === "radio" ? groupContainer(c) : c;
                if (host._feedback) {
                    host._feedback.textContent = "";
                    host._feedback.classList.remove("d-block");
                }
            });
            updateOtherField();
            updateCounter();
            showStatus("", "");
        }, 0);
    });


    /* ---------- sending ---------- */

    function buildPayload() {
        var payload = {};
        new FormData(form).forEach(function (value, key) {
            if (key === "botcheck" || key === "surname") { return; }
            value = String(value).trim();
            if (value === "") { return; }
            var label = LABELS[key] || key;
            payload[label] = payload[label] ? payload[label] + ", " + value : value;
        });
        var first = form.elements.namedItem("name").value.trim();
        var last = form.elements.namedItem("surname").value.trim();
        payload.name = first + " " + last;
        return payload;
    }

    function finishSending() {
        sending = false;
        form.removeAttribute("aria-busy");
        submitButton.disabled = false;
        submitButton.textContent = "Send message";
    }

    function send() {
        sending = true;
        form.setAttribute("aria-busy", "true");
        submitButton.disabled = true;
        submitButton.textContent = "Sending\u2026";
        showStatus("", "");

        fetch(form.getAttribute("action"), {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(buildPayload())
        })
            .then(function (response) {
                return response.json().then(function (json) {
                    return { ok: response.ok && json.success !== false, json: json };
                });
            })
            .then(function (result) {
                if (!result.ok) { throw new Error("Not sent"); }
                showStatus("success", "Thank you! Your message has been sent.");
                window.location.href = SUCCESS_PAGE;
            })
            .catch(function () {
                finishSending();
                showStatus("danger", "Sorry, your message could not be sent. Please try again, " +
                    "or call 071 790 4025.");
            });
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (sending) { return; }

        // A robot filled in the hidden box: pretend everything worked
        var trap = form.elements.namedItem("botcheck");
        if (trap && trap.checked) { return; }

        // tidy the phone number even if the visitor pressed Enter without leaving the box
        var phoneBox = document.getElementById("phone");
        if (phoneBox) { phoneBox.value = tidyPhone(phoneBox.value); }

        var firstBad = null;
        var seen = {};
        fields.forEach(function (c) {
            if (c.type === "radio") {
                if (seen[c.name]) { return; }
                seen[c.name] = true;
            }
            c.dataset.touched = "1";
            if (!validate(c) && !firstBad) { firstBad = c; }
        });

        if (firstBad) {
            showStatus("danger", "Please fix the highlighted fields and try again.");
            firstBad.focus();
            if (firstBad.scrollIntoView) {
                firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            return;
        }

        var key = form.elements.namedItem("access_key");
        if (!key || !key.value || key.value === KEY_PLACEHOLDER) {
            showStatus("warning", "The form is not connected yet. Please call 071 790 4025 " +
                "or email cityofdestinyinternational@gmail.com.");
            return;
        }

        send();
    });

    updateOtherField();
})();
