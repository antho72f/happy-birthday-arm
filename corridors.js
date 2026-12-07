import { WALL_HEIGHT, DOOR_WIDTH } from "./config.js";
import { materials } from "./materials.js";
import { createBox } from "./box.js";

export function createCorridors(scene, collision) {
    createCorridor(scene, collision, -12, 0, true);
    createCorridor(scene, collision, 12, 0, true);
}

function createCorridor(scene, collision, x, z, horizontal) {
    const length = 4;

    if (horizontal) {
        createBox(scene, collision, {
            x,
            y: -0.25,
            z,
            width: length,
            height: 0.5,
            depth: DOOR_WIDTH,
            material: materials.floor,
            castShadow: false,
            solid: false,
        });

        createBox(scene, collision, {
            x,
            y: WALL_HEIGHT + 0.1,
            z,
            width: length,
            height: 0.2,
            depth: DOOR_WIDTH,
            material: materials.ceiling,
            castShadow: false,
            solid: false,
        });

        createBox(scene, collision, {
            x,
            y: WALL_HEIGHT / 2,
            z: z - DOOR_WIDTH / 2,
            width: length,
            height: WALL_HEIGHT,
            depth: 0.4,
            material: materials.walls,
        });
        createBox(scene, collision, {
            x,
            y: WALL_HEIGHT / 2,
            z: z + DOOR_WIDTH / 2,
            width: length,
            height: WALL_HEIGHT,
            depth: 0.4,
            material: materials.walls,
        });
    } else {
        createBox(scene, collision, {
            x,
            y: -0.25,
            z,
            width: DOOR_WIDTH,
            height: 0.5,
            depth: length,
            material: materials.floor,
            castShadow: false,
            solid: false,
        });

        createBox(scene, collision, {
            x: x - DOOR_WIDTH / 2,
            y: WALL_HEIGHT / 2,
            z,
            width: 0.4,
            height: WALL_HEIGHT,
            depth: length,
            material: materials.walls,
        });
        createBox(scene, collision, {
            x: x + DOOR_WIDTH / 2,
            y: WALL_HEIGHT / 2,
            z,
            width: 0.4,
            height: WALL_HEIGHT,
            depth: length,
            material: materials.walls,
        });
    }
}
