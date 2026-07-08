const ICON_HP = `<img src="img/hp icon.png" style="width: 1.2em; height: 0.9em; vertical-align: middle;">`;
const ICON_COIN = `<img src="img/coin icon.png" style="width: 1em; height: 1em; vertical-align: middle;">`;
const ICON_MANA = `<img src="img/mana icon.png" style="width: 2.5em; height: 2.5em; vertical-align: middle;">`;
const ICON_DECK = `<img src="img/card back.png" style="width: 2.5em; height: 2.7em; vertical-align: middle;">`;
const ASSETS = {
    'start': 'img/tile2.png',
    'coins': 'img/coin icon.png',
    'health': 'img/hp icon.png',
    'mana': 'img/mana icon.png',
    'enemy': 'img/enemy icon.png',
    'shop': 'img/shop icon.png',
    'legendary': 'img/legendary icon.png',
    'sacrifice': 'img/sacrifice icon.png',
    'cafee': 'img/cards/cafee.png',
    'caire': 'img/cards/caire.png',
    'catano': 'img/cards/catano.png',
    'catfire': 'img/cards/catfire.png',
    'catlet': 'img/cards/catlet.png',
    'catnami': 'img/cards/catnami.png',
    'catus': 'img/cards/catus.png',
    'clout': 'img/cards/clout.png',
    'clower': 'img/cards/clower.png',
    'ice cube': 'img/cards/ice cube.png',
    'leaf cat': 'img/cards/leaf cat.png',
    'boss_leaf': 'img/room icons/leaf boss.png',
    'boss_water': 'img/room icons/water boss.png',
    'boss_fire': 'img/room icons/fire boss.png',
    'red_line': 'img/room icons/line.png',
    'tree cat': 'img/cards/tree cat.png',
    'lighter_cat': 'img/cards/lighter cat.png',
    'rocat': 'img/cards/rocat.png',
    'welder_cat': 'img/cards/welder cat.png',
    'cat_of_water': 'img/cards/cat of water.png',
    'catream': 'img/cards/catream.png',
    'milk_cat': 'img/cards/milk cat.png',
    'capple': 'img/cards/capple.png',
    'plankat': 'img/cards/plankat.png',
    'shield_cat': 'img/cards/shield cat.png'
};

function getRoomImage(type) {
    let src = ASSETS[type] || 'img/tile2.png';
    return `<img src="${src}" style="width: 40px; height: 40px; object-fit: contain; pointer-events: none; position: relative; z-index: 2;" alt="${type}">`;
}

function getCardImage(cardId) {
    let src = ASSETS[cardId] || 'img/tile2.png';
    return `<img src="${src}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: -1; pointer-events: none;" alt="${cardId}">`;
}

function updateStats() {
    let hpEl = document.getElementById('player-hp');
    if(hpEl) hpEl.innerText = player.hp;
    let coinsEl = document.getElementById('player-coins');
    if(coinsEl) coinsEl.innerText = player.coins;
    let deckEl = document.getElementById('deck-count');
    if(deckEl) deckEl.innerText = player.deck.length;

    let toysEl = document.getElementById('player-toys');
    if(toysEl && player.toys) {
        let toysHtml = '';
        for(let i = 0; i < player.toys.length; i++) {
            let toy = TOY_DATABASE[player.toys[i]];
            if(toy) {
                toysHtml += `<div class="toy-icon" data-tooltip="${toy.name}: ${toy.description}"><img src="${toy.icon}" style="width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(2px 2px 4px rgba(0,0,0,0.8));"></div>`;
            }
        }
        toysEl.innerHTML = toysHtml;
    }
}

function setStatsVisible(visible) {
    let statsEl = document.querySelector('.stats');
    if (statsEl) statsEl.style.display = visible ? 'flex' : 'none';
}

function toggleDeckView() {
    let modal = document.getElementById('deck-modal');
    if (!modal) return;

    if (modal.style.display === 'flex') {
        modal.style.display = 'none';
    } else {
        switchModalTab('deck');
        renderDeckGrid();
        renderToysGrid();
        modal.style.display = 'flex';
    }
}

function switchModalTab(tab) {
    let deckGrid = document.getElementById('deck-grid');
    let toysGrid = document.getElementById('toys-grid');
    let tabDeck = document.getElementById('tab-deck');
    let tabToys = document.getElementById('tab-toys');

    if (tab === 'deck') {
        if(deckGrid) deckGrid.style.display = 'grid';
        if(toysGrid) toysGrid.style.display = 'none';
        if(tabDeck) tabDeck.classList.add('active');
        if(tabToys) tabToys.classList.remove('active');
    } else {
        if(deckGrid) deckGrid.style.display = 'none';
        if(toysGrid) toysGrid.style.display = 'grid';
        if(tabToys) tabToys.classList.add('active');
        if(tabDeck) tabDeck.classList.remove('active');
    }
}

function renderToysGrid() {
    let grid = document.getElementById('toys-grid');
    if (!grid) return;
    let html = '';

    for (const toyId in TOY_DATABASE) {
        const toy = TOY_DATABASE[toyId];
        const isUnlocked = metaStats.unlockedToys.includes(toyId);

        if (isUnlocked) {
            html += `<div class="toy-card unlocked interactive-element" data-tooltip="${toy.name}: ${toy.description}">
                        <img src="${toy.icon}" class="toy-icon-large" style="width: 65px; height: 65px; object-fit: contain;">
                        <div class="toy-name">${toy.name}</div>
                     </div>`;
        } else {
            let progressText = toy.unlockProgress ? toy.unlockProgress(metaStats) : 'Locked.';
            html += `<div class="toy-card locked interactive-element" data-tooltip="LOCKED: ${progressText}">
                        <img src="${toy.icon}" class="toy-icon-large" style="width: 65px; height: 65px; object-fit: contain;">
                        <div class="toy-name">???</div>
                     </div>`;
        }
    }
    grid.innerHTML = html;
}

