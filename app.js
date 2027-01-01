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

    ctx.fillStyle = "#c7d5f0";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText("N", cx, cy - radius - 14);
    ctx.fillText("S", cx, cy + radius + 14);
    ctx.fillText("E", cx - radius - 14, cy);
    ctx.fillText("W", cx + radius + 14, cy);
}

function getStarStyle(mag) {
    // lower mag implies brighter star
    const radius = Math.max(1.5, Math.min(7.5, 5.2 - mag * 1.15));
    const alpha =  Math.max(0.45, Math.min(1, 0.95 - mag * 0.12));
    return { radius, alpha };
}

function renderSky() {
    const metrics = getDomeMetrics();
    drawDomeBase(metrics);

    const latDeg = parseFloat(latInput?.value) || 0;
    const lonDeg = parseFloat(lonInput?.value) || 0;
    const hoursOffset = parseFloat(hoursInput?.value) || 0;

    if (hoursLabel) {
        hoursLabel.textContent = `${hoursOffset}h`;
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

        const {radius, alpha} = getStarStyle(star.mag);

        if (star.mag < 0.5) {
            ctx.beginPath();
            ctx.arc(x,y, radius * 2.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(186, 215, 255, ${alpha * 0.22})`;
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(x,y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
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