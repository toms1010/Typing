// ========================
// MATRIX RAIN BACKGROUND (optimized with requestAnimationFrame)
// ========================
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let animationId = null;
let rainDrops = [];
let columns = 0;
const fontSize = 16;
const katakana = 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブヅプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン';
const latin = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const nums = '0123456789';
const symbols = '!"#$%&\'()*+,-./:;<=>?@[\\]^_`{|}~';
const alphabet = katakana + latin + nums + symbols;

function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    columns = Math.floor(width / fontSize);
    // Reset rain drops
    rainDrops = [];
    for (let x = 0; x < columns; x++) {
        rainDrops[x] = Math.random() * -100;
    }
}

function drawMatrix() {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#00ff00';
    ctx.font = fontSize + 'px monospace';
    for (let i = 0; i < rainDrops.length; i++) {
        const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
        ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
        if (rainDrops[i] * fontSize > height && Math.random() > 0.975) {
            rainDrops[i] = 0;
        }
        rainDrops[i]++;
    }
    animationId = requestAnimationFrame(drawMatrix);
}

function startMatrixRain() {
    if (animationId) cancelAnimationFrame(animationId);
    resizeCanvas();
    drawMatrix();
}

function stopMatrixRain() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

window.addEventListener('resize', () => {
    resizeCanvas();
    if (testActive) updateCursorPosition();
});
startMatrixRain();

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    stopMatrixRain();
    if (timerInterval) clearInterval(timerInterval);
});

// ========================
// TYPING TEST LOGIC
// ========================
const hackerTexts = [
    "The hacker known as Zero Cool breached the Gibson mainframe using a quantum encryption algorithm.",
    "Accessing root requires bypassing the firewall and exploiting the buffer overflow vulnerability.",
    "Your mission is to infiltrate the neural network and extract the encrypted data packets.",
    "The mainframe security protocol has detected unauthorized access attempts from your IP address.",
    "To complete the hack, you must decrypt the RSA-2048 key using a brute force dictionary attack.",
    "Warning: The intrusion detection system will trigger if you exceed 3 failed login attempts.",
    "The backdoor exploit requires precise timing and knowledge of the system architecture.",
    "Cybersecurity experts recommend using multi-factor authentication to prevent credential stuffing attacks.",
    "The dark web marketplace offers zero-day exploits for various operating systems and applications.",
    "Penetration testing involves simulating cyber attacks to identify vulnerabilities in a system."
];

// DOM Elements
const textDisplay = document.getElementById('text-display');
const typingInput = document.getElementById('typing-input');
const cursorSpan = document.getElementById('cursor');
const timerSpan = document.getElementById('timer');
const wpmSpan = document.getElementById('wpm');
const accuracySpan = document.getElementById('accuracy');
const progressBar = document.getElementById('progress-bar');
const startBtn = document.getElementById('start-btn');
const statusSpan = document.getElementById('status');

// State
let currentText = '';
let typedText = '';
let startTime = null;
let timerInterval = null;
let testActive = false;
let testStarting = false; // prevent double-click

// Helper: measure text width (waits for font if needed)
async function getTextWidth(text, font = '16px Source Code Pro') {
    await document.fonts.ready;
    const canvasMeasure = document.createElement('canvas');
    const context = canvasMeasure.getContext('2d');
    context.font = font;
    return context.measureText(text).width;
}

// Update custom cursor position
async function updateCursorPosition() {
    if (!testActive) return;
    const inputWidth = typingInput.offsetWidth;
    const typed = typingInput.value;
    const textWidth = await getTextWidth(typed, '16px Source Code Pro');
    const paddingLeft = parseFloat(getComputedStyle(typingInput).paddingLeft) || 4;
    let leftPos = Math.min(textWidth + paddingLeft, inputWidth - 10);
    if (leftPos < paddingLeft) leftPos = paddingLeft;
    cursorSpan.style.left = leftPos + 'px';
}

// Render the text with spans
function renderTextDisplay() {
    textDisplay.innerHTML = '';
    for (let i = 0; i < currentText.length; i++) {
        const span = document.createElement('span');
        span.id = `char-${i}`;
        span.textContent = currentText[i];
        textDisplay.appendChild(span);
    }
}

// Update colors for correct/incorrect chars
function updateCharacterStyles() {
    for (let i = 0; i < currentText.length; i++) {
        const charSpan = document.getElementById(`char-${i}`);
        if (!charSpan) continue;
        if (i < typedText.length) {
            charSpan.className = typedText[i] === currentText[i] ? 'typed-correct' : 'typed-incorrect';
            charSpan.classList.remove('current-char');
        } else {
            charSpan.className = '';
            charSpan.classList.remove('current-char');
        }
    }
    if (typedText.length < currentText.length) {
        const nextChar = document.getElementById(`char-${typedText.length}`);
        if (nextChar) nextChar.classList.add('current-char');
    }
}