function renderDeckGrid() {
    let grid = document.getElementById('deck-grid');
    if (!grid) return;
    let html = '';

    let displayDeck = [...player.deck].sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));

    for (let i = 0; i < displayDeck.length; i++) {
        let card = displayDeck[i];
        html += `<div class="hand-card deck-grid-card">
                    ${getCardImage(card.id)}
                    <div style="position: absolute; top: 23px; right: 4px; z-index: 20; color: #4bcffa; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.cost}</div>
                    <div style="position: absolute; bottom: 3px; left: 5px; z-index: 20; color: black; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px white;">${card.damage}</div>
                    <div style="position: absolute; bottom: 5px; right: 9px; z-index: 20; color: #ff4757; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.hp}</div>
                 </div>`;
    }
    grid.innerHTML = html;
}

function renderMap() {
    lastRenderedMenu = 'map';
    setStatsVisible(true);
    document.getElementById('deck-count-display').style.display = 'none';
    document.getElementById('view-deck-btn').style.display = 'block';
    document.getElementById('main-menu-btn').style.display = 'block';
    let view = document.getElementById('view-area');

    let viewRadius = 3;
    let minX = currentRoom.x - viewRadius;
    let maxX = currentRoom.x + viewRadius;
    let minY = currentRoom.y - viewRadius;
    let maxY = currentRoom.y + viewRadius;

    let columns = (viewRadius * 2) + 1;
    let html = `<div style="display: grid; grid-template-columns: repeat(${columns}, 60px); gap: 5px; justify-content: center; margin-top: 20px;">`;

    let tileBg = `<img src="img/tile2.png" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: cover; z-index: 1; border-radius: 5px;">`;

    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            let room = mapGrid[`${x},${y}`];
            let lineOverlay = '';
            if (y === -7 || y === -14 || y === -21) {
                lineOverlay = `<img src="${ASSETS['red_line'] || ''}" style="position: absolute; bottom: -10px; left: 0; width: 100%; height: 20px; z-index: 5; pointer-events: none;" alt="Boss Line">`;
            }

            if (room) {
                let imgTag = getRoomImage(room.type);
                if (room === currentRoom) {
                    html += `<div style="width: 60px; height: 60px; position: relative; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-sizing: border-box; font-size: 1.5em; z-index: 10; box-shadow: 0 0 15px #e94560;">${tileBg}${lineOverlay}<span style="position: relative; z-index: 3;">📍</span></div>`;
                } else if (!room.enterable) {
                    html += `<div style="width: 60px; height: 60px; position: relative; display: flex; align-items: center; justify-content: center; opacity: 0.4;">${tileBg}${lineOverlay}${imgTag}</div>`;
                } else if (isAdjacent(currentRoom, x, y)) {
                    html += `<button class="btn interactive-element" style="width: 60px; height: 60px; padding: 0; margin: 0; position: relative; display: flex; align-items: center; justify-content: center; animation: pulse 1.5s infinite; background: none;" onclick="handleMove(${x}, ${y})">${tileBg}${lineOverlay}${imgTag}</button>`;
                } else {
                    html += `<div style="width: 60px; height: 60px; position: relative; display: flex; align-items: center; justify-content: center; opacity: 0.8;">${tileBg}${lineOverlay}${imgTag}</div>`;
                }
            } else {
                html += `<div style="width: 60px; height: 60px; position: relative;">${lineOverlay}</div>`;
            }
        }
    }
    html += `</div>`;
    view.innerHTML = html;
    updateStats();
}

function renderBattle() {
    lastRenderedMenu = 'battle';
    setStatsVisible(true);
    document.getElementById('deck-count-display').style.display = 'block';
    document.getElementById('main-menu-btn').style.display = 'block';
    let view = document.getElementById('view-area');

    let html = `<div style="display: flex; flex-direction: column; align-items: center; margin-bottom: 30px;">
                    <div style="display: flex; align-items: center; gap: 40px; font-weight: bold;">
                        <h2 style="margin: 0;">${ICON_HP} <span id="enemy-hp" style="color: #ff4757; transition: all 0.2s;">${enemyHp}</span> ${isLegendary ? '(LEGENDARY)' : ''}</h2>
                        <h2 style="margin: 0; color: black;">${ICON_MANA} ${enemyMana}</h2>
                    </div>
                </div>`;

    html += `<div style="position: absolute; right: 30px; top: 22%; width: 120px; display: flex; flex-direction: column; align-items: center; gap: 15px; z-index: 50;">
                 <div style="display: flex; align-items: center; gap: 5px; color: black; font-weight: bold; text-shadow: 1px 1px 3px black; font-size: 1.2em; margin-bottom: -5px;">
                     <img src="img/paw.png" style="width: 1.5em; height: 1.5em; object-fit: contain;">
                     <span>${enemyHand.length}</span>
                 </div>
                 <div style="display: flex; flex-direction: column; align-items: center;">
                     <img src="img/card back.png" style="width: 5em; height: 5em; object-fit: contain;">
                     <span style="font-size: 1.1em; color: black; font-weight: bold; margin-top: -5px; text-shadow: 1px 1px 3px black;">${enemyDeck.length}</span>
                 </div>
                 <button id="end-turn-btn" class="interactive-element" style="width: 120px; height: 60px; background: url('img/next.png') center/contain no-repeat; background-color: transparent; border: none; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" onclick="handleEndTurn()"></button>
                 <div style="display: flex; flex-direction: column; align-items: center;">
                     <img src="img/card back.png" style="width: 5em; height: 5em; object-fit: contain;">
                     <span style="font-size: 1.2em; color: black; font-weight: bold; margin-top: -5px; text-shadow: 1px 1px 3px black;">${player.battleDeck.length}</span>
                 </div>
             </div>`;

    html += `<div class="board"><div class="row">`;
    for (let i = 0; i < 4; i++) {
        let effDmg = null;
        if (enemyLanes[i]) effDmg = calculateDamage(enemyLanes[i], playerLanes[i], enemyLanes, i);
        html += `<div class="lane-slot">${renderCardHTML(enemyLanes[i], `enemy-card-${i}`, effDmg)}</div>`;
    }
    html += `</div><div class="row">`;
    for (let i = 0; i < 4; i++) {
        let effDmg = null;
        if (playerLanes[i]) effDmg = calculateDamage(playerLanes[i], enemyLanes[i], playerLanes, i);
        html += `<div class="lane-slot" onclick="handlePlaceCard(${i})">${playerLanes[i] ? renderCardHTML(playerLanes[i], `player-card-${i}`, effDmg) : 'Play Here'}</div>`;
    }
    html += `</div></div>`;

    html += `<div class="mana-bar" style="display: flex; justify-content: space-between; align-items: flex-end;">
                <span style="margin-bottom: 5px; color: black; font-size: 1.5em; ">${ICON_MANA} ${player.mana}</span>
             </div><div class="hand player-hand">`;

    for (let i = 0; i < player.hand.length; i++) {
        let isSelected = i === selectedCardIndex ? 'selected' : '';
        html += `<div class="hand-card ${isSelected}" onclick="handleSelectCard(${i})">
                    ${getCardImage(player.hand[i].id)}
                    <div style="position: absolute; top: 23px; right: 4px; z-index: 20; color: #4bcffa; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${player.hand[i].cost}</div>
                    <div style="position: absolute; bottom: 3px; left: 5px; z-index: 20; color: black; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px white;">${player.hand[i].damage}</div>
                    <div style="position: absolute; bottom: 5px; right: 9px; z-index: 20; color: #ff4757; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${player.hand[i].hp}</div>
                 </div>`;
    }

    html += `</div>`;
    view.innerHTML = html;
    updateStats();
}

