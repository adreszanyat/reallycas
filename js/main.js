// Глобальное состояние
let balance = 10000;
let currentGame = null;

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    updateBalance();
});

// Создание фоновых частиц
function createParticles() {
    const container = document.getElementById('particles');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 10 + 's';
        particle.style.animationDuration = (10 + Math.random() * 10) + 's';
        container.appendChild(particle);
    }
}

// Обновление баланса
function updateBalance() {
    const el = document.getElementById('totalBalance');
    el.textContent = balance.toLocaleString();
    el.style.transform = 'scale(1.2)';
    setTimeout(() => el.style.transform = 'scale(1)', 200);
}

// Сброс баланса
function resetBalance() {
    balance = 10000;
    updateBalance();
    showNotification('Баланс восстановлен!', 'success');
}

// Загрузка игры
function loadGame(gameType) {
    currentGame = gameType;
    document.getElementById('gameMenu').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';

    const content = document.getElementById('gameContent');

    switch (gameType) {
        case 'slots':
            content.innerHTML = getSlotsHTML();
            initSlots();
            break;
        case 'roulette':
            content.innerHTML = getRouletteHTML();
            initRoulette();
            break;
        case 'crash':
            content.innerHTML = getCrashHTML();
            initCrash();
            break;
        case 'dice':
            content.innerHTML = getDiceHTML();
            initDice();
            break;
        case 'plinko':
            content.innerHTML = getPlinkoHTML();
            initPlinko();
            break;
    }
}

// Возврат в меню
function showMenu() {
    document.getElementById('gameMenu').style.display = 'grid';
    document.getElementById('gameContainer').style.display = 'none';
    currentGame = null;
}

// Показ выигрыша
function showWinModal(amount, multiplier) {
    const modal = document.getElementById('winModal');
    document.getElementById('winAmount').textContent = `+${amount} RYL`;
    document.getElementById('winMultiplier').textContent = `x${multiplier}`;
    modal.classList.add('active');

    setTimeout(() => {
        modal.classList.remove('active');
    }, 2500);
}

// Уведомление
function showNotification(text, type) {
    const notif = document.createElement('div');
    notif.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        padding: 20px 30px;
        background: ${type === 'success' ? 'var(--neon-green)' : 'var(--neon-pink)'};
        color: #000;
        border-radius: 10px;
        font-family: Orbitron;
        font-weight: 700;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    notif.textContent = text;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
}

// HTML шаблоны игр
function getSlotsHTML() {
    return `
        <div class="slots-game">
            <div class="slots-header">
                <h2 class="slots-title">NEON SLOTS</h2>
                <div class="lines-info">Активно линий: <span id="activeLines">20</span> | Макс. выигрыш: x1000</div>
            </div>
            
            <div class="slots-grid" id="slotsGrid">
                ${Array(15).fill(0).map((_, i) => `
                    <div class="reel" id="reel${i}">❓</div>
                `).join('')}
            </div>
            
            <div class="slots-controls">
                <div class="lines-selector" id="linesSelector">
                    <button class="line-btn" onclick="setLines(1)">1 линия</button>
                    <button class="line-btn" onclick="setLines(5)">5 линий</button>
                    <button class="line-btn" onclick="setLines(10)">10 линий</button>
                    <button class="line-btn active" onclick="setLines(20)">20 линий</button>
                </div>
                
                <div class="bet-controls">
                    <button class="bet-btn" onclick="changeBet(-10)">-</button>
                    <div class="bet-info">
                        <div class="bet-label">Ставка на линию</div>
                        <div class="bet-value" id="lineBet">10</div>
                    </div>
                    <button class="bet-btn" onclick="changeBet(10)">+</button>
                </div>
                
                <div style="color: var(--neon-blue); font-size: 1.2em; margin: 10px 0;">
                    Общая ставка: <span id="totalBet" style="color: var(--neon-yellow); font-weight: 700;">200</span> RYL
                </div>
                
                <button class="spin-btn" id="spinBtn" onclick="spinSlots()">SPIN</button>
            </div>
            
            <div class="paytable">
                <h3>ТАБЛИЦА ВЫПЛАТ</h3>
                <div class="paytable-grid">
                    <div class="paytable-item"><span class="symbol-preview">💎</span> <span class="multiplier">x1000</span></div>
                    <div class="paytable-item"><span class="symbol-preview">7️⃣</span> <span class="multiplier">x500</span></div>
                    <div class="paytable-item"><span class="symbol-preview">🔔</span> <span class="multiplier">x200</span></div>
                    <div class="paytable-item"><span class="symbol-preview">🍉</span> <span class="multiplier">x100</span></div>
                    <div class="paytable-item"><span class="symbol-preview">🍇</span> <span class="multiplier">x50</span></div>
                    <div class="paytable-item"><span class="symbol-preview">🍋</span> <span class="multiplier">x20</span></div>
                </div>
            </div>
        </div>
    `;
}

