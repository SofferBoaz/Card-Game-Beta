const sleep = ms => new Promise(r => setTimeout(r, ms));

let enemyHp = 20;
let enemyMana = 0;
let playerLanes = [null, null, null, null];
let enemyLanes = [null, null, null, null];
let selectedCardIndex = -1;
let fatigueDamage = 1;
let isLegendary = false;
let currentBossElement = null; // Tracks Boss Phases!
let legendaryOptions = [];
let enemyDeck = [];
let enemyHand = [];
let isFirstAttack = true;
let isFirstCardPlayed = true;
// bossesDefeated is now in Globals.js

const enemyPlayerContext = {
    get hp() { return enemyHp; }, set hp(v) { enemyHp = v; },
    get mana() { return enemyMana; }, set mana(v) { enemyMana = v; }
};

function createStartingDeck() {
    player.deck = [];
    for(let i=0; i<15; i++) player.deck.push(getRandomCardFromCatalog());
}

function createEnemyDeck(bossElement = null) {
    enemyDeck = [];
    for(let i=0; i<15; i++) {
        let card = getRandomCardFromCatalog();

        // If it's a Boss, force the deck to ONLY contain cards of their element!
        if (bossElement) {
            let targetIcon = bossElement === 'leaf' ? ELEMENTS.NATURE : (bossElement === 'water' ? ELEMENTS.WATER : ELEMENTS.FIRE);
            let validCards = CARD_CATALOG.filter(c => c.type === targetIcon);
            if (validCards.length > 0) card = new Card(validCards[Math.floor(Math.random() * validCards.length)]);
        }
        enemyDeck.push(card);
    }
    enemyDeck.sort(() => Math.random() - 0.5);
}

function drawCard() {
    if (player.battleDeck.length > 0) {
        if (player.hand.length < 10) {
            player.hand.push(player.battleDeck.pop());
            if (typeof SoundManager !== 'undefined') SoundManager.playDraw();
        }
    } else {
        player.hp -= fatigueDamage;
        fatigueDamage++;
    }
}

function drawEnemyCard() {
    if (enemyDeck.length > 0) {
        if (enemyHand.length < 10) enemyHand.push(enemyDeck.pop());
    } else {
        enemyHp -= fatigueDamage;
    }
}

function initBattle(legendaryFlag, bossElement = null) {
    isLegendary = legendaryFlag;
    currentBossElement = bossElement;

    // Bosses have 80 HP!
    enemyHp = currentBossElement ? 80 : (isLegendary ? 40 : 20);
    enemyMana = 0;

    let bonusMana = Math.floor(player.roomsCleared / 4);
    if (isLegendary || currentBossElement) bonusMana += 1;
    enemyMana += bonusMana;

    fatigueDamage = 1;
    player.mana = 0;
    if (player.toys && player.toys.includes('yarn_ball')) player.mana += 1;

    isFirstAttack = true;
    isFirstCardPlayed = true;

    playerLanes = [null, null, null, null];
    enemyLanes = [null, null, null, null];
    player.hand = [];
    enemyHand = [];

    player.battleDeck = player.deck.map(card => {
        let cloned = new Card({...card});
        if (player.toys && player.toys.includes('water_bowl') && cloned.type === ELEMENTS.WATER) {
            cloned.cost = Math.max(0, cloned.cost - 1);
        }
        return cloned;
    });
    player.battleDeck.sort(() => Math.random() - 0.5);

    createEnemyDeck(currentBossElement);

    for(let i=0; i<3; i++) drawCard();
    for(let i=0; i<3; i++) drawEnemyCard();
    startTurn();
}

function startTurn() {
    player.mana += 1;
    enemyMana += 1;

    if (player.toys && player.toys.includes('catnip')) {
        player.hp += 1;
        if (typeof addGlobalHp === 'function') addGlobalHp(1);
    }

    for(let i=0; i<4; i++) {
        if (playerLanes[i] && playerLanes[i].hp > 0) playerLanes[i].triggerAbility('onTurnStart', { owner: player, ownerLanes: playerLanes, opponentLanes: enemyLanes });
        if (enemyLanes[i] && enemyLanes[i].hp > 0) enemyLanes[i].triggerAbility('onTurnStart', { owner: enemyPlayerContext, ownerLanes: enemyLanes, opponentLanes: playerLanes });
    }

    drawCard();
    drawEnemyCard();
    selectedCardIndex = -1;

    let startEnd = checkWinCondition();
    if (startEnd) handleEndTurn();
}