function renderShop() {
    lastRenderedMenu = 'shop';
    setStatsVisible(true);
    document.getElementById('deck-count-display').style.display = 'block';
    document.getElementById('view-deck-btn').style.display = 'block';
    document.getElementById('main-menu-btn').style.display = 'block';
    let view = document.getElementById('view-area');

    let html = `<h2>Shop</h2><div class="hand" style="margin-top: 40px;">`;

    for (let i = 0; i < shopCards.length; i++) {
        let card = shopCards[i];
        if (card) {
            let canAfford = player.coins >= card.price;
            let opacity = canAfford ? '1' : '0.4';
            let cursor = canAfford ? 'pointer' : 'not-allowed';
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: ${cursor}; opacity: ${opacity}; transition: transform 0.2s;" onmouseover="if(${canAfford}) this.style.transform='translateY(-10px)'" onmouseout="this.style.transform='translateY(0)'" onclick="handleBuyCard(${i})">
                        <div class="hand-card" style="margin: 0;">
                            ${getCardImage(card.id)}
                            <div style="position: absolute; top: 23px; right: 4px; z-index: 20; color: #4bcffa; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.cost}</div>
                            <div style="position: absolute; bottom: 5px; left: 9px; z-index: 20; color: black; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px white;">${card.damage}</div>
                            <div style="position: absolute; bottom: 5px; right: 9px; z-index: 20; color: #ff4757; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.hp}</div>
                        </div>
                        <div style="color: white; font-weight: bold; font-size: 1.4em; text-shadow: 1px 1px 3px black; display: flex; align-items: center; gap: 5px;">
                            ${ICON_COIN} ${card.price}
                        </div>
                    </div>`;
        } else {
            html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px;">
                        <div class="hand-card" style="opacity: 0.2; margin: 0; display:flex; align-items:center; justify-content:center; font-weight:bold;">SOLD</div>
                        <div style="height: 1.4em;"></div>
                    </div>`;
        }
    }
    html += `</div><button class="interactive-element" style="margin-top: 40px; width: 120px; height: 60px; background: url('img/next.png') center/contain no-repeat; background-color: transparent; border: none; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" onclick="handleExitRoom()"></button>`;
    view.innerHTML = html;
    updateStats();
}

