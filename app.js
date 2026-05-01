// TypeRace — Typing Speed Test
const TEXTS = [
    "The quick brown fox jumps over the lazy dog near the riverbank while the sun sets behind the mountains casting golden rays across the peaceful valley below",
    "Programming is the art of telling a computer what to do through carefully crafted instructions that transform abstract ideas into working software solutions",
    "In the world of web development every line of code matters from the structure of your HTML to the styling in your CSS and the logic in your JavaScript files",
    "Open source software has revolutionized how developers collaborate sharing knowledge and building tools that power the modern internet and cloud infrastructure",
    "Machine learning algorithms process vast amounts of data to identify patterns and make predictions enabling applications from image recognition to natural language",
    "The best way to learn programming is through practice building real projects and solving problems that challenge your understanding of fundamental concepts",
    "Version control systems like Git help developers track changes collaborate with teams and maintain a history of every modification made to the source code",
    "APIs serve as bridges between different software systems allowing applications to communicate exchange data and integrate functionality across platforms",
];

let duration = 30;
let timeLeft = 30;
let timer = null;
let started = false;
let finished = false;
let currentText = '';
let charIndex = 0;
let errors = 0;
let totalTyped = 0;
let history = JSON.parse(localStorage.getItem('typerace_history') || '[]');

function setDuration(d) {
    duration = d;
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.toggle('active', +b.dataset.time === d));
    resetTest();
}

function resetTest() {
    clearInterval(timer);
    timer = null; started = false; finished = false;
    charIndex = 0; errors = 0; totalTyped = 0;
    timeLeft = duration;
    currentText = TEXTS[Math.floor(Math.random() * TEXTS.length)];
    document.getElementById('timer').textContent = timeLeft;
    document.getElementById('wpm').textContent = '0';
    document.getElementById('accuracy').textContent = '100';
    document.getElementById('chars-typed').textContent = '0';
    document.getElementById('type-input').value = '';
    document.getElementById('type-input').disabled = false;
    document.getElementById('type-input').focus();
    document.getElementById('results').style.display = 'none';
    renderText();
    renderHistory();
}

function renderText() {
    const display = document.getElementById('text-display');
    display.innerHTML = currentText.split('').map((ch, i) => {
        let cls = 'pending';
        if (i < charIndex) cls = 'correct';
        if (i === charIndex) cls = 'current';
        return `<span class="char ${cls}" id="ch-${i}">${ch}</span>`;
    }).join('');
}

function onType() {
    if (finished) return;
    if (!started) startTimer();
    const input = document.getElementById('type-input').value;
    const typed = input[input.length - 1];
    if (input.length > charIndex + 1) {
        document.getElementById('type-input').value = input.slice(0, charIndex + 1);
        return;
    }
    if (input.length === 0) return;

    totalTyped++;
    const expected = currentText[charIndex];
    const el = document.getElementById(`ch-${charIndex}`);
    if (typed === expected) {
        el.className = 'char correct';
    } else {
        el.className = 'char error';
        errors++;
    }
    charIndex++;
    document.getElementById('chars-typed').textContent = charIndex;
    updateWPM();

    if (charIndex < currentText.length) {
        document.getElementById(`ch-${charIndex}`).className = 'char current';
    }
    if (charIndex >= currentText.length) finishTest();

    document.getElementById('type-input').value = '';
}

function startTimer() {
    started = true;
    timer = setInterval(() => {
        timeLeft--;
        document.getElementById('timer').textContent = timeLeft;
        updateWPM();
        if (timeLeft <= 0) finishTest();
    }, 1000);
}

function updateWPM() {
    const elapsed = duration - timeLeft || 1;
    const minutes = elapsed / 60;
    const words = (charIndex - errors) / 5;
    const wpm = Math.max(0, Math.round(words / minutes));
    const acc = totalTyped > 0 ? Math.round(((totalTyped - errors) / totalTyped) * 100) : 100;
    document.getElementById('wpm').textContent = wpm;
    document.getElementById('accuracy').textContent = acc;
}

function finishTest() {
    clearInterval(timer);
    finished = true;
    document.getElementById('type-input').disabled = true;
    const elapsed = duration - timeLeft || 1;
    const wpm = Math.max(0, Math.round(((charIndex - errors) / 5) / (elapsed / 60)));
    const acc = totalTyped > 0 ? Math.round(((totalTyped - errors) / totalTyped) * 100) : 100;

    document.getElementById('final-wpm').textContent = wpm;
    document.getElementById('final-acc').textContent = acc + '%';
    document.getElementById('final-chars').textContent = charIndex;
    document.getElementById('final-errors').textContent = errors;
    document.getElementById('results').style.display = 'block';

    history.unshift({ wpm, accuracy: acc, chars: charIndex, errors, duration, date: new Date().toLocaleString() });
    history = history.slice(0, 10);
    localStorage.setItem('typerace_history', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const el = document.getElementById('history');
    if (!history.length) { el.innerHTML = ''; return; }
    el.innerHTML = `<h3>📊 History</h3>${history.map(h =>
        `<div class="history-item"><span>${h.date}</span><span><b>${h.wpm}</b> WPM</span><span>${h.accuracy}% acc</span><span>${h.duration}s</span></div>`
    ).join('')}`;
}

document.addEventListener('DOMContentLoaded', resetTest);
