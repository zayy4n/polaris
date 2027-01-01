const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

const numberInputs = document.querySelectorAll('input[type="number"]');
const latInput = document.getElementById("lat") || numberInputs[0];
const lonInput = document.getElementById("lon") || numberInputs[1];
const hoursInput = document.getElementById("hours") || document.querySelector('input[type="range"]');
const hoursLabel = document.getElementById("hours-val");
const selectedLabel =  document.getElementById("star-details");

let visibleStars = [];
let selectedStarName = null;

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

    //30 and 60 degree altitude rings
    // **90 degree is center and 0 is outer circle
    ctx.save();
    ctx.setLineDash([4,5]);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 1;

    [30,60].forEach((alt) => {
        const r = ((90 - alt) / 90) * radius;
        ctx.stroke();
    });

    //adding crosshairs
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.moveTo(cx-radius, cy);
    ctx.lineTo(cx +radius, cy);
    ctx.stroke();
    ctx.restore();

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
    visibleStars = [];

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

        if (star.name === selectedStarName) {
            ctx.beginPath();
            ctx.arc(x, y,radius + 5,0, Math.PI * 2);
            ctx.strokeStyle = "#7dd3fc";
            ctx.lineWidth = 1.5;
            ctx.stroke();
        }

        if (star.mag < 1.0 || star.name === selectedStarName) {
            ctx.fillStyle = star.name === selectedStarName
                ? "#bae6fd"
                : "rgba(226, 232, 240, 0.78)";
            ctx.font = "11px sans-serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "bottom";
            ctx.fillText(star.name, x + radius + 4 , y - 2);
        }

        visibleStars.push({
            name: star.name,
            mag: star.mag,
            alt,
            az,
            x,
            y,
            radius
        });
    }
}

canvas.addEventListener("click", (e) => {
    const rect =  canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    let closest = null;
    let bestDist = Infinity;

    for (const star of visibleStars) {
        const dist = Math.hypot(clickX - star.x, clickY - star.y);
        if (dist <= star.radius + 8 && dist < bestDist) {
            bestDist = dist;
            closest = star;
        }
    }

    if (closest) {
        selectedStarName = closest.name;
        if (selectedLabel) {
            selectedLabel.textContent = `${closest.name} - mag ${closest.mag}, alt ${closest.alt.toFixed(1)}°, az ${closest.az.toFixed(1)}°`;
        }
        renderSky();
    }
});

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    const overStar = visibleStars.some(
        (star) => Math.hypot(mouseX - star.x, mouseY - star.y) <= star.radius + 8
    );
    canvas.style.cursor = overStar ? "pointer" : "default";
});

[latInput, lonInput, hoursInput].forEach((el) => {
    if (el) {
        el.addEventListener("input", renderSky);
        el.addEventListener("change", renderSky);
    }
});

const helpToggle = document.getElementById("help-toggle");
const helpPanel = document.getElementById("help-panel");

if (helpToggle && helpPanel) {
    helpToggle.addEventListener("click", () => {
        const isOpen = !helpPanel.hidden;
        helpPanel.hidden = isOpen;
        helpToggle.setAttribute("aria-expanded", String(!isOpen));
    });
}

renderSky();