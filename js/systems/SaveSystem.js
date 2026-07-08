// ==========================================
// WAPPER COMPATIBLE SAVE SYSTEM (LOCALSTORAGE)
// ==========================================

const SAVE_KEY_META = "CardGameAlpha_Meta";
const SAVE_KEY_RUN = "CardGameAlpha_Run";

let currentSaveSlot = 1;

// The default stats for a brand new save file
const getDefaultMeta = () => ({
    totalCoins: 0,
    totalPoints: 0,
    legendariesDefeated: 0,
    totalHpGained: 0,
    totalFightsWon: 0,
    totalCardsFrozen: 0,
    totalCardsBought: 0,
    totalEnemyCardsDefeated: 0,
    totalDamageReceived: 0,
    hasControlled4FireCats: false,
    bossesDefeated: [],
    cardsPlayed: {},
    enemyCardsDestroyed: {},
    unlockedToys: ['yarn_ball', 'laser_pointer', 'newspaper', 'litter_box', 'water_bowl', 'catnip'],
    unlockedCards: [],
    ownedCards: {},
    savedDecks: []
});

let metaStats = getDefaultMeta();

function getSaveKey(type) {
    return `CardGameAlpha_Slot${currentSaveSlot}_${type}`;
}

// ==========================================
// 1. META STATS SAVING
// ==========================================

function getSlotInfo(slot) {
    let data = localStorage.getItem(`CardGameAlpha_Slot${slot}_Meta`);
    return data ? JSON.parse(data) : null;
}

function deleteSlot(slot) {
    localStorage.removeItem(`CardGameAlpha_Slot${slot}_Meta`);
    localStorage.removeItem(`CardGameAlpha_Slot${slot}_Run`);
}

function selectSaveSlot(slot) {
    currentSaveSlot = slot;
    loadMetaStats();
}

function saveMetaStats() {
    localStorage.setItem(getSaveKey('Meta'), JSON.stringify(metaStats));
}

function loadMetaStats() {
    let savedData = localStorage.getItem(getSaveKey('Meta'));
    if (savedData) {
        metaStats = Object.assign(getDefaultMeta(), JSON.parse(savedData));
    } else {
        metaStats = getDefaultMeta();
    }

    // Initialize unlockedCards with defaults if empty
    if (metaStats.unlockedCards.length === 0) {
        if (typeof CARD_CATALOG !== 'undefined') {
            CARD_CATALOG.forEach(c => {
                if(c.unlocked) metaStats.unlockedCards.push(c.id);
            });
        }
        saveMetaStats();
    }

    // Initialize ownedCards if empty
    if (Object.keys(metaStats.ownedCards).length === 0) {
        if (typeof CARD_CATALOG !== 'undefined') {
            CARD_CATALOG.forEach(card => {
                if(card.unlocked) metaStats.ownedCards[card.id] = 2;
            });
        }
        saveMetaStats();
    }

    if (typeof checkToyUnlocks === 'function') checkToyUnlocks();
    if (typeof checkCardUnlocks === 'function') checkCardUnlocks();
}

