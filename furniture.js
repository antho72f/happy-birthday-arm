import { materials } from './materials.js';
import { createBox } from './box.js';

export function createFurniture(scene, collision, room) {
    const { x, z, id } = room;

    if (id === 0) {
        createBox(scene, collision, { x: x - 5, y: 0.6, z: z + 4, width: 3, height: 1.2, depth: 2, material: materials.furniture });
        createBox(scene, collision, { x: x + 5, y: 0.4, z: z - 4, width: 2, height: 0.8, depth: 2, material: materials.furniture });
    }

    if (id === 1) {
        for (let i = 0; i < 3; i++) {
            createBox(scene, collision, {
                x: x - 6 + i * 6, y: 1, z: z + 5,
                width: 2, height: 2, depth: 1.5,
                material: materials.furniture
            });
        }
    }

    if (id === 2) {
        createBox(scene, collision, { x: x - 5, y: 0.7, z: z - 4, width: 4, height: 1.4, depth: 3, material: materials.furniture });
        createBox(scene, collision, { x: x + 5, y: 0.5, z: z + 4, width: 3, height: 1,   depth: 3, material: materials.darkWall });
    }

    if (id === 3) {
        createBox(scene, collision, { x: x - 5, y: 1, z: z - 5, width: 3, height: 2, depth: 3, material: materials.darkWall });
        createBox(scene, collision, { x: x + 5, y: 1, z: z + 5, width: 3, height: 2, depth: 3, material: materials.darkWall });
    }
}