function getRouletteHTML() {
    return `
        <div class="roulette-game">
            <h2 class="slots-title">NEON ROULETTE</h2>
            <div style="margin-bottom: 20px; color: var(--neon-blue);">
                Выбери число или цвет и крути!
            </div>
            
            <div class="roulette-wheel" id="rouletteWheel">
                <div class="roulette-pointer"></div>
            </div>
            
            <div style="margin: 20px 0; font-size: 1.5em; color: var(--neon-yellow);">
                Ставка: <input type="number" id="rouletteBet" value="100" min="10" max="10000" 
                style="background: rgba(0,0,0,0.5); border: 2px solid var(--neon-blue); color: #fff; padding: 10px; border-radius: 10px; width: 150px; text-align: center; font-family: Orbitron;">
            </div>
            
            <div class="roulette-table" id="rouletteTable">
                <div class="bet-cell green" data-num="0" onclick="selectRoulette(this, 0)">0</div>
                ${Array.from({ length: 36 }, (_, i) => {
        const num = i + 1;
        const color = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36].includes(num) ? 'red' : 'black';
        return `<div class="bet-cell ${color}" data-num="${num}" onclick="selectRoulette(this, ${num})">${num}</div>`;
    }).join('')}
            </div>
            
            <div style="display: flex; gap: 20px; justify-content: center; margin-top: 20px;">
                <button class="line-btn" onclick="selectRouletteColor('red')">Красное (x2)</button>
                <button class="line-btn" onclick="selectRouletteColor('black')">Чёрное (x2)</button>
                <button class="line-btn" onclick="selectRouletteEven(true)">Чётное (x2)</button>
                <button class="line-btn" onclick="selectRouletteEven(false)">Нечётное (x2)</button>
            </div>
            
            <button class="spin-btn" style="margin-top: 30px; width: 300px; height: 80px; border-radius: 20px;" onclick="spinRoulette()" id="rouletteSpinBtn">КРУТИТЬ</button>
            
            <div id="rouletteResult" style="margin-top: 20px; font-size: 2em; color: var(--neon-green); min-height: 50px;"></div>
        </div>
    `;
}

function getCrashHTML() {
    return `
        <div class="crash-game">
            <h2 class="slots-title">CRASH</h2>
            <div style="text-align: center; margin-bottom: 20px; color: var(--neon-blue);">
                Успей забрать до взрыва! Макс. множитель: x100
            </div>
            
            <div class="crash-graph" id="crashGraph">
                <canvas id="crashCanvas" width="800" height="400"></canvas>
                <div class="crash-multiplier" id="crashMultiplier">1.00x</div>
            </div>
            
            <div class="crash-controls">
                <div style="text-align: center;">
                    <div style="color: #888; margin-bottom: 10px;">Ставка</div>
                    <input type="number" id="crashBet" value="100" min="10" style="background: rgba(0,0,0,0.5); border: 2px solid var(--neon-blue); color: #fff; padding: 15px; border-radius: 10px; width: 200px; text-align: center; font-family: Orbitron; font-size: 1.2em;">
                </div>
                
                <div style="text-align: center;">
                    <div style="color: #888; margin-bottom: 10px;">Авто-вывод при</div>
                    <input type="number" id="crashAuto" value="2.0" min="1.1" step="0.1" style="background: rgba(0,0,0,0.5); border: 2px solid var(--neon-purple); color: #fff; padding: 15px; border-radius: 10px; width: 200px; text-align: center; font-family: Orbitron; font-size: 1.2em;">
                </div>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <button class="crash-btn start" id="crashStartBtn" onclick="startCrash()">START</button>
                <button class="crash-btn cashout" id="crashCashoutBtn" onclick="cashoutCrash()" style="display: none;">CASHOUT <span id="cashoutValue">1.00x</span></button>
            </div>
            
            <div id="crashHistory" style="margin-top: 30px; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;"></div>
        </div>
    `;
}

