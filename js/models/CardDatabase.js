// Card game Alpha/js/models/CardDatabase.js
const ELEMENTS = {
    WATER: '💧',
    FIRE: '🔥',
    NATURE: '🌿'
};

const CARD_CATALOG = [
    // FIRE
    { id: 'cafee', name: 'Cafee', type: ELEMENTS.FIRE, damage: 2, hp: 3, cost: 2, price: 15,
      ability: { timing: 'onTurnStart', effect: (card, ctx) => { ctx.owner.mana += 1; } }, unlocked: true },
    { id: 'caire', name: 'Caire', type: ELEMENTS.FIRE, damage: 3, hp: 1, cost: 1, price: 10, ability: null, unlocked: true },
    { id: 'catano', name: 'Catano', type: ELEMENTS.FIRE, damage: 6, hp: 5, cost: 2, price: 10,
      ability: { timing: 'onPlay', effect: (card, ctx) => { ctx.owner.hp -= 5; } }, unlocked: true },
    { id: 'catfire', name: 'Catfire', type: ELEMENTS.FIRE, damage: 2, hp: 4, cost: 3, price: 20,
      ability: { description: 'Adjacent cards gain +2 attack' }, unlocked: true },
    { id: 'lighter_cat', name: 'Lighter Cat', type: ELEMENTS.FIRE, damage: 4, hp: 4, cost: 2, price: 25, 
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              let friendly = [];
              for(let i=0; i<4; i++) if(ctx.ownerLanes[i] && ctx.ownerLanes[i] !== card) friendly.push(i);
              if(friendly.length > 0) {
                  let idx = friendly[Math.floor(Math.random() * friendly.length)];
                  ctx.ownerLanes[idx].hp = 0;
                  let prefix = (ctx.owner === player) ? 'player-card-' : 'enemy-card-';
                  if (typeof showBloodEffect === 'function') showBloodEffect(`${prefix}${idx}`);
              }
          } }, 
          unlockCondition: (meta) => (meta.cardsPlayed['caire'] || 0) >= 20,
          unlockProgress: (meta) => `Play 20 Caire cards (${meta.cardsPlayed['caire'] || 0}/20)` },
    { id: 'rocat', name: 'Rocat', type: ELEMENTS.FIRE, damage: 3, hp: 3, cost: 3, price: 35, 
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              let enemies = [];
              for(let i=0; i<4; i++) if(ctx.opponentLanes[i]) enemies.push(i);
              if(enemies.length > 0) {
                  let idx = enemies[Math.floor(Math.random() * enemies.length)];
                  ctx.opponentLanes[idx].hp = 0;
                  let prefix = (ctx.owner === player) ? 'enemy-card-' : 'player-card-';
                  if (typeof showBloodEffect === 'function') showBloodEffect(`${prefix}${idx}`);
              }
          } }, 
          unlockCondition: (meta) => (meta.totalEnemyCardsDefeated || 0) >= 100,
          unlockProgress: (meta) => `Destroy 100 cards (${meta.totalEnemyCardsDefeated || 0}/100)` },
    { id: 'welder_cat', name: 'Welder Cat', type: ELEMENTS.FIRE, damage: 2, hp: 2, cost: 3, price: 40, 
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              let myIdx = ctx.ownerLanes.indexOf(card);
              let adj = [];
              if(myIdx > 0 && ctx.ownerLanes[myIdx-1]) adj.push(myIdx-1);
              if(myIdx < 3 && ctx.ownerLanes[myIdx+1]) adj.push(myIdx+1);
              adj.forEach(idx => {
                  let victim = ctx.ownerLanes[idx];
                  card.damage += victim.damage;
                  card.hp += victim.hp;
                  victim.hp = 0;
                  let prefix = (ctx.owner === player) ? 'player-card-' : 'enemy-card-';
                  if (typeof showBloodEffect === 'function') showBloodEffect(`${prefix}${idx}`);
              });
          } }, 
          unlockCondition: (meta) => meta.hasControlled4FireCats === true,
          unlockProgress: (meta) => `Control 4 fire type cats simultaneously (${meta.hasControlled4FireCats ? 'YES' : 'NO'})` },

    // WATER
    { id: 'catlet', name: 'Catlet', type: ELEMENTS.WATER, damage: 2, hp: 2, cost: 1, price: 10, ability: null, unlocked: true },
    { id: 'catnami', name: 'Catnami', type: ELEMENTS.WATER, damage: 3, hp: 3, cost: 3, price: 30,
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              let isPlayer = (ctx.owner === player);
              for(let i=0; i<4; i++) {
                  if (ctx.ownerLanes[i] && ctx.ownerLanes[i] !== card) {
                      ctx.ownerLanes[i].hp = 0;
                      let myPrefix = isPlayer ? 'player-card-' : 'enemy-card-';
                      if (typeof showBloodEffect === 'function') showBloodEffect(`${myPrefix}${i}`);
                  }
                  if (ctx.opponentLanes[i]) {
                      ctx.opponentLanes[i].hp = 0;
                      let targetPrefix = isPlayer ? 'enemy-card-' : 'player-card-';
                      if (typeof showBloodEffect === 'function') showBloodEffect(`${targetPrefix}${i}`);
                  }
              }
          } }, unlocked: true },
   { id: 'clout', name: 'Clout', type: ELEMENTS.WATER, damage: 2, hp: 3, cost: 3, price: 25,
         ability: { timing: 'onPlay', effect: (card, ctx) => {
             let isPlayer = (ctx.owner === player);
             let targetPrefix = isPlayer ? 'enemy-card-' : 'player-card-';
             let myPrefix = isPlayer ? 'player-card-' : 'enemy-card-';
             let myIndex = ctx.ownerLanes.indexOf(card);
             let myEl = document.getElementById(`${myPrefix}${myIndex}`);
             if (myEl) {
                 myEl.classList.remove('anim-place-card');
                 void myEl.offsetWidth;
                 myEl.classList.add(isPlayer ? 'anim-player-attack' : 'anim-enemy-attack');
                 if (typeof SoundManager !== 'undefined') SoundManager.playHit();
             }
             for(let i=0; i<4; i++) {
                 if (ctx.opponentLanes[i]) {
                     ctx.opponentLanes[i].hp -= 2;
                     let targetId = `${targetPrefix}${i}`;
                     let targetEl = document.getElementById(targetId);
                     if (targetEl) {
                         targetEl.classList.remove('anim-shake');
                         void targetEl.offsetWidth;
                         targetEl.classList.add('anim-shake');
                         if (typeof showBloodEffect === 'function') showBloodEffect(targetId);
                     }
                 }
             }
         } }, unlocked: true },
    { id: 'ice cube', name: 'Ice Cube', type: ELEMENTS.WATER, damage: 1, hp: 3, cost: 2, price: 20,
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              for(let i=0; i<4; i++) {
                  if (ctx.opponentLanes[i] && !ctx.opponentLanes[i].frozen) {
                      ctx.opponentLanes[i].frozen = true;
                      if (typeof addGlobalCardsFrozen === 'function') addGlobalCardsFrozen(1);
                  }
              }
          } }, unlocked: true },
    { id: 'cat_of_water', name: 'Cat of Water', type: ELEMENTS.WATER, damage: 3, hp: 3, cost: 2, price: 25, ability: null, 
          unlockCondition: (meta) => (meta.cardsPlayed['catlet'] || 0) >= 20,
          unlockProgress: (meta) => `Play 20 Catlet cards (${meta.cardsPlayed['catlet'] || 0}/20)` },
    { id: 'catream', name: 'Catream', type: ELEMENTS.WATER, damage: 2, hp: 3, cost: 1, price: 25,
          ability: { timing: 'onDeath', effect: (card, ctx) => {
              let myIdx = ctx.ownerLanes.indexOf(card);
              if(ctx.opponentLanes[myIdx]) {
                  ctx.opponentLanes[myIdx].hp += 2;
                  let targetPrefix = (ctx.owner === player) ? 'enemy-card-' : 'player-card-';
                  if (typeof showHealAnimation === 'function') showHealAnimation(`${targetPrefix}${myIdx}`);
              }
          } }, 
          unlockCondition: (meta) => (meta.totalHpGained || 0) >= 500,
          unlockProgress: (meta) => `Gain 500 hp (${meta.totalHpGained || 0}/500)` },
    { id: 'milk_cat', name: 'Milk Cat', type: ELEMENTS.WATER, damage: 2, hp: 2, cost: 2, price: 30,
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              for(let i=0; i<4; i++) {
                  if(ctx.ownerLanes[i] && ctx.ownerLanes[i] !== card) {
                      ctx.ownerLanes[i].hp += 2;
                      let prefix = (ctx.owner === player) ? 'player-card-' : 'enemy-card-';
                      if (typeof showHealAnimation === 'function') showHealAnimation(`${prefix}${i}`);
                  }
              }
          } }, 
          unlockCondition: (meta) => meta.bossesDefeated.includes('water'),
          unlockProgress: (meta) => `Defeat the water boss` },

    // NATURE
    { id: 'catus', name: 'Catus', type: ELEMENTS.NATURE, damage: 1, hp: 6, cost: 3, price: 25,
      ability: { timing: 'onAttack', effect: (card, ctx) => {
          if (ctx.target) ctx.target.hp = -999;
      } }, unlocked: true },
    { id: 'clower', name: 'Clower', type: ELEMENTS.NATURE, damage: 1, hp: 4, cost: 2, price: 18,
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              ctx.owner.hp += 5;
              if (typeof addGlobalHp === 'function') addGlobalHp(5);
          } }, unlocked: true },
    { id: 'leaf cat', name: 'Leaf Cat', type: ELEMENTS.NATURE, damage: 1, hp: 3, cost: 1, price: 10, ability: null, unlocked: true },
    { id: 'tree cat', name: 'Tree Cat', type: ELEMENTS.NATURE, damage: 7, hp: 7, cost: 4, price: 15, ability: null, unlocked: true },
    { id: 'capple', name: 'Capple', type: ELEMENTS.NATURE, damage: 1, hp: 1, cost: 2, price: 30,
          ability: { timing: 'onPlay', effect: (card, ctx) => {
              let handCount = (ctx.owner === player) ? player.hand.length : enemyHand.length;
              card.hp += handCount;
          } }, 
          unlockCondition: (meta) => (meta.cardsPlayed['leaf cat'] || 0) >= 20,
          unlockProgress: (meta) => `Play 20 Leaf cat cards (${meta.cardsPlayed['leaf cat'] || 0}/20)` },
    { id: 'plankat', name: 'Plankat', type: ELEMENTS.NATURE, damage: 2, hp: 5, cost: 3, price: 30, ability: null, 
          unlockCondition: (meta) => (meta.enemyCardsDestroyed['tree cat'] || 0) >= 10,
          unlockProgress: (meta) => `Destroy 10 Tree cat cards (${meta.enemyCardsDestroyed['tree cat'] || 0}/10)` },
    { id: 'shield_cat', name: 'Shield Cat', type: ELEMENTS.NATURE, damage: 1, hp: 8, cost: 3, price: 40, provoke: true, ability: null, 
          unlockCondition: (meta) => (meta.totalDamageReceived || 0) >= 500,
          unlockProgress: (meta) => `Receive 500 points of damage (${meta.totalDamageReceived || 0}/500)` }
];

function getRandomCardFromCatalog() {
    let template = CARD_CATALOG[Math.floor(Math.random() * CARD_CATALOG.length)];
    return new Card(template);
}