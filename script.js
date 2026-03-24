const canvas = document.getElementById('rajzCanvas');
const ctx = canvas.getContext('2d');
const colourPicker = document.getElementById('szinValaszto');

let isDrawing = false;
let lastX = 0;
let lastY = 0;

function setCanvasSize(keepContent = false) {
    const dpr = window.devicePixelRatio || 1;
    const w = 600;
    const h = 800;

    let backup;
    if (keepContent && canvas.width && canvas.height) {
        backup = document.createElement('canvas');
        backup.width = canvas.width;
        backup.height = canvas.height;
        backup.getContext('2d').drawImage(canvas, 0, 0);
    }

    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawEggBackground();

    if (backup) {
        ctx.drawImage(backup, 0, 0, w, h);
    }
}

function getEggPath() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const egg = new Path2D();
    egg.ellipse(w / 2, h / 2, w * 0.35, h * 0.45, 0, 0, Math.PI * 2);
    return egg;
}

function drawEggBackground() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const egg = getEggPath();

    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 4;

    ctx.fill(egg);
    ctx.stroke(egg);
}

function drawClippedLine(x1, y1, x2, y2) {
    const egg = getEggPath();

    const distance = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(1, Math.ceil(distance / 2));

    ctx.save();
    ctx.strokeStyle = colourPicker.value;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';

    let drawingSegment = false;
    ctx.beginPath();

    for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = x1 + (x2 - x1) * t;
        const y = y1 + (y2 - y1) * t;

        if (ctx.isPointInPath(egg, x, y)) {
            if (!drawingSegment) {
                ctx.moveTo(x, y);
                drawingSegment = true;
            } else {
                ctx.lineTo(x, y);
            }
        } else {
            if (drawingSegment) {
                ctx.stroke();
                ctx.beginPath();
                drawingSegment = false;
            }
        }
    }

    if (drawingSegment) ctx.stroke();

    ctx.restore();
}

canvas.addEventListener('mousedown', (e) => {
    const egg = getEggPath();
    if (!ctx.isPointInPath(egg, e.offsetX, e.offsetY)) return;
    isDrawing = true;
    [lastX, lastY] = [e.offsetX, e.offsetY];
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    drawClippedLine(lastX, lastY, e.offsetX, e.offsetY);
    [lastX, lastY] = [e.offsetX, e.offsetY];
});

canvas.addEventListener('mouseup', () => {
    isDrawing = false;
});

canvas.addEventListener('mouseout', () => {
    isDrawing = false;
});

window.addEventListener('resize', () => {
    setCanvasSize(true);
});

setCanvasSize();

