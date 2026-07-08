let shopCards = [];
let sacrificeOptions = [];
let sacrificeIndices = [];

function initShop() {
    shopCards = [];
    
    // Only offer cards that the player has unlocked
    const unlockedTemplates = CARD_CATALOG.filter(c => metaStats.unlockedCards.includes(c.id));
    
    for (let i = 0; i < 3; i++) {
        if (unlockedTemplates.length > 0) {
            let template = unlockedTemplates[Math.floor(Math.random() * unlockedTemplates.length)];
            shopCards.push(new Card(template));
        }
    }

    // DEAD BIRD TOY: Half price shop
    if (player.toys && player.toys.includes('dead_bird')) {
        shopCards.forEach(c => {
            if (c) c.price = Math.max(1, Math.floor(c.price / 2));
        });
    }
}

function buyCard(index) {
    let card = shopCards[index];
    if (card && player.coins >= card.price) {
        player.coins -= card.price;
        player.deck.push(new Card(card));
        shopCards[index] = null;

        if (typeof SoundManager !== 'undefined') SoundManager.playBuy();

        // TRACKING: Unlock Dead Bird progress
        if (typeof addGlobalCardsBought === 'function') addGlobalCardsBought(1);

        return true;
    }
    return false;
}

function initSacrifice() {
    sacrificeOptions = [];
    sacrificeIndices = [];
    let availableIndices = player.deck.map((_, i) => i).sort(() => Math.random() - 0.5);
    let count = Math.min(8, availableIndices.length);
    for (let i = 0; i < count; i++) {
        sacrificeIndices.push(availableIndices[i]);
        sacrificeOptions.push(player.deck[availableIndices[i]]);
    }
}

function sacrificeCard(index) {
    if (sacrificeOptions[index]) {
        let card = sacrificeOptions[index];
        player.coins += Math.floor(card.price / 2);
        player.deck.splice(sacrificeIndices[index], 1);
        if (typeof SoundManager !== 'undefined') SoundManager.playSacrifice();
        return true;
    }
    return false;
}