function selectCard(index) {
    if (player.mana >= player.hand[index].cost) {
        selectedCardIndex = index;
        return true;
    }
    return false;
}

async function checkBoardState() {
    let died = false;
    for(let i=0; i<4; i++) {
        if(playerLanes[i] && playerLanes[i].hp <= 0) {
            playerLanes[i].triggerAbility('onDeath', { owner: player, opponent: enemyPlayerContext, ownerLanes: playerLanes, opponentLanes: enemyLanes });
            let el = document.getElementById(`player-card-${i}`);
            if(el) { el.classList.remove('anim-shake', 'anim-player-attack', 'anim-enemy-attack'); void el.offsetWidth; el.classList.add('anim-card-death'); died = true; }
        }
        if(enemyLanes[i] && enemyLanes[i].hp <= 0) {
            enemyLanes[i].triggerAbility('onDeath', { owner: enemyPlayerContext, opponent: player, ownerLanes: enemyLanes, opponentLanes: playerLanes });
            
            // TRACKING: Record that this enemy card was destroyed
            if (typeof addGlobalEnemyCardDestroyed === 'function') addGlobalEnemyCardDestroyed(enemyLanes[i].id);

            let el = document.getElementById(`enemy-card-${i}`);
            if(el) { el.classList.remove('anim-shake', 'anim-player-attack', 'anim-enemy-attack'); void el.offsetWidth; el.classList.add('anim-card-death'); died = true; }
        }
    }
    if (died) await sleep(400);

    for(let i=0; i<4; i++) {
        if(playerLanes[i] && playerLanes[i].hp <= 0) playerLanes[i] = null;
        if(enemyLanes[i] && enemyLanes[i].hp <= 0) enemyLanes[i] = null;
    }
}

function checkWinCondition() {
    if (enemyHp <= 0) {
        if (currentBossElement) return 'WON_BOSS';
        return isLegendary ? 'WON_LEGENDARY' : 'WON';
    }
    if (player.hp <= 0) return 'LOST';
    return null;
}

function applyWinRewards(endState) {
    let catnipHeal = (player.toys && player.toys.includes('premium_catnip')) ? 10 : 0;
    let newsHeal = (player.toys && player.toys.includes('newspaper')) ? 5 : 0;
    let litterCoins = (player.toys && player.toys.includes('litter_box')) ? 5 : 0;
    let totalHeal = catnipHeal + newsHeal;

    if (endState === 'WON' || endState === 'WON_LEGENDARY' || endState === 'WON_BOSS') {
        if (typeof addGlobalFightWon === 'function') addGlobalFightWon();
    }

    if (endState === 'WON') {
        player.hp += (3 + totalHeal);
        player.coins += (5 + litterCoins);
        addGlobalPoints(1); // 1 point for regular enemy
        if (typeof addGlobalHp === 'function') addGlobalHp(3 + totalHeal);
        if (typeof addGlobalCoins === 'function') addGlobalCoins(10 + litterCoins);
    }
    if (endState === 'WON_LEGENDARY') {
        player.hp += (10 + totalHeal);
        player.coins += (5 + litterCoins);
        addGlobalPoints(2); // 2 points for legendary
        if (typeof addGlobalHp === 'function') addGlobalHp(10 + totalHeal);
        if (typeof addGlobalCoins === 'function') addGlobalCoins(30 + litterCoins);
        if (typeof addGlobalLegendaryKill === 'function') addGlobalLegendaryKill();
    }
    if (endState === 'WON_BOSS') {
        player.hp += (10 + totalHeal);
        player.coins += (5 + litterCoins);
        addGlobalPoints(10); // 10 points for boss
        
        if (!bossesDefeated.includes(currentBossElement)) {
            bossesDefeated.push(currentBossElement);
        }
        
        if (typeof addGlobalBossDefeated === 'function') {
            addGlobalBossDefeated(currentBossElement);
        }

        if (typeof addGlobalHp === 'function') addGlobalHp(10 + totalHeal);
        if (typeof addGlobalCoins === 'function') addGlobalCoins(30 + litterCoins);
        if (typeof addGlobalLegendaryKill === 'function') addGlobalLegendaryKill();
    }
}

