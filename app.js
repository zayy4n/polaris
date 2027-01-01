const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

const numberInputs = document.querySelectorAll('input[type="number"]');
const latInput = document.getElementById("lat") || numberInputs[0];
const lonInput = document.getElementById("lon") || numberInputs[1];
const hoursInput = document.getElementById("hours") || document.querySelector('input[type="range"]');
const hoursLabel = document.getElementById("hours-value");

function getDomeMetrics() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2 + 6;
    const radius = Math.min(cx, cy) - 36;
    return {cx, cy, radius };
}

function drawDomeBase({cx,cy,radius}) {
    ctx.clearRect(0,0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0 , Math.PI * 2);
    ctx.strokeStyle = "#4b6cb7";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "c7d5f0";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText("N", cx, cy - radius - 14);
    ctx.fillText("S", cx, cy + radius + 14);
    ctx.fillText("E", cx - radius - 14, cy);
    ctx.fillText("W", cx + radius + 14, cy);
}

function getStarRadius(mag) {
    return Math.max(1.8, 4.6 - mag * 0.55);
}

function renderSky() {
    const metrics = getDomeMetrics();
    drawDomeBase(metrics);

    const latDeg = parseFloat(latInput?.value) || 0;
    const lonDeg = parseFloat(lonInput?.value) || 0;
    const hoursOffset = parseFloat(hoursInput?.value) || 0;

    if (hoursLabel) {
        hoursLabel.textContent = '${hoursOffset}h';
    }

    const targetDate = new Date(Date.now() + hoursOffset * 3600 * 1000);

    for (const star of STARS) {
        const{alt,az} = equatorialToHorizontal(
            star.ra,
            star.dec,
            latDeg,
            lonDeg,
            targetDate
        );

        if (alt <= 0) continue;

        const {x,y} = projectToDome(
            alt,
            az,
            metrics.cx,
            metrics.cy,
            metrics.radius
        );

        ctx.beginPath();
        ctx.arc(x,y, getStarRadius(star.mag), 0, Math.PI * 2);
        ctx.fillStyle = "#f8fafc";
        ctx.fill();
    }
}

[latInput, lonInput, hoursInput].forEach((el) => {
    if (el) {
        el.addEventListener("input", renderSky);
        el.addEventListener("change", renderSky);
    }
});

renderSky();