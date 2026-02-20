// js/plinko.js
function initPlinko() {
    drawPlinkoBoard();
}

function drawPlinkoBoard() {
    const canvas = document.getElementById('plinkoCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Рисуем колышки
    const rows = 10;
    const cols = 15;
    const pegRadius = 5;
    const startX = 50;
    const startY = 50;
    const spacingX = (canvas.width - 100) / (cols - 1);
    const spacingY = (canvas.height - 150) / rows;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (row % 2 === 0 && col % 2 === 0) continue;
            if (row % 2 === 1 && col % 2 === 1) continue;

            const x = startX + col * spacingX + (row % 2 === 1 ? spacingX / 2 : 0);
            const y = startY + row * spacingY;

            ctx.beginPath();
            ctx.arc(x, y, pegRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#00ffff';
            ctx.fill();
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ffff';
        }
    }
    ctx.shadowBlur = 0;

    // Ячейки снизу
    const slotValues = [0.2, 0.5, 1, 5, 10, 50, 10, 5, 1, 0.5, 0.2];
    const slotWidth = canvas.width / slotValues.length;

    slotValues.forEach((val, i) => {
        ctx.fillStyle = val >= 10 ? 'rgba(255,0,255,0.3)' : val >= 5 ? 'rgba(0,255,255,0.3)' : 'rgba(255,255,0,0.3)';
        ctx.fillRect(i * slotWidth, canvas.height - 60, slotWidth - 5, 60);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Orbitron';
        ctx.textAlign = 'center';
        ctx.fillText('x' + val, i * slotWidth + slotWidth / 2, canvas.height - 20);
    });
}

async function dropPlinko() {
    const btn = document.getElementById('plinkoBtn');
    if (btn.disabled) return;

    const bet = parseInt(document.getElementById('plinkoBet').value);
    if (balance < bet) return showNotification('Недостаточно средств!', 'error');

    btn.disabled = true;
    balance -= bet;
    updateBalance();

    const canvas = document.getElementById('plinkoCanvas');
    const ctx = canvas.getContext('2d');

    // Анимация шарика
    let x = canvas.width / 2 + (Math.random() - 0.5) * 100;
    let y = 20;
    const slotValues = [0.2, 0.5, 1, 5, 10, 50, 10, 5, 1, 0.5, 0.2];

    // Симуляция падения
    let path = [];
    for (let i = 0; i < 10; i++) {
        x += (Math.random() > 0.5 ? 1 : -1) * 35;
        y += 40;
        path.push({ x, y });
    }

    // Определяем итоговый слот
    const slotIndex = Math.floor((x / canvas.width) * slotValues.length);
    const finalMultiplier = slotValues[Math.max(0, Math.min(slotIndex, slotValues.length - 1))];

    // Анимация
    for (let pos of path) {
        drawPlinkoBoard();
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = '#ff00ff';
        ctx.fill();
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#ff00ff';
        await sleep(100);
    }

    const win = Math.floor(bet * finalMultiplier);
    if (win > 0) {
        balance += win;
        updateBalance();
        showWinModal(win, finalMultiplier);
    }

    drawPlinkoBoard();
    btn.disabled = false;
}