function renderSacrifice() {
    lastRenderedMenu = 'sacrifice';
    setStatsVisible(true);
    document.getElementById('view-deck-btn').style.display = 'block';
    document.getElementById('main-menu-btn').style.display = 'block';
    let view = document.getElementById('view-area');
    let html = `<h2>Sacrifice Room</h2><p>Select 1 card to sell for coins.</p><div class="hand" style="margin-top: 20px; flex-wrap: wrap;">`;

    for (let i = 0; i < sacrificeOptions.length; i++) {
        let card = sacrificeOptions[i];
        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 8px; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-10px)'" onmouseout="this.style.transform='translateY(0)'" onclick="handleSacrificeCard(${i})">
                    <div class="hand-card" style="margin: 0;">
                        ${getCardImage(card.id)}
                        <div style="position: absolute; top: 23px; right: 4px; z-index: 20; color: #4bcffa; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.cost}</div>
                        <div style="position: absolute; bottom: 5px; left: 9px; z-index: 20; color: black; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px white;">${card.damage}</div>
                        <div style="position: absolute; bottom: 5px; right: 9px; z-index: 20; color: #ff4757; font-weight: bold; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.hp}</div>
                    </div>
                    <div style="color: white; font-weight: bold; font-size: 1.4em; text-shadow: 1px 1px 3px black; display: flex; align-items: center; gap: 5px;">
                        ${ICON_COIN} ${Math.floor(card.price/2)}
                    </div>
                </div>`;
    }
    html += `</div><button class="interactive-element" style="margin-top: 40px; width: 120px; height: 60px; background: url('img/next.png') center/contain no-repeat; background-color: transparent; border: none; cursor: pointer; transition: transform 0.2s;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" onclick="handleExitRoom()"></button>`;
    view.innerHTML = html;
    updateStats();
}

function renderLegendaryReward() {
    setStatsVisible(true);
    document.getElementById('view-deck-btn').style.display = 'block';
    document.getElementById('main-menu-btn').style.display = 'block';
    let view = document.getElementById('view-area');

    let html = `<h2>Legendary Victory!</h2><p>Choose 1 Toy to keep for the rest of this run.</p>
                <div style="display: flex; flex-wrap: wrap; gap: 20px; margin-top: 40px; justify-content: center;">`;

    for (let i = 0; i < legendaryOptions.length; i++) {
        let toy = legendaryOptions[i];
        html += `<div style="width: 220px; padding: 20px; background: rgba(0,0,0,0.8); border: 2px solid #ff4757; border-radius: 12px; cursor: pointer; display: flex; flex-direction: column; align-items: center; text-align: center; transition: transform 0.2s; box-shadow: 0 5px 15px rgba(0,0,0,0.5);"
                      onmouseover="this.style.transform='translateY(-10px)'"
                      onmouseout="this.style.transform='translateY(0)'"
                      onclick="handleChooseLegendaryReward(${i})">
                    <img src="${toy.icon}" style="width: 80px; height: 80px; object-fit: contain; margin-bottom: 10px; filter: drop-shadow(0 5px 10px rgba(0,0,0,0.6));">
                    <div style="color: #4bcffa; font-weight: bold; font-size: 1.4em; margin-bottom: 10px;">${toy.name}</div>
                    <div style="color: white; font-size: 1.1em; line-height: 1.4;">${toy.description}</div>
                 </div>`;
    }
    html += `</div>`;
    view.innerHTML = html;
    updateStats();
}

function isAdjacent(room, x, y) {
    return (Math.abs(room.x - x) === 1 && room.y === y) || (Math.abs(room.y - y) === 1 && room.x === x);
}

function renderCardHTML(card, idString = '', effectiveDamage = null, scale = 1.0) {
    if (!card) return '';
    let idAttr = idString ? `id="${idString}"` : '';
    let freezeOverlay = card.frozen ? `<div style="position: absolute; top:0; left:0; width:100%; height:100%; background:rgba(0,150,255,0.4); display:flex; align-items:center; justify-content:center; font-size:${2*scale}em; z-index:5;">🧊</div>` : '';

    let animClass = '';
    if (card.justPlaced) {
        animClass = 'anim-place-card';
        card.justPlaced = false;
    }

    let displayDamage = card.damage;
    let attackColor = "black";
    if (effectiveDamage !== null) {
        displayDamage = effectiveDamage;
        if (effectiveDamage > card.damage) attackColor = "#20bf6b";
    }

    let fontSize = 1.4 * scale;
    let costTop = 23 * scale;
    let costRight = 4 * scale;
    let dmgBottom = 5 * scale;
    let dmgLeft = 4 * scale;
    let hpBottom = 5 * scale;
    let hpRight = 9 * scale;

    return `<div ${idAttr} class="card ${animClass}">
                ${getCardImage(card.id)}
                ${freezeOverlay}
                <div style="position: absolute; top: ${costTop}px; right: ${costRight}px; z-index: 20; color: #4bcffa; font-weight: bold; font-size: ${fontSize}em; text-shadow: 1px 1px 2px black;">${card.cost}</div>
                <div style="position: absolute; bottom: ${dmgBottom}px; left: ${dmgLeft}px; z-index: 20; color: ${attackColor}; font-weight: bold; font-size: ${fontSize}em; text-shadow: 1px 1px 2px white;">${displayDamage}</div>
                <div style="position: absolute; bottom: ${hpBottom}px; right: ${hpRight}px; z-index: 20; color: #ff4757; font-weight: bold; font-size: ${fontSize}em; text-shadow: 1px 1px 2px black;">${card.hp}</div>
            </div>`;
}

function showUnlockModal(newUnlocks) {
    let modal = document.getElementById('unlock-modal');
    let content = document.getElementById('unlock-content');
    let title = modal ? modal.querySelector('h2') : null;
    if (!modal || !content) return;

    if (title) title.innerText = "New Toy Unlocked!";

    let html = `<div style="display: flex; gap: 20px; justify-content: center; flex-wrap: wrap;">`;
    newUnlocks.forEach(toy => {
        html += `<div style="display: flex; flex-direction: column; align-items: center; background: rgba(0,0,0,0.5); padding: 15px; border-radius: 10px; border: 1px solid #555;">
                    <img src="${toy.icon}" style="width: 100px; height: 100px; object-fit: contain; filter: drop-shadow(0 5px 10px rgba(0,0,0,0.8));">
                    <span style="color: white; font-weight: bold; margin-top: 15px; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${toy.name}</span>
                 </div>`;
    });
    html += `</div>`;
    content.innerHTML = html;

    let btn = modal.querySelector('button');
    if (btn) btn.onclick = closeUnlockModal;
    modal.style.display = 'flex';
}

function showCardUnlockModal(newUnlocks) {
    let modal = document.getElementById('unlock-modal');
    let content = document.getElementById('unlock-content');
    let title = modal ? modal.querySelector('h2') : null;
    if (!modal || !content) return;

    if (title) title.innerText = "New Card Unlocked!";

    let html = `<div style="display: flex; gap: 20px; justify-content: center; flex-wrap: wrap;">`;
    newUnlocks.forEach(card => {
        html += `<div style="display: flex; flex-direction: column; align-items: center; background: rgba(0,0,0,0.5); padding: 15px; border-radius: 10px; border: 1px solid #4bcffa;">
                    <div class="hand-card" style="width: 100px; height: 135px; border: none; box-shadow: none; margin: 0; pointer-events: none;">
                       ${renderCardHTML(card, '', null, 0.85)}
                    </div>
                    <span style="color: white; font-weight: bold; margin-top: 15px; font-size: 1.2em; text-shadow: 1px 1px 2px black;">${card.name}</span>
                 </div>`;
    });
    html += `</div>`;
    content.innerHTML = html;

    let btn = modal.querySelector('button');
    if (btn) btn.onclick = closeUnlockModal;
    modal.style.display = 'flex';
}

function closeUnlockModal() {
    let modal = document.getElementById('unlock-modal');
    if (modal) modal.style.display = 'none';
}

function showGeneralPopup(titleText, messageHtml, buttons = []) {
    let modal = document.getElementById('unlock-modal');
    let content = document.getElementById('unlock-content');
    let title = modal ? modal.querySelector('h2') : null;
    if (!modal || !content) return;

    if (title) {
        title.innerText = titleText;
        title.style.display = titleText ? 'block' : 'none';
    }
    
    if (messageHtml) {
        content.innerHTML = `<div style="color: white; font-size: 1.2em; text-shadow: 1px 1px 2px black; max-width: 400px; margin-bottom: 10px;">${messageHtml}</div>`;
        content.style.display = 'block';
    } else {
        content.innerHTML = '';
        content.style.display = 'none';
    }

    let btnContainer = content.parentElement;
    let nextBtn = btnContainer.querySelector('button');
    if (nextBtn) nextBtn.style.display = 'none';

    let existingCustom = btnContainer.querySelector('.custom-btn-container');
    if (existingCustom) existingCustom.remove();

    let customHtml = `<div class="custom-btn-container" style="display: flex; flex-direction: column; gap: 10px; margin-top: 20px; align-items: center; width: 100%;">`;
    if (buttons.length === 0) buttons = [{ label: 'OK', callback: null, style: '' }];

    buttons.forEach((btn, idx) => {
        let style = btn.style || "width: 200px;";
        customHtml += `<button class="btn" style="${style}" id="popup-btn-${idx}">${btn.label}</button>`;
    });
    
    customHtml += `</div>`;
    btnContainer.insertAdjacentHTML('beforeend', customHtml);

    buttons.forEach((btn, idx) => {
        let btnEl = document.getElementById(`popup-btn-${idx}`);
        if(btnEl) {
            btnEl.onclick = () => {
                closeGeneralPopup();
                if (btn.callback) btn.callback();
            };
        }
    });

    modal.style.display = 'flex';
}

function closeGeneralPopup() {
    let modal = document.getElementById('unlock-modal');
    if (!modal) return;
    modal.style.display = 'none';
    let nextBtn = modal.querySelector('button');
    if (nextBtn) nextBtn.style.display = 'inline-block';
    let custom = modal.querySelector('.custom-btn-container');
    if (custom) custom.remove();
}

function showHealAnimation(cardId) {
    const cardEl = document.getElementById(cardId);
    if (!cardEl) return;
    for (let i = 0; i < 6; i++) {
        const plus = document.createElement('img');
        plus.src = 'img/effects/plus.png';
        plus.className = 'heal-plus';
        const x = (Math.random() - 0.5) * 100 + 25;
        const y = (Math.random() - 0.5) * 120 + 40;
        plus.style.left = `${x}px`;
        plus.style.top = `${y}px`;
        const duration = 0.6 + Math.random() * 0.4;
        const delay = Math.random() * 0.3;
        plus.style.animation = `healPlusAnim ${duration}s ease-out ${delay}s forwards`;
        cardEl.appendChild(plus);
        setTimeout(() => { plus.remove(); }, (duration + delay) * 1000);
    }
}

function showRainAnimation() {
    const container = document.getElementById('game-container');
    if (!container) return;
    const dropCount = 25;
    const images = ['img/effects/waterdrop1.png','img/effects/waterdrop2.png','img/effects/waterdrop3.png','img/effects/waterdrop4.png'];
    for (let i = 0; i < dropCount; i++) {
        const drop = document.createElement('img');
        drop.src = images[Math.floor(Math.random() * images.length)];
        drop.className = 'rain-drop';
        const x = Math.random() * 800;
        drop.style.left = `${x}px`;
        const duration = 0.5 + Math.random() * 0.7;
        const delay = Math.random() * 0.5;
        drop.style.animation = `rainDropAnim ${duration}s linear ${delay}s forwards`;
        container.appendChild(drop);
        setTimeout(() => { drop.remove(); }, (duration + delay) * 1000);
    }
}

function showFirewallAnimation() {
    const container = document.getElementById('game-container');
    if (!container) return;
    const firewall = document.createElement('img');
    firewall.src = 'img/effects/firewall.png';
    firewall.className = 'firewall-effect';
    const duration = 1.7;
    firewall.style.animation = `firewallAnim ${duration}s ease-in-out forwards`;
    container.appendChild(firewall);
    setTimeout(() => { firewall.remove(); }, duration * 1000);
}

function showBloodEffect(targetId) {
    const targetEl = document.getElementById(targetId);
    if (!targetEl) return;
    const rect = targetEl.getBoundingClientRect();
    const blood = document.createElement('img');
    blood.src = 'img/effects/blood.png';
    blood.className = 'blood-effect anim-blood';
    blood.style.position = 'fixed';
    blood.style.left = (rect.left + rect.width / 2) + 'px';
    blood.style.top = (rect.top + rect.height / 2) + 'px';
    blood.style.width = rect.width + 'px';
    blood.style.height = rect.height + 'px';
    blood.style.zIndex = '10000';
    document.body.appendChild(blood);
    setTimeout(() => { blood.remove(); }, 1000);
}

function showCustomTooltip(text, event) {
    if (!text) return;
    let tooltip = document.getElementById('custom-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.id = 'custom-tooltip';
        tooltip.className = 'custom-tooltip';
        document.body.appendChild(tooltip);
    }
    tooltip.innerText = text;
    tooltip.style.display = 'block';
    tooltip.style.left = (event.clientX + 15) + 'px';
    tooltip.style.top = (event.clientY + 15) + 'px';
}

function hideCustomTooltip() {
    let tooltip = document.getElementById('custom-tooltip');
    if (tooltip) tooltip.style.display = 'none';
}

let lastRenderedMenu = 'main';

function renderSaveSlotSelection() {
    lastRenderedMenu = 'save';
    setStatsVisible(false);
    let view = document.getElementById('view-area');
    document.getElementById('deck-count-display').style.display = 'none';
    document.getElementById('view-deck-btn').style.display = 'none';
    document.getElementById('main-menu-btn').style.display = 'none';

    let html = `<h1 style="color: black;">Select Save Slot</h1>
                <div style="display: flex; gap: 20px; justify-content: center; margin-top: 50px;">`;

    for (let i = 1; i <= 3; i++) {
        let info = getSlotInfo(i);
        let exists = info !== null;
        html += `<div style="padding: 43px 36px; background: url('img/ui/save.png') center/contain no-repeat; background-color: transparent; width: 360px; display: flex; flex-direction: column; align-items: center; border: none;">
                    <div style="font-weight: bold; margin-bottom: 70px; font-size: 1.4em; color: black;">${i}</div>
                    <button class="btn btn-icon-text" style="width: 135px; font-size: 0.9em; padding: 5px 10px; min-width: 100px; min-height: 35px; margin-top: 5px;" onclick="handleSelectSlot(${i})">
                        <img src="img/ui/play.png" style="width: 1em; height: 1em;">
                        <span>${exists ? 'PLAY' : 'NEW GAME'}</span>
                    </button>
                    ${exists ? `<button class="btn" style="width: 135px; font-size: 0.8em; padding: 5px 10px; min-width: 100px; min-height: 35px; margin-top: 5px; opacity: 1;" onclick="handleDeleteSlot(${i})">DELETE</button>` : ''}
                 </div>`;
    }
    html += `</div><button class="btn" style="margin-top: 50px; width: 250px; font-size: 1.2em;" onclick="handleExitGame()">EXIT GAME</button>`;
    view.innerHTML = html;
}

function renderMainMenu() {
   lastRenderedMenu = 'main';
   setStatsVisible(false);
   let view = document.getElementById('view-area');
   document.getElementById('deck-count-display').style.display = 'none';
   document.getElementById('view-deck-btn').style.display = 'none';

   let html = `<h1></h1>
               <div style="margin-top: 50px; display: flex; flex-direction: column; align-items: center; gap: 20px;">
                   <button class="btn btn-icon-text" style="width: 250px; font-size: 1.5em;" onclick="renderDeckSelection()">
                       <img src="img/ui/play.png">
                       <span>START RUN</span>
                   </button>
                   <button class="btn btn-icon-text" style="width: 250px; font-size: 1.5em;" onclick="renderCardStore()">
                       <img src="img/shop icon.png">
                       <span>Card shop</span>
                   </button>
                   <button class="btn btn-icon-text" style="width: 250px; font-size: 1.5em; position: relative; background: none; border: none; height: 60px;" 
                           onclick="renderSettingsMenu()"
                           onmouseenter="let img=this.querySelector('.btn-bg'); if(img) img.src='img/ui/button2.png'"
                           onmouseleave="let img=this.querySelector('.btn-bg'); if(img) img.src='img/ui/button.png'">
                       <img src="img/ui/button.png" class="btn-bg" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none;">
                       <span style="position: relative; z-index: 1;">SETTINGS</span>
                   </button>
                   <button class="btn btn-icon-text" style="width: 250px; font-size: 1.2em; opacity: 0.9;" onclick="renderSaveSlotSelection()">
                       <img src="img/ui/switch.png">
                       <span>SWITCH SAVE</span>
                   </button>
               </div>`;
   view.innerHTML = html;
}

function renderSettingsMenu() {
   setStatsVisible(false);
   let view = document.getElementById('view-area');

   let musicVol = Math.floor(SoundManager.getMusicVolume() * 100);
   let sfxVol = Math.floor(SoundManager.getSfxVolume() * 100);

   let html = `<div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; width: 100%; gap: 40px; margin-top: 30px;">
                   <h1 style="color: black; margin: 0;">Settings</h1>
                   
                   <div style="width: 300px; text-align: center;">
                       <div style="color: black; margin-bottom: 15px; font-weight: bold; font-size: 1.2em;">Music Volume: <span id="music-vol-val">${musicVol}%</span></div>
                       <input type="range" min="0" max="100" value="${musicVol}" style="width: 100%; cursor: pointer;" 
                              oninput="handleMusicVolumeChange(this.value)">
                   </div>

                   <div style="width: 300px; text-align: center;">
                       <div style="color: black; margin-bottom: 15px; font-weight: bold; font-size: 1.2em;">SFX Volume: <span id="sfx-vol-val">${sfxVol}%</span></div>
                       <input type="range" min="0" max="100" value="${sfxVol}" style="width: 100%; cursor: pointer;" 
                              oninput="handleSfxVolumeChange(this.value)">
                   </div>

                   <button class="btn" style="width: 200px; height: 60px; position: relative; background: none; border: none; color: white; font-weight: bold; font-size: 1.2em; cursor: pointer;" 
                           onclick="returnToPreviousMenu()"
                           onmouseenter="let img=this.querySelector('.btn-bg'); if(img) img.src='img/ui/button2.png'"
                           onmouseleave="let img=this.querySelector('.btn-bg'); if(img) img.src='img/ui/button.png'">
                       <img src="img/ui/button.png" class="btn-bg" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; z-index: -1;">
                       <span style="position: relative; z-index: 1;">BACK</span>
                   </button>
               </div>`;
   view.innerHTML = html;
}

function handleMusicVolumeChange(val) {
   let vol = val / 100;
   SoundManager.setMusicVolume(vol);
   let el = document.getElementById('music-vol-val');
   if (el) el.innerText = val + '%';
}

function handleSfxVolumeChange(val) {
   let vol = val / 100;
   SoundManager.setSfxVolume(vol);
   let el = document.getElementById('sfx-vol-val');
   if (el) el.innerText = val + '%';
}

function returnToPreviousMenu() {
   if (lastRenderedMenu === 'main') renderMainMenu();
   else if (lastRenderedMenu === 'save') renderSaveSlotSelection();
   else if (lastRenderedMenu === 'deck') renderDeckSelection();
   else if (lastRenderedMenu === 'store') renderCardStore();
   else if (lastRenderedMenu === 'map') renderMap();
   else if (lastRenderedMenu === 'battle') renderBattle();
   else if (lastRenderedMenu === 'shop') renderShop();
   else if (lastRenderedMenu === 'sacrifice') renderSacrifice();
   else renderMainMenu();
}

function renderDeckSelection() {
    lastRenderedMenu = 'deck';
    setStatsVisible(false);
    let view = document.getElementById('view-area');
    let html = `<h2>Select a Deck</h2>
                <div style="display: flex; flex-wrap: wrap; gap: 20px; justify-content: center; margin-top: 30px;">`;

    metaStats.savedDecks.forEach((deck, index) => {
        html += `<div style="padding: 20px; background: rgba(0,0,0,0.5); border: 2px solid #4bcffa; border-radius: 10px; width: 150px;">
                    <div style="font-weight: bold; margin-bottom: 10px;">${deck.name}</div>
                    <div style="font-size: 0.8em; margin-bottom: 15px;">${deck.cards.length} Cards</div>
                    <button class="btn btn-icon-text" style="padding: 5px 10px; width: 100%;" onclick="handleStartRun(${index})">
                        <img src="img/ui/play.png">
                        <span>SELECT</span>
                    </button>
                    <button class="btn btn-icon-text" style="padding: 5px 10px; width: 100%; margin-top: 5px; opacity: 0.9;" onclick="handleEditDeck(${index})">
                        <img src="img/ui/switch.png">
                        <span>EDIT</span>
                    </button>
                    <button class="btn" style="padding: 5px 10px; width: 100%; margin-top: 5px;" onclick="handleDeleteDeck('${deck.name}')">DELETE</button>
                 </div>`;
    });
    html += `<div style="padding: 20px; background: rgba(0,0,0,0.3); border: 2px dashed #555; border-radius: 10px; width: 150px; display: flex; align-items: center; justify-content: center;">
                <button class="btn" onclick="handleNewDeck()">+ NEW DECK</button>
             </div></div><button class="btn" style="margin-top: 40px;" onclick="renderMainMenu()">BACK</button>`;
    view.innerHTML = html;
}

let currentBuildingDeck = [];
function renderDeckBuilder() {
    lastRenderedMenu = 'builder';
    setStatsVisible(false);
    let view = document.getElementById('view-area');
    document.getElementById('view-deck-btn').style.display = 'none';
    document.getElementById('main-menu-btn').style.display = 'none';

    const startIdx = builderPage * CARDS_PER_PAGE;
    const pagedCards = CARD_CATALOG.slice(startIdx, startIdx + CARDS_PER_PAGE);
    const totalPages = Math.ceil(CARD_CATALOG.length / CARDS_PER_PAGE);

    let html = `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; position: relative;">
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 800px; margin-bottom: 10px;">
                    <h2 style="margin: 0; color: white; text-shadow: 2px 2px 4px black; flex: 1;">DECK BUILDER (${currentBuildingDeck.length}/15)</h2>
                    <div style="display: flex; gap: 10px;">
                        <button class="btn" style="width: 120px; padding: 8px;" onclick="handleSaveDeck()">FINISH</button>
                        <button class="btn" style="width: 120px; padding: 8px;" onclick="renderDeckSelection()">CANCEL</button>
                    </div>
                </div>
                <div style="display: flex; width: 100%; gap: 15px; justify-content: center; align-items: flex-start; height: 460px; position: relative;">
                    <div style="width: 520px; background: rgba(0,0,0,0.4); padding: 20px; border-radius: 15px; border: 3px solid #4bcffa; position: relative; height: 420px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                            <img src="img/next.png" class="interactive-element" style="width: 90px; height: 90px; object-fit: contain; cursor: pointer; transform: scaleX(-1); transition: transform 0.2s;" 
                                 onclick="changeBuilderPage(-1)">
                            <span style="font-weight: bold; color: #4bcffa; font-family: monospace; font-size: 1.8em; text-shadow: 1px 1px 2px black;">Page ${builderPage + 1} / ${totalPages}</span>
                            <img src="img/next.png" class="interactive-element" style="width: 90px; height: 90px; object-fit: contain; cursor: pointer; transition: transform 0.2s;" 
                                 onclick="changeBuilderPage(1)">
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; justify-items: center; padding-top: 10px;">`;

    pagedCards.forEach(card => {
        let isUnlocked = metaStats.unlockedCards.includes(card.id);
        let owned = metaStats.ownedCards[card.id] || 0;
        let used = currentBuildingDeck.filter(id => id === card.id).length;
        let remaining = owned - used;
        let opacity = (isUnlocked && remaining > 0) ? 1 : 0.3;
        let filter = isUnlocked ? 'none' : 'grayscale(100%) brightness(0.7)';
        let cursor = (isUnlocked && remaining > 0) ? 'pointer' : 'not-allowed';
        let clickHandler = (isUnlocked && remaining > 0) ? `handleAddToDeck('${card.id}')` : '';
        html += `<div class="hand-card" style="opacity: ${opacity}; filter: ${filter}; cursor: ${cursor}; width: 85px; height: 115px; border: none; box-shadow: none; position: relative; overflow: visible; margin: 0;" 
                      onclick="${clickHandler}">
                    <div style="position: absolute; top: -12px; right: -5px; background: rgba(0,0,0,0.9); color: white; padding: 2px 5px; font-size: 12px; font-weight: bold; border-radius: 3px; z-index: 100; font-family: monospace;">${isUnlocked ? remaining+'X' : '???'}</div>
                    ${renderCardHTML(card, '', null, 0.85)}
                 </div>`;
    });
    html += `</div></div><div id="deck-builder-preview" style="position: absolute; right: 215px; top: 50px; z-index: 500; pointer-events: none; display: none;">
                        <div id="preview-slot" style="width: 90px; height: 120px; transform: scale(1.8); transform-origin: top center;"></div>
                    </div>
                    <div style="width: 200px; height: 420px; overflow-y: auto; overflow-x: hidden; background: rgba(0,0,0,0.6); padding: 10px; border-radius: 5px; border: 2px solid #4bcffa; z-index: 10;">
                        <input type="text" id="deck-name-input" value="My Deck" style="width: 100%; background: #111; color: #4bcffa; border: 1px solid #4bcffa; padding: 5px; border-radius: 3px; font-family: monospace; font-weight: bold; margin-bottom: 10px; text-align: center; box-sizing: border-box;">
                        <div style="display: flex; flex-direction: column; gap: 5px; width: 100%;">`;
    currentBuildingDeck.forEach((cardId, idx) => {
        let card = CARD_CATALOG.find(c => c.id === cardId);
        html += `<div style="display: flex; justify-content: space-between; align-items: center; font-size: 0.9em; background: rgba(255,255,255,0.1); padding: 6px 10px; border-radius: 4px; cursor: pointer; color: white; border: 1px solid transparent;"
                      onmouseenter="updateDeckPreview('${card.id}')" onmouseleave="clearDeckPreview()">
                    <span>${card.name}</span>
                    <button style="background: none; border: none; cursor: pointer; padding: 0; width: 20px; height: 20px;" onclick="handleRemoveFromDeck(${idx})">
                        <img src="img/ui/x.png" style="width: 100%; height: 100%; object-fit: contain;">
                    </button>
                 </div>`;
    });
    html += `</div></div></div></div>`;
    view.innerHTML = html;
}