function checkGameEnd(endState) {
    if (endState === 'LOST') {
        showGeneralPopup("Game Over", "You were defeated by the enemy.", [
            { label: "OK", callback: () => { clearRunSave(); location.reload(); } }
        ]);
        return true;
    }
    if (bossesDefeated.length >= 3) {
        showGeneralPopup("Victory!", "CONGRATULATIONS! You have defeated all 3 bosses and won the game!", [
            { label: "OK", callback: () => { clearRunSave(); location.reload(); } }
        ]);
        return true;
    }
    return false;
}

async function placeCard(laneIndex) {
    if (selectedCardIndex === -1) return false;
    let cardCost = player.hand[selectedCardIndex].cost;
    if (player.mana < cardCost) return false;

    if (playerLanes[laneIndex]) {
        let oldCardEl = document.getElementById(`player-card-${laneIndex}`);
        if (oldCardEl) {
            oldCardEl.classList.remove('anim-shake', 'anim-player-attack', 'anim-place-card');
            void oldCardEl.offsetWidth;
            oldCardEl.classList.add('anim-card-death');
            await sleep(400);
        }
        playerLanes[laneIndex] = null;
    }

    let card = player.hand.splice(selectedCardIndex, 1)[0];
    selectedCardIndex = -1;
    player.mana -= card.cost;

    if (player.toys && player.toys.includes('food_bowl')) card.hp += 1;
    if (isFirstCardPlayed && player.toys && player.toys.includes('scratching_post')) {
        card.damage += 3;
        isFirstCardPlayed = false;
    }

    card.justPlaced = true;
    playerLanes[laneIndex] = card;
    
    // TRACKING: Record that this card was played
    if (typeof addGlobalCardPlayed === 'function') addGlobalCardPlayed(card.id);

    // TRACKING: Check for 4 Fire Cats simultaneously
    let fireCatCount = playerLanes.filter(c => c && c.type === ELEMENTS.FIRE && c.hp > 0).length;
    if (fireCatCount === 4 && typeof recordControlled4FireCats === 'function') {
        recordControlled4FireCats();
    }

    if (typeof SoundManager !== 'undefined') SoundManager.playDraw();
    renderBattle();
    await sleep(600);

    card.triggerAbility('onPlay', { owner: player, opponent: enemyPlayerContext, ownerLanes: playerLanes, opponentLanes: enemyLanes });
    if (card.ability && card.ability.timing === 'onPlay') await sleep(400);

    await checkBoardState();
    let earlyEnd = checkWinCondition();
    if (earlyEnd) handleEndTurn();
    return true;
}

