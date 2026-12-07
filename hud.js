export function createHud(rooms) {
    const element = document.getElementById('room-name');
    let currentRoom = -1;

    return {
        update(playerPos) {
            let closest = 0, closestDist = Infinity;
            rooms.forEach(room => {
                const d = Math.hypot(playerPos.x - room.x, playerPos.z - room.z);
                if (d < closestDist) { closestDist = d; closest = room.id; }
            });
            if (closest !== currentRoom) {
                currentRoom = closest;
                if (element) element.textContent = 'LEVEL 0 — ' + rooms[closest].name;
            }
        }
    };
}