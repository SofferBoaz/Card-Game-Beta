// Card game Alpha/js/models/Card.js
class Card {
    constructor(config) {
        this.id = config.id;
        this.name = config.name;
        this.type = config.type;
        this.damage = config.damage;
        this.hp = config.hp;
        this.cost = config.cost;
        this.price = config.price;
        this.ability = config.ability || null;
        this.frozen = false;
        this.provoke = config.provoke || false;
        this.justPlaced = false;
    }

    triggerAbility(timing, context) {
        if (this.ability && this.ability.timing === timing) {
            this.ability.effect(this, context);
        }
    }
}