async function endTurn() {
    let earlyEnd = checkWinCondition();
    if (earlyEnd) { applyWinRewards(earlyEnd); return earlyEnd; }

    // ==========================================
    // 1. PLAYER ATTACK PHASE
    // ==========================================
    for (let i = 0; i < 4; i++) {
        if (playerLanes[i] && !playerLanes[i].frozen && playerLanes[i].hp > 0) {
            let pCardEl = document.getElementById(`player-card-${i}`);
            if (pCardEl) {
                // Determine Provoke Target for Enemy side
                let targetLane = i;
                let provokeIdx = enemyLanes.findIndex(c => c && c.provoke && c.hp > 0);
                if (provokeIdx !== -1) targetLane = provokeIdx;

                let targetId = enemyLanes[targetLane] ? `enemy-card-${targetLane}` : 'enemy-hp';
                let targetEl = document.getElementById(targetId);

                pCardEl.classList.remove('anim-player-attack');
                void pCardEl.offsetWidth;
                pCardEl.classList.add('anim-player-attack');
                if (typeof SoundManager !== 'undefined') SoundManager.playHit();
                await sleep(250);

                if (targetEl) {
                    targetEl.classList.remove('anim-shake');
                    void targetEl.offsetWidth;
                    targetEl.classList.add('anim-shake');
                    if (enemyLanes[targetLane]) {
                        if (typeof showBloodEffect === 'function') showBloodEffect(targetId);
                    }
                }
                await sleep(150);

                if (enemyLanes[targetLane]) {
                    let target = enemyLanes[targetLane];
                    let dmg = calculateDamage(playerLanes[i], target, playerLanes, i);
                    target.hp -= dmg;

                    if (target.hp > 0 && player.toys && player.toys.includes('pheromones') && Math.random() < 0.3) {
                        target.frozen = true;
                        if (typeof addGlobalCardsFrozen === 'function') addGlobalCardsFrozen(1);
                    }
                    playerLanes[i].triggerAbility('onAttack', { target: target });

                    if (target.hp <= 0) {
                        if (player.toys && player.toys.includes('fish_bone')) player.mana += 1;
                    }
                } else {
                    let dmg = calculateDamage(playerLanes[i], {type: null}, playerLanes, i);
                    enemyHp -= dmg;
                }
            }

            if (isFirstAttack && player.toys && player.toys.includes('laser_pointer')) isFirstAttack = false;

            await checkBoardState();
            renderBattle();
            await sleep(100);
        }
    }

    await checkBoardState();
    for(let i=0; i<4; i++) if (playerLanes[i]) playerLanes[i].frozen = false;

    // --- BOSS MECHANIC: FIRE ---
    // End of Player's Turn: Deal 1 damage to all player cards!
    if (currentBossElement === 'fire') {
        let fired = false;
        for (let i = 0; i < 4; i++) {
            if (playerLanes[i]) {
                playerLanes[i].hp -= 1;
                fired = true;
            }
        }
        if (fired) {
            showFirewallAnimation(); // Trigger the flames!
            await sleep(600);        // Wait for flames to reach peak height
            
            for (let i = 0; i < 4; i++) {
                if (playerLanes[i]) {
                    let pCardEl = document.getElementById(`player-card-${i}`);
                    if (pCardEl) {
                        pCardEl.classList.remove('anim-shake');
                        void pCardEl.offsetWidth;
                        pCardEl.classList.add('anim-shake'); // Shake the cards to simulate burn
                    }
                }
            }

            await checkBoardState(); // Spin off cards that burn to death!
            renderBattle();
            await sleep(600);
        }
    }

    let pAttackEnd = checkWinCondition();
    if (pAttackEnd) { applyWinRewards(pAttackEnd); return pAttackEnd; }

    // ==========================================
    // 2. ENEMY PLACEMENT PHASE
    // ==========================================
    let availableLanes = [0, 1, 2, 3].filter(i => !enemyLanes[i]);
    availableLanes.sort(() => Math.random() - 0.5);

    let placedCard = false;
    for (let i of availableLanes) {
        if (enemyMana > 0 && enemyHand.length > 0) {
            let playableCards = enemyHand.map((card, index) => ({ card, index })).filter(item => item.card.cost <= enemyMana);

            if (playableCards.length > 0) {
                let chosen = playableCards[Math.floor(Math.random() * playableCards.length)];
                let cardToPlay = enemyHand.splice(chosen.index, 1)[0];

                enemyLanes[i] = cardToPlay;
                enemyMana -= cardToPlay.cost;
                cardToPlay.triggerAbility('onPlay', { owner: enemyPlayerContext, opponent: player, ownerLanes: enemyLanes, opponentLanes: playerLanes });
                placedCard = true;

                if (cardToPlay.ability && cardToPlay.ability.timing === 'onPlay') await sleep(400);
                if (enemyHp <= 0 || player.hp <= 0) break;
            }
        }
    }

    if (placedCard) {
        await checkBoardState();
        renderBattle();
        await sleep(400);
    }

    let ePlaceEnd = checkWinCondition();
    if (ePlaceEnd) { applyWinRewards(ePlaceEnd); return ePlaceEnd; }

    // ==========================================
    // 3. ENEMY ATTACK PHASE
    // ==========================================
    for (let i = 0; i < 4; i++) {
        if (enemyLanes[i] && !enemyLanes[i].frozen && enemyLanes[i].hp > 0) {
            
            let eCardId = `enemy-card-${i}`;
            let eCardEl = document.getElementById(eCardId);

            // ==========================================
            // PROVOKE LOGIC (TAUNT)
            // ==========================================
            let targetLane = i;
            let provokeIdx = playerLanes.findIndex(c => c && c.provoke && c.hp > 0);
            if (provokeIdx !== -1) targetLane = provokeIdx;

            if (eCardEl) {
                let targetId = playerLanes[targetLane] ? `player-card-${targetLane}` : 'player-hp';
                let targetEl = document.getElementById(targetId);

                eCardEl.classList.remove('anim-enemy-attack');
                void eCardEl.offsetWidth;
                eCardEl.classList.add('anim-enemy-attack');
                if (typeof SoundManager !== 'undefined') SoundManager.playHit();
                await sleep(250);

                if (targetEl) {
                    targetEl.classList.remove('anim-shake');
                    void targetEl.offsetWidth;
                    targetEl.classList.add('anim-shake');
                    if (playerLanes[targetLane]) {
                        if (typeof showBloodEffect === 'function') showBloodEffect(targetId);
                    }
                }
                await sleep(150);
            }

            if (playerLanes[targetLane]) {
                let target = playerLanes[targetLane];
                let dmg = calculateDamage(enemyLanes[i], target, enemyLanes, i);
                target.hp -= dmg;
                enemyLanes[i].triggerAbility('onAttack', { target: target });
            } else {
                let dmg = calculateDamage(enemyLanes[i], {type: null}, enemyLanes, i);
                player.hp -= dmg;
                if (typeof addGlobalDamageReceived === 'function') addGlobalDamageReceived(dmg);
            }

            await checkBoardState();
            renderBattle();
            await sleep(100);
        }
    }

    await checkBoardState();
    for(let i=0; i<4; i++) if (enemyLanes[i]) enemyLanes[i].frozen = false;

    // --- BOSS MECHANIC: LEAF ---
    // End of Enemy's Turn: +1 HP to all enemy cards!
    if (currentBossElement === 'leaf') {
        let healed = false;
        for (let i = 0; i < 4; i++) {
            if (enemyLanes[i]) {
                enemyLanes[i].hp += 1;
                healed = true;
            }
        }
        if (healed) {
            renderBattle();
            // Trigger animation on all enemy cards that were healed
            for (let i = 0; i < 4; i++) {
                if (enemyLanes[i]) {
                    showHealAnimation(`enemy-card-${i}`);
                }
            }
            await sleep(1000); // Increased sleep to let the animation play out
        }
    }

    // --- BOSS MECHANIC: WATER ---
    // End of Enemy's Turn: Freeze a random player card!
    if (currentBossElement === 'water') {
        let validTargets = [];
        for (let i = 0; i < 4; i++) {
            if (playerLanes[i] && !playerLanes[i].frozen) validTargets.push(playerLanes[i]);
        }
        if (validTargets.length > 0) {
            let target = validTargets[Math.floor(Math.random() * validTargets.length)];
            target.frozen = true;
            
            showRainAnimation(); // Trigger the rain!
            await sleep(600);    // Wait for some rain to fall
            
            renderBattle();
            await sleep(600);    // Pause to see the freeze block appear
        }
    }

    let finalEnd = checkWinCondition();
    if (finalEnd) { applyWinRewards(finalEnd); return finalEnd; }

    startTurn();
    return 'CONTINUE';
}