function getDiceHTML() {
    return `
        <div class="dice-game">
            <h2 class="slots-title">DICE</h2>
            <div style="color: var(--neon-blue); margin-bottom: 20px;">
                Выбери порог и бросай кости! Выше числа = выигрыш
            </div>
            
            <div class="dice-slider-container" style="max-width: 600px; margin: 0 auto;">
                <input type="range" min="2" max="98" value="50" class="dice-slider" id="diceSlider" oninput="updateDiceOdds(this.value)">
                <div class="dice-range">
                    <span>2</span>
                    <span id="diceThreshold" style="color: var(--neon-yellow); font-size: 1.5em;">50</span>
                    <span>98</span>
                </div>
            </div>
            
            <div style="display: flex; justify-content: space-around; margin: 30px 0; font-family: Orbitron;">
                <div style="text-align: center;">
                    <div style="color: #888; font-size: 0.9em;">Шанс победы</div>
                    <div style="color: var(--neon-green); font-size: 2em;" id="diceChance">50%</div>
                </div>
                <div style="text-align: center;">
                    <div style="color: #888; font-size: 0.9em;">Множитель</div>
                    <div style="color: var(--neon-pink); font-size: 2em;" id="diceMultiplier">1.98x</div>
                </div>
            </div>
            
            <div class="dice-result" id="diceResult">🎲</div>
            
            <div style="margin: 30px 0;">
                <div style="color: #888; margin-bottom: 10px;">Ставка</div>
                <input type="number" id="diceBet" value="100" min="10" style="background: rgba(0,0,0,0.5); border: 2px solid var(--neon-blue); color: #fff; padding: 15px; border-radius: 10px; width: 200px; text-align: center; font-family: Orbitron; font-size: 1.2em;">
            </div>
            
            <button class="spin-btn" onclick="rollDice()" id="diceBtn" style="width: 250px; height: 80px; border-radius: 20px;">БРОСИТЬ</button>
        </div>
    `;
}

function getPlinkoHTML() {
    return `
        <div class="plinko-game">
            <h2 class="slots-title">PLINKO</h2>
            <div style="color: var(--neon-blue); margin-bottom: 20px;">
                Брось шарик и жди, куда он упадёт!
            </div>
            
            <div class="plinko-board" id="plinkoBoard">
                <canvas id="plinkoCanvas" width="600" height="500"></canvas>
            </div>
            
            <div style="margin: 30px 0;">
                <div style="color: #888; margin-bottom: 10px;">Ставка</div>
                <input type="number" id="plinkoBet" value="100" min="10" style="background: rgba(0,0,0,0.5); border: 2px solid var(--neon-blue); color: #fff; padding: 15px; border-radius: 10px; width: 200px; text-align: center; font-family: Orbitron; font-size: 1.2em;">
            </div>
            
            <button class="spin-btn" onclick="dropPlinko()" id="plinkoBtn" style="width: 250px; height: 80px; border-radius: 20px;">БРОСИТЬ ШАРИК</button>
            
            <div style="margin-top: 30px; display: flex; justify-content: center; gap: 20px; flex-wrap: wrap;">
                <div style="background: rgba(255,0,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid red;">x0.2</div>
                <div style="background: rgba(255,100,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid orange;">x0.5</div>
                <div style="background: rgba(255,255,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid yellow;">x1</div>
                <div style="background: rgba(0,255,0,0.2); padding: 15px; border-radius: 10px; border: 1px solid lime;">x5</div>
                <div style="background: rgba(0,255,255,0.2); padding: 15px; border-radius: 10px; border: 1px solid cyan;">x10</div>
                <div style="background: rgba(255,0,255,0.2); padding: 15px; border-radius: 10px; border: 1px solid magenta;">x50</div>
            </div>
        </div>
    `;
}