// ==========================================
// TRACKERS
// ==========================================
function addGlobalCoins(amount) { metaStats.totalCoins += amount; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalPoints(amount) { metaStats.totalPoints += amount; saveMetaStats(); }
function addGlobalLegendaryKill() { metaStats.legendariesDefeated += 1; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalHp(amount) { metaStats.totalHpGained += amount; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalFightWon() { metaStats.totalFightsWon += 1; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalCardsFrozen(amount) { metaStats.totalCardsFrozen += amount; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalCardsBought(amount) { metaStats.totalCardsBought += amount; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalEnemyDefeated(amount) { metaStats.totalEnemyCardsDefeated += amount; saveMetaStats(); checkToyUnlocks(); checkCardUnlocks(); }
function addGlobalCardPlayed(cardId) {
    metaStats.cardsPlayed[cardId] = (metaStats.cardsPlayed[cardId] || 0) + 1;
    saveMetaStats();
    checkCardUnlocks();
}
function addGlobalEnemyCardDestroyed(cardId) {
    metaStats.enemyCardsDestroyed[cardId] = (metaStats.enemyCardsDestroyed[cardId] || 0) + 1;
    metaStats.totalEnemyCardsDefeated += 1;
    saveMetaStats();
    checkCardUnlocks();
}
function addGlobalDamageReceived(amount) {
    metaStats.totalDamageReceived += amount;
    saveMetaStats();
    checkCardUnlocks();
}
function recordControlled4FireCats() {
    if (!metaStats.hasControlled4FireCats) {
        metaStats.hasControlled4FireCats = true;
        saveMetaStats();
        checkCardUnlocks();
    }
}
function addGlobalBossDefeated(bossElement) {
    if (!metaStats.bossesDefeated.includes(bossElement)) {
        metaStats.bossesDefeated.push(bossElement);
        saveMetaStats();
        checkCardUnlocks();
    }
}

function buyCardCopy(cardId, cost) {
    if (metaStats.totalPoints >= cost) {
        metaStats.totalPoints -= cost;
        metaStats.ownedCards[cardId] = (metaStats.ownedCards[cardId] || 0) + 1;
        if (typeof SoundManager !== 'undefined') SoundManager.playBuy();
        saveMetaStats();
        return true;
    }
    return false;
}

function saveDeck(name, cardIds) {
    let existingIndex = metaStats.savedDecks.findIndex(d => d.name === name);
    if (existingIndex !== -1) {
        metaStats.savedDecks[existingIndex].cards = cardIds;
    } else {
        metaStats.savedDecks.push({ name, cards: cardIds });
    }
    saveMetaStats();
}

function deleteDeck(name) {
    metaStats.savedDecks = metaStats.savedDecks.filter(d => d.name !== name);
    saveMetaStats();
}

function checkToyUnlocks() {
    if (typeof TOY_DATABASE === 'undefined') return;
    let newUnlocks = [];
    for (const toyId in TOY_DATABASE) {
        const toy = TOY_DATABASE[toyId];
        if (!metaStats.unlockedToys.includes(toyId)) {
            if (toy.unlockCondition && toy.unlockCondition(metaStats)) {
                metaStats.unlockedToys.push(toyId);
                newUnlocks.push(toy);
            }
        }
    }
    if (newUnlocks.length > 0) {
        saveMetaStats();
        setTimeout(() => {
            if (typeof showUnlockModal === 'function') showUnlockModal(newUnlocks);
        }, 500);
    }
}

function checkCardUnlocks() {
    if (typeof CARD_CATALOG === 'undefined') return;
    let newUnlocks = [];
    CARD_CATALOG.forEach(card => {
        if (!metaStats.unlockedCards.includes(card.id)) {
            if (card.unlockCondition && card.unlockCondition(metaStats)) {
                metaStats.unlockedCards.push(card.id);
                newUnlocks.push(card);
            }
        }
    });

    if (newUnlocks.length > 0) {
        saveMetaStats();
        setTimeout(() => {
            if (typeof showCardUnlockModal === 'function') showCardUnlockModal(newUnlocks);
        }, 800);
    }
}

// ==========================================
// 2. CURRENT RUN SAVING (MAP STATE)
// ==========================================

function saveRun() {
    if (typeof currentRoom === 'undefined' || !currentRoom) return;

    let savedMap = {};
    if (typeof mapGrid !== 'undefined') {
        for (let key in mapGrid) {
            let r = mapGrid[key];
            savedMap[key] = { x: r.x, y: r.y, type: r.type, completed: r.completed, enterable: r.enterable };
        }
    }

    let runData = {
        player: {
            hp: player.hp,
            coins: player.coins,
            deck: player.deck,
            toys: player.toys,
            roomsCleared: player.roomsCleared,
            bossesDefeated: typeof bossesDefeated !== 'undefined' ? bossesDefeated : []
        },
        map: savedMap,
        currentRoomKey: `${currentRoom.x},${currentRoom.y}`
    };

    localStorage.setItem(getSaveKey('Run'), JSON.stringify(runData));
}

function loadRun() {
    let savedData = localStorage.getItem(getSaveKey('Run'));
    if (!savedData) return false;

    let runData = JSON.parse(savedData);

    player.hp = runData.player.hp;
    player.coins = runData.player.coins;
    player.toys = runData.player.toys || [];
    player.roomsCleared = runData.player.roomsCleared || 0;

    if (typeof bossesDefeated !== 'undefined') {
        bossesDefeated = runData.player.bossesDefeated || [];
    }

    if (typeof CARD_CATALOG !== 'undefined') {
        player.deck = runData.player.deck.map(savedCard => {
            let template = CARD_CATALOG.find(catCard => catCard.id === savedCard.id);
            if (!template) return null;
            let rebuiltCard = new Card(template);
            rebuiltCard.damage = savedCard.damage;
            rebuiltCard.hp = savedCard.hp;
            rebuiltCard.cost = savedCard.cost;
            return rebuiltCard;
        }).filter(c => c !== null);
    }

    if (typeof mapGrid !== 'undefined' && typeof Room !== 'undefined') {
        mapGrid = {};
        for (let key in runData.map) {
            let rData = runData.map[key];
            let newRoom = new Room(rData.x, rData.y, rData.type);
            newRoom.completed = rData.completed;
            newRoom.enterable = rData.enterable;
            mapGrid[key] = newRoom;
        }
        currentRoom = mapGrid[runData.currentRoomKey];
    }

    return true;
}

function clearRunSave() {
    localStorage.removeItem(getSaveKey('Run'));
}