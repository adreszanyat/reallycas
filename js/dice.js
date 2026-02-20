function initDice() {
    updateDiceOdds(50);
}

function updateDiceOdds(value) {
    document.getElementById('diceThreshold').textContent = value;
    const chance = 100 - value;
    document.getElementById('diceChance').textContent = chance + '%';
    const multiplier = (100 / chance * 0.98).toFixed(2);
    document.getElementById('diceMultiplier').textContent = multiplier + 'x';
}

async function rollDice() {
    const btn = document.getElementById('diceBtn');
    if (btn.disabled) return;

    const bet = parseInt(document.getElementById('diceBet').value);
    const threshold = parseInt(document.getElementById('diceSlider').value);

    if (balance < bet) return showNotification('Недостаточно средств!', 'error');

    btn.disabled = true;
    balance -= bet;
    updateBalance();

    // Анимация броска
    const resultEl = document.getElementById('diceResult');
    for (let i = 0; i < 20; i++) {
        resultEl.textContent = Math.floor(Math.random() * 100);
        await sleep(50);
    }

    const result = Math.floor(Math.random() * 100) + 1;
    resultEl.textContent = result;

    const chance = 100 - threshold;
    const multiplier = (100 / chance * 0.98);

    if (result > threshold) {
        const win = Math.floor(bet * multiplier);
        balance += win;
        updateBalance();
        showWinModal(win, multiplier.toFixed(2));
        resultEl.style.filter = 'drop-shadow(0 0 30px #0f0)';
    } else {
        resultEl.style.filter = 'drop-shadow(0 0 30px #f00)';
    }

    setTimeout(() => {
        resultEl.style.filter = '';
        btn.disabled = false;
    }, 1000);
}