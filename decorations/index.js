import { addRoom0Decor } from "./room0.js";
import { addRoom1Decor } from "./room1.js";
import { createPool } from "./pool.js";
import { addRoom3Decor } from "./room3.js";

export function createDecorations(scene, collision, roomData) {
    scene.userData.collision = collision;

    const updateRoom0Screen = addRoom0Decor(scene, collision, roomData[0]);
    const parrots = addRoom1Decor(scene, collision, roomData[1]);
    const waterMeshes = createPool(scene, roomData);
    const birthdayCard = addRoom3Decor(scene, collision, roomData[3]);

    return { parrots, waterMeshes, birthdayCard, updateRoom0Screen };
}
