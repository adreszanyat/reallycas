// js/roulette.js
let rouletteState = { selected: null, bet: 100 };

function initRoulette() { }

function selectRoulette(el, num) {
    document.querySelectorAll('.bet-cell').forEach(c => c.classList.remove('selected'));
    el.classList.add('selected');
    rouletteState.selected = { type: 'number', value: num };
}

function selectRouletteColor(color) {
    rouletteState.selected = { type: 'color', value: color };
    showNotification(`Выбрано: ${color === 'red' ? 'Красное' : 'Чёрное'}`, 'success');
}

function selectRouletteEven(isEven) {
    rouletteState.selected = { type: 'even', value: isEven };
    showNotification(`Выбрано: ${isEven ? 'Чётное' : 'Нечётное'}`, 'success');
}

async function spinRoulette() {
    const bet = parseInt(document.getElementById('rouletteBet').value);
    if (balance < bet) return showNotification('Недостаточно средств!', 'error');
    if (!rouletteState.selected) return showNotification('Выберите ставку!', 'error');

    balance -= bet;
    updateBalance();

    const wheel = document.getElementById('rouletteWheel');
    const result = Math.floor(Math.random() * 37);
    const degrees = 360 * 5 + (result * 9.73) + Math.random() * 9.73;

    wheel.style.transform = `rotate(${degrees}deg)`;

    setTimeout(() => {
        let win = 0;
        const isRed = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(result);

        if (rouletteState.selected.type === 'number' && rouletteState.selected.value === result) {
            win = bet * 36;
        } else if (rouletteState.selected.type === 'color') {
            if ((rouletteState.selected.value === 'red' && isRed) ||
                (rouletteState.selected.value === 'black' && !isRed && result !== 0)) {
                win = bet * 2;
            }
        } else if (rouletteState.selected.type === 'even') {
            if (result !== 0 && (result % 2 === 0) === rouletteState.selected.value) {
                win = bet * 2;
            }
        }

        if (win > 0) {
            balance += win;
            updateBalance();
            showWinModal(win, Math.floor(win / bet));
            document.getElementById('rouletteResult').textContent = `Выпало ${result}! Выигрыш: ${win} RYL`;
        } else {
            document.getElementById('rouletteResult').textContent = `Выпало ${result}. Попробуй ещё!`;
        }
    }, 4000);
}

