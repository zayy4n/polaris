const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");

function drawDomeBase() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const radius = Math.min(cx, cy) - 30;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.beginPath();
    ctx.arc(cx,cy,radius,0,Math.PI * 2);
    ctx.strokeStyle = "#4b5cb7";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#c7d5f0";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // direction set up for looking at the sky
    ctx.fillText("N", cx, cy - radius - 14);
    ctx.fillText("S", cx, cy + radius + 14);
    ctx.fillText("E", cx - radius - 14, cy);
    ctx.fillText("W", cx + radius + 14, cy);
}

drawDomeBase();