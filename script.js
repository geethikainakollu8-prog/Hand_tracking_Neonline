const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let prevX = null;
let prevY = null;

let smoothX = null;
let smoothY = null;

let lostTimer = null;

// CAMERA

navigator.mediaDevices
.getUserMedia({
    video: true
})
.then(stream => {
    video.srcObject = stream;
})
.catch(err => {
    console.error(err);
});

// DRAW FUNCTION

function drawNeon(x, y){

    if(prevX === null){

        prevX = x;
        prevY = y;

        return;
    }

    ctx.beginPath();

    ctx.moveTo(prevX, prevY);
    ctx.lineTo(x, y);

    ctx.strokeStyle = "#7df9ff";

    ctx.lineWidth = 5;

    ctx.lineCap = "round";

    ctx.shadowBlur = 20;

    ctx.shadowColor = "#7df9ff";

    ctx.stroke();

    prevX = x;
    prevY = y;
}

// MEDIAPIPE

const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.4,
    minTrackingConfidence: 0.4
});

// HAND TRACKING

hands.onResults(results => {

    if (
        results.multiHandLandmarks &&
        results.multiHandLandmarks.length > 0
    ) {

        clearTimeout(lostTimer);

        const hand =
            results.multiHandLandmarks[0];

        const tip =
            hand[8];

        const pip =
            hand[6];

        const rawX =
            (1 - tip.x) * canvas.width;

        const rawY =
            tip.y * canvas.height;

        // Smooth movement

        if(smoothX === null){

            smoothX = rawX;
            smoothY = rawY;
        }

        smoothX += (rawX - smoothX) * 0.25;
        smoothY += (rawY - smoothY) * 0.25;

        const x = smoothX;
        const y = smoothY;

        // Draw only when index finger is up

        if(tip.y < pip.y){

            drawNeon(x, y);

        }

    } else {

        lostTimer = setTimeout(() => {

            prevX = null;
            prevY = null;

            smoothX = null;
            smoothY = null;

        }, 700);

    }

});

// START CAMERA TRACKING

const camera = new Camera(video, {

    onFrame: async () => {

        await hands.send({
            image: video
        });

    },

    width: 640,
    height: 480

});

camera.start();

// CLEAR BUTTON

document
.getElementById("clearBtn")
.addEventListener("click", () => {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

});

// SAVE BUTTON

document
.getElementById("saveBtn")
.addEventListener("click", () => {

    const link =
        document.createElement("a");

    link.download =
        "drawing.png";

    link.href =
        canvas.toDataURL();

    link.click();

});

// RESIZE

window.addEventListener("resize", () => {

    canvas.width =
        window.innerWidth;

    canvas.height =
        window.innerHeight;

});