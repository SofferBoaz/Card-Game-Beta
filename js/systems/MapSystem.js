// Global state is now in Globals.js
// mapGrid = {};
// currentRoom = null;

// The Y-Coordinates for the Boss Barriers
const BOSS_LEVELS = {
    '-7': 'leaf',
    '-14': 'water',
    '-21': 'fire'
};

function initMap() {
    if (loadRun()) return;

    let startRoom = new Room(0, 0, 'start');
    startRoom.completed = true;
    startRoom.enterable = false;
    mapGrid["0,0"] = startRoom;
    currentRoom = startRoom;
    generateNextRooms(currentRoom);
}
function generateNextRooms(room) {
    let allowedDirs = [ {dx: 0, dy: -1}, {dx: 1, dy: 0}, {dx: -1, dy: 0} ];

    let nextY = room.y - 1;
    let isNextRowBoss = BOSS_LEVELS[`${nextY}`] !== undefined;
    let isCurrentRowBoss = BOSS_LEVELS[`${room.y}`] !== undefined;

    // 1. Prevent sideways movement into AND out of a boss room!
    if (isNextRowBoss || isCurrentRowBoss) {
        allowedDirs = [ {dx: 0, dy: -1} ]; // Force straight up
    } else if (room.x < 0) {
        allowedDirs = [ {dx: 0, dy: -1}, {dx: -1, dy: 0} ];
    } else if (room.x > 0) {
        allowedDirs = [ {dx: 0, dy: -1}, {dx: 1, dy: 0} ];
    }

    // 2. Destroy any Boss tiles on the next row that are NOT directly above the player
    if (isNextRowBoss) {
        for (let key in mapGrid) {
            if (mapGrid[key].y === nextY && mapGrid[key].x !== room.x) {
                delete mapGrid[key];
            }
        }
    }

    // 3. Destroy any duplicate Boss tiles on the current row just to be completely safe
    if (isCurrentRowBoss) {
        for (let key in mapGrid) {
            if (mapGrid[key].y === room.y && mapGrid[key].x !== room.x) {
                delete mapGrid[key];
            }
        }
    }

    let availableSpots = [];
    for (let dir of allowedDirs) {
        let nx = room.x + dir.dx;
        let ny = room.y + dir.dy;
        if (!mapGrid[`${nx},${ny}`]) availableSpots.push({x: nx, y: ny});
    }

    availableSpots.sort(() => Math.random() - 0.5);

    // Boss rooms always spawn 1 option. Other rooms spawn 1-3.
    let numRooms = (isNextRowBoss || isCurrentRowBoss) ? availableSpots.length : Math.min(availableSpots.length, Math.floor(Math.random() * 3) + 1);

    const roomTypes = ['enemy', 'enemy', 'health', 'coins', 'shop', 'legendary', 'sacrifice'];

    for (let i = 0; i < numRooms; i++) {
        let spot = availableSpots[i];
        let type = BOSS_LEVELS[`${spot.y}`] ? `boss_${BOSS_LEVELS[`${spot.y}`]}` : roomTypes[Math.floor(Math.random() * roomTypes.length)];

        let newRoom = new Room(spot.x, spot.y, type);
        mapGrid[`${spot.x},${spot.y}`] = newRoom;

        if (!room.doors) room.doors = [];
        room.doors.push(newRoom);
    }

    saveRun();
}

function attemptMove(x, y) {
     if (!currentRoom.completed) return false;
     let nextRoom = mapGrid[`${x},${y}`];
     if (!nextRoom || !nextRoom.enterable) return false;

     currentRoom = nextRoom;
     currentRoom.enterable = false;
     player.roomsCleared++;

     if (currentRoom.type === 'coins') {
         player.coins += 5;
         if (typeof SoundManager !== 'undefined') SoundManager.playBuy();
         currentRoom.completed = true;
     } else if (currentRoom.type === 'health') {
         player.hp += 5;
         if (typeof addGlobalHp === 'function') addGlobalHp(5);
         currentRoom.completed = true;
     } else if (currentRoom.type === 'enemy') {
         return 'BATTLE';
     } else if (currentRoom.type === 'legendary') {
         return 'LEGENDARY_BATTLE';
     } else if (currentRoom.type.startsWith('boss_')) {
         return currentRoom.type.toUpperCase(); // e.g., 'BOSS_LEAF'
     } else if (currentRoom.type === 'shop') {
         return 'SHOP';
     } else if (currentRoom.type === 'sacrifice') {
         return 'SACRIFICE';
     }

     generateNextRooms(currentRoom);
     return 'MAP';
}