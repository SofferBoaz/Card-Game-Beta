function handleMove(x, y) {
    let result = attemptMove(x, y);
    if (result === 'BATTLE') {
        initBattle(false);
        renderBattle();
    } else if (result === 'LEGENDARY_BATTLE') {
        initBattle(true);
        renderBattle();
    } else if (result.startsWith('BOSS_')) {
        let element = result.split('_')[1].toLowerCase();
        initBattle(false, element); // Passes 'leaf', 'water', or 'fire'
        if (typeof SoundManager !== 'undefined') SoundManager.playBossTheme();
        renderBattle();
    } else if (result === 'SHOP') {
        initShop();
        renderShop();
    } else if (result === 'SACRIFICE') {
        initSacrifice();
        renderSacrifice();
    } else if (result === 'MAP') {
        renderMap();
    }
}

function handleSelectCard(index) {
    if(selectCard(index)) renderBattle();
}
async function handlePlaceCard(laneIndex) {
    let success = await placeCard(laneIndex);
    if(success) renderBattle();
}

async function handleEndTurn() {
    let result = await endTurn();

    if (result === 'WON') {
        currentRoom.completed = true;
        generateNextRooms(currentRoom);
        if (typeof SoundManager !== 'undefined') SoundManager.playTheme();
        renderMap();
    } else if (result === 'WON_LEGENDARY') {
        initLegendaryReward(); 
        if (typeof SoundManager !== 'undefined') SoundManager.playTheme();
        renderLegendaryReward();
    } else if (result === 'WON_BOSS') {
        // Points already added in applyWinRewards
        if (checkGameEnd('WON_BOSS')) return; // Check if 3 bosses defeated
        initLegendaryReward(); 
        if (typeof SoundManager !== 'undefined') SoundManager.playTheme();
        renderLegendaryReward();
    } else if (result === 'LOST') {
        checkGameEnd('LOST');
    } else {
        renderBattle();
    }
}

function handleChooseLegendaryReward(index) {
    if (chooseLegendaryReward(index)) {
        currentRoom.completed = true;
        generateNextRooms(currentRoom);
        renderMap();
    }
}

function handleBuyCard(index) {
    if (buyCard(index)) renderShop();
}

function handleSacrificeCard(index) {
    if (sacrificeCard(index)) {
        currentRoom.completed = true;
        generateNextRooms(currentRoom);
        renderMap();
    }
}

function handleExitRoom() {
    currentRoom.completed = true;
    generateNextRooms(currentRoom);
    renderMap();
}

// ==========================================
// PRE-RUN & DECK BUILDING HANDLERS
// ==========================================

function handleAddToDeck(cardId) {
    if (currentBuildingDeck.length < 15) {
        currentBuildingDeck.push(cardId);
        renderDeckBuilder();
    } else {
        showGeneralPopup("Deck Full", "Maximum 15 cards allowed.", [{ label: "OK", callback: null }]);
    }
}

function handleRemoveFromDeck(index) {
    currentBuildingDeck.splice(index, 1);
    renderDeckBuilder();
}

let editingDeckIndex = -1;
let builderPage = 0;
const CARDS_PER_PAGE = 8;

function handleNewDeck() {
    currentBuildingDeck = [];
    editingDeckIndex = -1;
    builderPage = 0;
    renderDeckBuilder();
}

function handleEditDeck(index) {
    let deck = metaStats.savedDecks[index];
    if (!deck) return;
    
    currentBuildingDeck = [...deck.cards];
    editingDeckIndex = index;
    builderPage = 0;
    renderDeckBuilder();
    
    setTimeout(() => {
        let input = document.getElementById('deck-name-input');
        if (input) input.value = deck.name;
    }, 0);
}

function changeBuilderPage(delta) {
    const maxPages = Math.ceil(CARD_CATALOG.length / CARDS_PER_PAGE);
    builderPage = (builderPage + delta + maxPages) % maxPages;
    renderDeckBuilder();
}

let storePage = 0;
const STORE_CARDS_PER_PAGE = 8; // 2x4 grid to match book style

function changeStorePage(delta) {
    const maxPages = Math.ceil(CARD_CATALOG.length / STORE_CARDS_PER_PAGE);
    storePage = (storePage + delta + maxPages) % maxPages;
    renderCardStore();
}

function handleSaveDeck() {
    let name = document.getElementById('deck-name-input').value.trim();
    if (!name) { showGeneralPopup("Naming Error", "Please enter a deck name.", [{ label: "OK", callback: null }]); return; }
    if (currentBuildingDeck.length === 0) { showGeneralPopup("Empty Deck", "Deck cannot be empty.", [{ label: "OK", callback: null }]); return; }
    
    saveDeck(name, [...currentBuildingDeck]);
    currentBuildingDeck = [];
    editingDeckIndex = -1;
    renderDeckSelection();
}

function handleDeleteDeck(name) {
    showGeneralPopup("Delete Deck", `Delete deck "${name}"?`, [
        { label: "YES", callback: () => { deleteDeck(name); renderDeckSelection(); } },
        { label: "NO", callback: null }
    ]);
}

