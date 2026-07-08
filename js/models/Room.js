class Room {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.enterable = true;
        this.doors = [];
        this.completed = false;
    }
}