function calculateDamage(attacker, defender, laneArr, index) {
    if (!attacker) return 0;
    let dmg = attacker.damage;

    if (index > 0 && laneArr[index - 1] && laneArr[index - 1].id === 'catfire') dmg += 2;
    if (index < 3 && laneArr[index + 1] && laneArr[index + 1].id === 'catfire') dmg += 2;

    if (defender && defender.type) {
        if ((attacker.type === ELEMENTS.WATER && defender.type === ELEMENTS.FIRE) ||
            (attacker.type === ELEMENTS.FIRE && defender.type === ELEMENTS.NATURE) ||
            (attacker.type === ELEMENTS.NATURE && defender.type === ELEMENTS.WATER)) {
            dmg *= 2;
        }
    }

    if (laneArr === playerLanes && isFirstAttack && player.toys && player.toys.includes('laser_pointer')) {
        dmg += 2;
    }

    return dmg;
}

function initLegendaryReward() {
    legendaryOptions = [];
    let availableToys = metaStats.unlockedToys.filter(toyId => !player.toys.includes(toyId));
    availableToys.sort(() => Math.random() - 0.5);

    let numOptions = Math.min(3, availableToys.length);
    for (let i = 0; i < numOptions; i++) {
        legendaryOptions.push(TOY_DATABASE[availableToys[i]]);
    }

    if (legendaryOptions.length === 0) {
        legendaryOptions.push({ id: 'fallback_coins', name: 'Sack of Coins', description: 'You have all the toys! Take 30 coins instead.', icon: '💰', isFallback: true });
    }
}

function chooseLegendaryReward(index) {
    let chosen = legendaryOptions[index];
    if (chosen) {
        if (chosen.isFallback) player.coins += 10;
        else player.toys.push(chosen.id);
        return true;
    }
    return false;
}