function handleBuyStoreCard(cardId, cost) {
    if (buyCardCopy(cardId, cost)) {
        renderCardStore();
    } else {
        showGeneralPopup("Not Enough Points", "Win more battles to earn points!", [{ label: "OK", callback: null }]);
    }
}

function handleStartRun(deckIndex) {
    let chosenDeck = metaStats.savedDecks[deckIndex];
    if (!chosenDeck) return;

    // Reconstruct the card objects for the player's starting deck
    player.deck = chosenDeck.cards.map(id => {
        let template = CARD_CATALOG.find(c => c.id === id);
        return new Card(template);
    });

    // Reset player for new run
    player.hp = 30;
    player.coins = 0;
    player.mana = 0;
    player.roomsCleared = 0;
    player.toys = [];
    bossesDefeated = [];

    initMap();
    renderMap();
}

// ==========================================
// SAVE SLOT HANDLERS
// ==========================================

function handleSelectSlot(slot) {
    selectSaveSlot(slot);
    // Explicitly update metaStats just in case
    if (typeof loadMetaStats === 'function') loadMetaStats();
    
    if (loadRun()) {
        if (currentRoom && !currentRoom.completed && currentRoom.type !== 'start') {
            reEnterRoom(currentRoom);
        } else {
            renderMap();
        }
    } else {
        renderMainMenu();
    }
}

function reEnterRoom(room) {
    if (room.type === 'enemy') {
        initBattle(false);
        renderBattle();
    } else if (room.type === 'legendary') {
        initBattle(true);
        renderBattle();
    } else if (room.type.startsWith('boss_')) {
        let element = room.type.split('_')[1].toLowerCase();
        initBattle(false, element);
        if (typeof SoundManager !== 'undefined') SoundManager.playBossTheme();
        renderBattle();
    } else if (room.type === 'shop') {
        initShop();
        renderShop();
    } else if (room.type === 'sacrifice') {
        initSacrifice();
        renderSacrifice();
    } else {
        renderMap();
    }
}

function handleDeleteSlot(slot) {
    showGeneralPopup("Delete Save", `Are you sure you want to delete Save Slot ${slot}? This will reset all progress!`, [
        { label: "YES, DELETE", callback: () => { deleteSlot(slot); renderSaveSlotSelection(); } },
        { label: "NO", callback: null }
    ]);
}

function handleExitGame() {
    showGeneralPopup("Exit Game", "Return to desktop?", [
        { label: "YES", callback: () => {
            window.close();
            setTimeout(() => {
                showGeneralPopup("Note", "Your browser blocked the exit request. You can close this tab manually.", [{ label: "OK", callback: null }]);
            }, 500);
        } },
        { label: "NO", callback: null }
    ]);
}

function handleBackToMenu() {
    showGeneralPopup("", "", [
        { 
            label: "SETTINGS", 
            callback: () => {
                renderSettingsMenu();
            },
            style: "width: 220px;"
        },
        { 
            label: "SAVE & EXIT", 
            callback: () => {
                saveRun();
                location.reload();
            },
            style: "width: 220px;"
        },
        { 
            label: "ABANDON RUN", 
            callback: () => {
                showGeneralPopup("Abandon run", "Are you sure? This will delete your current run progress!", [
                    { 
                        label: `<img src="img/ui/flag.png" style="width:1.2em;height:1.2em;vertical-align:middle;margin-right:8px;">YES, ABANDON`, 
                        callback: () => {
                            clearRunSave();
                            location.reload();
                        },
                        style: "width: 200px;"
                    },
                    { 
                        label: "NO, GO BACK", 
                        callback: () => handleBackToMenu(),
                        style: "width: 200px;"
                    }
                ]);
            },
            style: "width: 220px;"
        },
        { 
            label: "CONTINUE PLAYING", 
            callback: null,
            style: "width: 220px;"
        }
    ]);
}

function initGame() {
    if (typeof SoundManager !== 'undefined') SoundManager.playTheme();
    renderSaveSlotSelection();
}

initGame();

// ==========================================
// GAME AUTO-SCALER
// ==========================================
function resizeGame() {
    const gameContainer = document.getElementById('game-container');
    if (!gameContainer) return;

    // The Native Resolution we just set in the CSS
    const gameWidth = 800;
    const gameHeight = 600;

    // Leave a tiny 20px border so the game doesn't touch the exact edge of the monitor
    const screenWidth = window.innerWidth - 20;
    const screenHeight = window.innerHeight - 20;

    // Calculate how much we need to shrink or grow to fit the X and Y axis
    const scaleX = screenWidth / gameWidth;
    const scaleY = screenHeight / gameHeight;

    // Always pick the SMALLER scale so no part of the game ever gets cut off!
    let scale = Math.min(scaleX, scaleY);

    // Optional: Prevent the game from zooming in way too much on giant monitors
    if (scale > 2.0) scale = 2.0;

    // Apply the zoom
    gameContainer.style.transform = `scale(${scale})`;
}

// Tell the browser to run this math every time the player resizes their window
window.addEventListener('resize', resizeGame);
// Run it once immediately when the game boots up
window.addEventListener('load', resizeGame);