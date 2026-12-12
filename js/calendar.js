(function () {
    "use strict";

    var button = document.getElementById("add-services-calendar");
    var rows = document.querySelectorAll("[data-weekly-calendar]");
    var status = document.getElementById("calendar-status");
    var timezone = "Africa/Johannesburg";
    var location = "CODI Church premises, alongside the R71 Road, Phalaborwa";

    if (!button || !rows.length) return;

    function escapeText(value) {
        return String(value).replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n")
            .replace(/,/g, "\\,").replace(/;/g, "\\;");
    }

    button.addEventListener("click", function () {
        var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
        var lines = [
            "BEGIN:VCALENDAR", "VERSION:2.0",
            "PRODID:-//City of Destiny International//Weekly Services//EN",
            "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
            "BEGIN:VTIMEZONE", "TZID:" + timezone, "X-LIC-LOCATION:" + timezone,
            "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0200",
            "TZOFFSETTO:+0200", "TZNAME:SAST", "END:STANDARD", "END:VTIMEZONE"
        ];

        Array.prototype.forEach.call(rows, function (row) {
            var day = row.getAttribute("data-day");
            var date = row.getAttribute("data-date");
            var start = row.getAttribute("data-start").replace(":", "") + "00";
            var end = row.getAttribute("data-end").replace(":", "") + "00";
            var title = row.querySelector("th").textContent.trim();
            var description = row.querySelector("td:last-child").textContent.trim();

            lines.push(
                "BEGIN:VEVENT",
                "UID:codi-" + day.toLowerCase() + "-service@cityofdestinyinternational",
                "DTSTAMP:" + stamp,
                "DTSTART;TZID=" + timezone + ":" + date + "T" + start,
                "DTEND;TZID=" + timezone + ":" + date + "T" + end,
                "RRULE:FREQ=WEEKLY;BYDAY=" + day,
                "SUMMARY:" + escapeText(title),
                "DESCRIPTION:" + escapeText(description),
                "LOCATION:" + escapeText(location),
                "END:VEVENT"
            );
        });

        lines.push("END:VCALENDAR");
        var blob = new Blob([lines.join("\r\n") + "\r\n"], {
            type: "text/calendar;charset=utf-8"
        });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "codi-weekly-services.ics";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);

        if (status) status.textContent = "Calendar file downloaded with all five weekly services.";
    });
})();