function updateDeckPreview(cardId) {
    let preview = document.getElementById('deck-builder-preview');
    let slot = document.getElementById('preview-slot');
    let cardTemplate = CARD_CATALOG.find(c => c.id === cardId);
    if (preview && slot && cardTemplate) {
        slot.innerHTML = renderCardHTML(cardTemplate);
        preview.style.display = "block";
    }
}

function clearDeckPreview() {
    let preview = document.getElementById('deck-builder-preview');
    if (preview) preview.style.display = "none";
}

function renderCardStore() {
    lastRenderedMenu = 'store';
    setStatsVisible(false);
    let view = document.getElementById('view-area');
    document.getElementById('view-deck-btn').style.display = 'none';
    document.getElementById('main-menu-btn').style.display = 'none';

    const startIdx = storePage * STORE_CARDS_PER_PAGE;
    const pagedCards = CARD_CATALOG.slice(startIdx, startIdx + STORE_CARDS_PER_PAGE);
    const totalPages = Math.ceil(CARD_CATALOG.length / STORE_CARDS_PER_PAGE);

    let html = `<div style="display: flex; flex-direction: column; align-items: center; width: 100%; position: relative;">
                <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 800px; margin-bottom: 10px;">
                    <h2 style="margin: 0; color: white; text-shadow: 2px 2px 4px black; flex: 1;">CARD STORE (Points: ${metaStats.totalPoints})</h2>
                    <button class="btn" style="width: 120px; padding: 8px;" onclick="exitCardStore()">BACK</button>
                </div>
                <div style="display: flex; width: 100%; gap: 15px; justify-content: center; align-items: flex-start; height: 480px; position: relative;">
                    <div style="width: 520px; background: rgba(0,0,0,0.4); padding: 10px 20px 20px 20px; border-radius: 15px; border: 3px solid #4bcffa; position: relative; height: 440px;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                            <img src="img/next.png" class="interactive-element" style="width: 70px; height: 70px; object-fit: contain; cursor: pointer; transform: scaleX(-1); transition: transform 0.2s;" 
                                 onclick="changeStorePage(-1)">
                            <span style="font-weight: bold; color: #4bcffa; font-family: monospace; font-size: 1.8em; text-shadow: 1px 1px 2px black;">Page ${storePage + 1} / ${totalPages}</span>
                            <img src="img/next.png" class="interactive-element" style="width: 70px; height: 70px; object-fit: contain; cursor: pointer; transition: transform 0.2s;" 
                                 onclick="changeStorePage(1)">
                        </div>
                        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; justify-items: center; padding-top: 0px;">`;

    pagedCards.forEach(card => {
        let isUnlocked = metaStats.unlockedCards.includes(card.id);
        let cost = card.price;
        let owned = metaStats.ownedCards[card.id] || 0;
        let canAfford = metaStats.totalPoints >= cost;
        let opacity = (isUnlocked && canAfford) ? 1 : 0.6;
        let filter = isUnlocked ? 'none' : 'grayscale(100%) brightness(0.7)';
        let displayOwned = isUnlocked ? `Owned: ${owned}` : 'LOCKED';
        let unlockRequirement = (!isUnlocked && card.unlockProgress) ? card.unlockProgress(metaStats) : "";

        let buyBtnHtml = isUnlocked ? 
            `<button class="btn" style="padding: 2px; width: 100px; font-size: 0.75em; min-width: 90px; min-height: 30px;" onclick="handleBuyStoreCard('${card.id}', ${cost})">BUY (${cost}pts)</button>` :
            `<button class="btn" style="padding: 2px; width: 100px; font-size: 0.75em; min-width: 90px; min-height: 30px; opacity: 0.5; cursor: not-allowed;" disabled 
                onmouseenter="showCustomTooltip('${unlockRequirement}', event)" onmouseleave="hideCustomTooltip()">???</button>`;

        html += `<div style="display: flex; flex-direction: column; align-items: center; gap: 4px; position: relative;" 
                    onmouseenter="showCustomTooltip('${unlockRequirement}', event)" onmouseleave="hideCustomTooltip()">
                    <div class="hand-card" style="opacity: ${opacity}; filter: ${filter}; width: 85px; height: 115px; border: none; box-shadow: none; margin: 0;">
                        ${renderCardHTML(card, '', null, 0.85)}
                    </div>
                    <div style="font-size: 0.8em; color: ${isUnlocked ? 'gold' : '#888'}; font-weight: bold; text-shadow: 1px 1px 2px black;">${displayOwned}</div>
                    ${buyBtnHtml}
                 </div>`;
    });
    html += `</div></div></div></div>`;
    view.innerHTML = html;
}

function exitCardStore() {
    setStatsVisible(false);
    renderMainMenu();
}