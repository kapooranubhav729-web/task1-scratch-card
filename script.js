const canvas = document.getElementById('scratch-canvas');
const ctx = canvas.getContext('2d');
const codeEl = document.getElementById('promo-code');
const descEl = document.getElementById('promo-desc');
const statusText = document.getElementById('status-text');

let isRevealed = localStorage.getItem('isRevealed') === 'true';
let currentPromo = JSON.parse(localStorage.getItem('currentPromo'));

async function initCard() {
    const response = await fetch('data.json');
    const promos = await response.json();

    if (!currentPromo || isRevealed) {
        currentPromo = promos[Math.floor(Math.random() * promos.length)];
        localStorage.setItem('currentPromo', JSON.stringify(currentPromo));
        localStorage.setItem('isRevealed', 'false');
        isRevealed = false;
    }

    codeEl.innerText = currentPromo.code;
    setupCanvas();
}

function setupCanvas() {
    canvas.width = 300;
    canvas.height = 350;

    const grad = ctx.createLinearGradient(0, 0, 300, 350);
    grad.addColorStop(0, '#adb5bd');
    grad.addColorStop(0.5, '#dee2e6');
    grad.addColorStop(1, '#adb5bd');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    canvas.addEventListener('pointermove', scratch);
}

function scratch(e) {
    if (e.buttons !== 1 && e.pointerType !== 'touch') return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();

    checkReveal();
}

function checkReveal() {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparentPixels = 0;
    for (let i = 3; i < imageData.data.length; i += 4) {
        if (imageData.data[i] === 0) transparentPixels++;
    }

    if (transparentPixels > (imageData.data.length / 4) * 0.4) {
        canvas.style.opacity = '0';
        statusText.innerText = "Congratulations!";
        descEl.innerText = currentPromo.description;
        localStorage.setItem('isRevealed', 'true');
    }
}

initCard();