// Update progress bar
function updateProgress() {
    const percent = (typedText.length / currentText.length) * 100;
    progressBar.style.width = percent + '%';
}

// Update accuracy display
function updateAccuracy() {
    if (typedText.length === 0) {
        accuracySpan.textContent = '100%';
        return;
    }
    let correct = 0;
    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] === currentText[i]) correct++;
    }
    const acc = Math.round((correct / typedText.length) * 100);
    accuracySpan.textContent = acc + '%';
}

// Timer and real-time WPM
function updateTimerDisplay() {
    if (!startTime || !testActive) return;
    const elapsed = (Date.now() - startTime) / 1000;
    timerSpan.textContent = elapsed.toFixed(2) + 's';
    
    const wordsTyped = typedText.trim().split(/\s+/).filter(w => w.length > 0).length;
    const minutes = elapsed / 60;
    const currentWPM = minutes > 0 ? Math.round(wordsTyped / minutes) : 0;
    wpmSpan.textContent = currentWPM;
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval);
    startTime = Date.now();
    timerInterval = setInterval(() => {
        if (testActive) updateTimerDisplay();
    }, 10);
}

// Finish test
function finishTest() {
    if (!testActive) return;
    testActive = false;
    testStarting = false;
    clearInterval(timerInterval);
    typingInput.disabled = true;
    statusSpan.textContent = '[COMPLETED]';
    
    const elapsed = (Date.now() - startTime) / 1000;
    const finalWords = typedText.trim().split(/\s+/).filter(w => w.length > 0).length;
    const finalWPM = elapsed > 0 ? Math.round((finalWords / elapsed) * 60) : 0;
    wpmSpan.textContent = finalWPM;
    
    let finalCorrect = 0;
    for (let i = 0; i < currentText.length; i++) {
        if (i < typedText.length && typedText[i] === currentText[i]) finalCorrect++;
    }
    const finalAcc = Math.round((finalCorrect / currentText.length) * 100);
    accuracySpan.textContent = finalAcc + '%';
    
    // Glitch effect
    wpmSpan.classList.add('hacker-text');
    accuracySpan.classList.add('hacker-text');
    timerSpan.classList.add('hacker-text');
    cursorSpan.style.opacity = '0';
}

// Reset UI for new test
function resetTestUI() {
    if (timerInterval) clearInterval(timerInterval);
    testActive = false;
    testStarting = false;
    typedText = '';
    typingInput.value = '';
    typingInput.disabled = false;
    progressBar.style.width = '0%';
    timerSpan.textContent = '00.00s';
    wpmSpan.textContent = '0';
    accuracySpan.textContent = '100%';
    statusSpan.textContent = '[READY]';
    cursorSpan.style.opacity = '1';
    cursorSpan.style.left = '0px';
    wpmSpan.classList.remove('hacker-text');
    accuracySpan.classList.remove('hacker-text');
    timerSpan.classList.remove('hacker-text');
    if (currentText) {
        for (let i = 0; i < currentText.length; i++) {
            const span = document.getElementById(`char-${i}`);
            if (span) span.className = '';
        }
    }
}

// Initialize a new test
async function initNewTest() {
    if (testStarting) return;
    testStarting = true;
    resetTestUI();
    const randomIndex = Math.floor(Math.random() * hackerTexts.length);
    currentText = hackerTexts[randomIndex];
    typedText = '';
    renderTextDisplay();
    updateCharacterStyles();
    updateProgress();
    updateAccuracy();
    await updateCursorPosition();
    
    typingInput.focus();
    testActive = true;
    startTimer();
    statusSpan.textContent = '[IN PROGRESS]';
    startBtn.innerHTML = '<i class="fas fa-sync-alt mr-2"></i> RESTART TEST';
    testStarting = false;
}

// Handle typing input
function onTypeInput(e) {
    if (!testActive) return;
    const newValue = e.target.value;
    if (newValue.length > currentText.length) {
        typingInput.value = typedText;
        return;
    }
    typedText = newValue;
    updateCharacterStyles();
    updateProgress();
    updateAccuracy();
    updateCursorPosition();
    
    if (typedText.length === currentText.length) {
        finishTest();
    }
}

// Button click handler
function onStartClick() {
    if (timerInterval) clearInterval(timerInterval);
    initNewTest();
}

// Keyboard shortcut: Escape to restart
function onKeyDown(e) {
    if (e.key === 'Escape' && testActive) {
        onStartClick();
    }
}

// Event listeners
window.addEventListener('resize', () => {
    if (testActive) updateCursorPosition();
});
typingInput.addEventListener('input', onTypeInput);
typingInput.addEventListener('keyup', updateCursorPosition);
typingInput.addEventListener('click', updateCursorPosition);
startBtn.addEventListener('click', onStartClick);
document.addEventListener('keydown', onKeyDown);

// Initial state
typingInput.disabled = true;
cursorSpan.style.left = '0px';