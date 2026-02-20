// js/crash.js
let crashState = { running: false, multiplier: 1.0, interval: null };

function initCrash() {
    const canvas = document.getElementById('crashCanvas');
    const ctx = canvas.getContext('2d');
    // Рисуем сетку
    ctx.strokeStyle = 'rgba(0,255,255,0.2)';
    ctx.lineWidth = 1;
    for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }
    for (let i = 0; i < canvas.height; i += 50) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
    }
}

function startCrash() {
    if (crashState.running) return;
    const bet = parseInt(document.getElementById('crashBet').value);
    if (balance < bet) return showNotification('Недостаточно средств!', 'error');

    balance -= bet;
    updateBalance();
    crashState.running = true;
    crashState.multiplier = 1.0;
    crashState.startTime = Date.now();

    document.getElementById('crashStartBtn').style.display = 'none';
    document.getElementById('crashCashoutBtn').style.display = 'inline-block';

    const targetCrash = 1 + Math.random() * 10; // Случайный краш до x11

    crashState.interval = setInterval(() => {
        const elapsed = (Date.now() - crashState.startTime) / 1000;
        crashState.multiplier = Math.pow(1.05, elapsed * 10).toFixed(2);

        document.getElementById('crashMultiplier').textContent = crashState.multiplier + 'x';
        document.getElementById('cashoutValue').textContent = crashState.multiplier + 'x';

        // Рисуем график
        drawCrashGraph();

        // Проверка авто-вывода
        const autoCash = parseFloat(document.getElementById('crashAuto').value);
        if (parseFloat(crashState.multiplier) >= autoCash) {
            cashoutCrash();
            return;
        }

        // Краш
        if (parseFloat(crashState.multiplier) >= targetCrash) {
            endCrash(false);
        }
    }, 50);
}

function drawCrashGraph() {
    const canvas = document.getElementById('crashCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Сетка
    ctx.strokeStyle = 'rgba(0,255,255,0.1)';
    for (let i = 0; i < canvas.width; i += 50) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
    }

    // Кривая
    ctx.strokeStyle = '#00ff88';
    ctx.lineWidth = 3;
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#00ff88';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);

    for (let x = 0; x < canvas.width; x += 5) {
        const y = canvas.height - (Math.pow(1.05, x / 10) * 20);
        ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
}

function cashoutCrash() {
    if (!crashState.running) return;
    const bet = parseInt(document.getElementById('crashBet').value);
    const win = Math.floor(bet * parseFloat(crashState.multiplier));
    endCrash(true, win);
}

function endCrash(isWin, winAmount = 0) {
    clearInterval(crashState.interval);
    crashState.running = false;

    if (isWin) {
        balance += winAmount;
        updateBalance();
        showWinModal(winAmount, parseFloat(crashState.multiplier));

        // Добавляем в историю
        const history = document.getElementById('crashHistory');
        const item = document.createElement('div');
        item.style.cssText = 'background: rgba(0,255,0,0.3); padding: 10px; border-radius: 5px; color: #0f0;';
        item.textContent = crashState.multiplier + 'x';
        history.insertBefore(item, history.firstChild);
    } else {
        document.getElementById('crashMultiplier').textContent = 'CRASH!';
        document.getElementById('crashMultiplier').style.color = '#ff0044';

        const history = document.getElementById('crashHistory');
        const item = document.createElement('div');
        item.style.cssText = 'background: rgba(255,0,0,0.3); padding: 10px; border-radius: 5px; color: #f44;';
        item.textContent = crashState.multiplier + 'x';
        history.insertBefore(item, history.firstChild);
    }

    setTimeout(() => {
        document.getElementById('crashStartBtn').style.display = 'inline-block';
        document.getElementById('crashCashoutBtn').style.display = 'none';
        document.getElementById('crashMultiplier').textContent = '1.00x';
        document.getElementById('crashMultiplier').style.color = '';
    }, 2000);
}