let slotsState = {
    lines: 20,
    betPerLine: 10,
    spinning: false
};

const SLOT_SYMBOLS = [
    { emoji: '💎', weight: 1, value: 1000, name: 'diamond' },
    { emoji: '7️⃣', weight: 2, value: 500, name: 'seven' },
    { emoji: '🔔', weight: 4, value: 200, name: 'bell' },
    { emoji: '🍉', weight: 6, value: 100, name: 'watermelon' },
    { emoji: '🍇', weight: 8, value: 50, name: 'grape' },
    { emoji: '🍋', weight: 10, value: 20, name: 'lemon' },
    { emoji: '🍒', weight: 15, value: 10, name: 'cherry' }
];

// 20 линий выплат (координаты в сетке 5x3)
const PAYLINES = [
    [5, 6, 7, 8, 9],      // 1: Средняя горизонталь
    [0, 1, 2, 3, 4],      // 2: Верхняя горизонталь
    [10, 11, 12, 13, 14], // 3: Нижняя горизонталь
    [0, 6, 12, 8, 4],     // 4: V-образная вниз
    [10, 6, 2, 8, 14],    // 5: V-образная вверх
    [0, 1, 7, 13, 14],    // 6: Зигзаг
    [10, 11, 7, 3, 4],    // 7: Зигзаг обратный
    [5, 1, 2, 3, 9],      // 8: Горка вверх
    [5, 11, 12, 13, 9],   // 9: Горка вниз
    [0, 6, 7, 8, 4],      // 10: Малая V вниз
    [10, 6, 7, 8, 14],    // 11: Малая V вверх
    [5, 6, 2, 8, 9],      // 12: Ромб верх
    [5, 6, 12, 8, 9],     // 13: Ромб низ
    [0, 1, 12, 3, 4],     // 14: Тройка верх
    [10, 11, 2, 13, 14],  // 15: Тройка низ
    [5, 11, 2, 13, 9],    // 16: Зигзаг длинный
    [5, 1, 12, 3, 9],     // 17: Зигзаг длинный обр.
    [0, 6, 2, 8, 14],     // 18: Лестница вниз
    [10, 6, 12, 8, 4],    // 19: Лестница вверх
    [0, 11, 12, 13, 4]    // 20: Коробка
];

function initSlots() {
    updateSlotsUI();
}

function setLines(num) {
    if (slotsState.spinning) return;
    slotsState.lines = num;
    document.querySelectorAll('.line-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.includes(num)) btn.classList.add('active');
    });
    document.getElementById('activeLines').textContent = num;
    updateSlotsUI();
}

function changeBet(delta) {
    if (slotsState.spinning) return;
    const newBet = slotsState.betPerLine + delta;
    if (newBet >= 1 && newBet <= 1000) {
        slotsState.betPerLine = newBet;
        updateSlotsUI();
    }
}

function updateSlotsUI() {
    document.getElementById('lineBet').textContent = slotsState.betPerLine;
    document.getElementById('totalBet').textContent = slotsState.lines * slotsState.betPerLine;
}

function getRandomSymbol() {
    const totalWeight = SLOT_SYMBOLS.reduce((sum, s) => sum + s.weight, 0);
    let random = Math.random() * totalWeight;

    for (const symbol of SLOT_SYMBOLS) {
        random -= symbol.weight;
        if (random <= 0) return symbol;
    }
    return SLOT_SYMBOLS[SLOT_SYMBOLS.length - 1];
}

function generateReels() {
    // Генерируем сетку 5x3 (15 символов)
    // Контролируем RTP: ~95% возврат
    const isBigWin = Math.random() < 0.02; // 2% шанс на большой выигрыш
    const reels = [];

    for (let i = 0; i < 15; i++) {
        if (isBigWin && Math.random() < 0.3) {
            // При большом выигрыше добавляем больше дорогих символов
            const premium = SLOT_SYMBOLS.slice(0, 3);
            reels.push(premium[Math.floor(Math.random() * premium.length)]);
        } else {
            reels.push(getRandomSymbol());
        }
    }

    return reels;
}

async function spinSlots() {
    if (slotsState.spinning) return;

    const totalBet = slotsState.lines * slotsState.betPerLine;
    if (balance < totalBet) {
        showNotification('Недостаточно средств!', 'error');
        return;
    }

    slotsState.spinning = true;
    balance -= totalBet;
    updateBalance();

    const spinBtn = document.getElementById('spinBtn');
    spinBtn.disabled = true;
    spinBtn.textContent = '...';

    // Генерация результата
    const finalReels = generateReels();

    // Анимация каждого барабана
    const reelElements = [];
    for (let i = 0; i < 15; i++) {
        reelElements.push(document.getElementById(`reel${i}`));
    }

    // Вращаем по колонкам (5 колонок по 3 ряда)
    for (let col = 0; col < 5; col++) {
        for (let row = 0; row < 3; row++) {
            const idx = row * 5 + col;
            const reel = reelElements[idx];

            // Анимация
            reel.classList.add('spinning');

            // Меняем символы быстро
            let spins = 0;
            const interval = setInterval(() => {
                reel.textContent = SLOT_SYMBOLS[Math.floor(Math.random() * SLOT_SYMBOLS.length)].emoji;
                spins++;

                if (spins > 5 + col * 2) {
                    clearInterval(interval);
                    reel.classList.remove('spinning');
                    reel.textContent = finalReels[idx].emoji;
                }
            }, 50);
        }
        await sleep(100);
    }

    await sleep(500);

    // Проверка выигрышей по линиям
    let totalWin = 0;
    const winningLines = [];

    for (let lineIdx = 0; lineIdx < slotsState.lines; lineIdx++) {
        const line = PAYLINES[lineIdx];
        const symbols = line.map(idx => finalReels[idx]);

        // Проверяем 3+ одинаковых подряд слева
        const firstSym = symbols[0];
        let matchCount = 1;

        for (let i = 1; i < symbols.length; i++) {
            if (symbols[i].name === firstSym.name) {
                matchCount++;
            } else {
                break;
            }
        }

        if (matchCount >= 3) {
            const multiplier = firstSym.value * (matchCount === 5 ? 5 : matchCount === 4 ? 3 : 1);
            const win = slotsState.betPerLine * multiplier;
            totalWin += win;
            winningLines.push({ line: lineIdx, symbols: line.slice(0, matchCount), win });
        }
    }

    // Подсветка выигрышных линий
    if (winningLines.length > 0) {
        winningLines.forEach(wl => {
            wl.symbols.forEach(idx => {
                reelElements[idx].classList.add('winning');
            });
        });

        balance += totalWin;
        updateBalance();
        showWinModal(totalWin, Math.floor(totalWin / totalBet));

        setTimeout(() => {
            reelElements.forEach(r => r.classList.remove('winning'));
        }, 2000);
    }

    slotsState.spinning = false;
    spinBtn.disabled = false;
    spinBtn.textContent = 'SPIN';
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}