import * as THREE from "three";
import {
    ROOM_SIZE,
    WALL_HEIGHT,
    WALL_THICKNESS,
    DOOR_WIDTH,
    CEILING_HEIGHT,
} from "./config.js";
import { materials } from "./materials.js";
import { createBox } from "./box.js";

export const roomData = [
    {
        id: 0,
        name: "HABITACIÓN 01",
        x: -24,
        z: 0,
        color: "#c4c3bb",
        doors: ["right"],
    },
    {
        id: 1,
        name: "HABITACIÓN 02",
        x: 0,
        z: 0,
        color: "#c4c3bb",
        doors: ["left", "right"],
    },
    {
        id: 2,
        name: "HABITACIÓN 03",
        x: 24,
        z: 0,
        color: "#c4c3bb",
        doors: ["left"],
        floorHoles: [{ cx: 24, cz: 0, width: 8, depth: 8 }],
    },
    {
        id: 3,
        name: "HABITACIÓN 04",
        x: 48,
        z: 0,
        color: "#aaa9a1",
        doors: [],
        floorHoles: [{ cx: 48, cz: 0, width: 4, depth: 4 }],
    },
];

export function createRooms(scene, collision) {
    const roomLights = [];
    roomData.forEach((r) => createRoom(scene, collision, r, roomLights));
    return roomLights;
}

function createRoom(scene, collision, room, roomLights) {
    const { x, z, doors } = room;
    const half = ROOM_SIZE / 2;

    createFloor(scene, collision, room);

    createWallWithDoor(
        scene,
        collision,
        x,
        z - half,
        "horizontal",
        doors.includes("top"),
    );
    createWallWithDoor(
        scene,
        collision,
        x,
        z + half,
        "horizontal",
        doors.includes("bottom"),
    );
    createWallWithDoor(
        scene,
        collision,
        x - half,
        z,
        "vertical",
        doors.includes("left"),
    );
    createWallWithDoor(
        scene,
        collision,
        x + half,
        z,
        "vertical",
        doors.includes("right"),
    );

    createBox(scene, collision, {
        x,
        y: CEILING_HEIGHT + 0.1,
        z,
        width: ROOM_SIZE,
        height: 0.2,
        depth: ROOM_SIZE,
        material: materials.ceiling,
        castShadow: false,
        solid: false,
    });

    const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.14, 0.72),
        new THREE.MeshStandardMaterial({
            color: "#b5ae83",
            emissive: "#d8d09a",
            emissiveIntensity: 0.42,
            roughness: 0.8,
        }),
    );
    fixture.position.set(x, WALL_HEIGHT - 0.16, z);
    fixture.castShadow = false;
    fixture.receiveShadow = false;
    scene.add(fixture);

    const tubeMaterial = new THREE.MeshBasicMaterial({ color: "#eee8c2" });
    for (const offset of [-0.19, 0.19]) {
        const tube = new THREE.Mesh(
            new THREE.BoxGeometry(2.85, 0.035, 0.09),
            tubeMaterial,
        );
        tube.position.set(x, WALL_HEIGHT - 0.07, z + offset);
        scene.add(tube);
    }

    const light = new THREE.PointLight(0xffe5a0, 14, 24, 1.8);
    light.position.set(x, WALL_HEIGHT - 0.55, z);
    scene.add(light);
    roomLights.push({ light, room, baseIntensity: light.intensity });
}

function createFloor(scene, collision, room) {
    const { x, z, color, floorHoles } = room;
    const half = ROOM_SIZE / 2;
    const mat = materials.floor.clone();
    mat.color.set(color);

    if (!floorHoles || floorHoles.length === 0) {
        createBox(scene, collision, {
            x,
            y: -0.25,
            z,
            width: ROOM_SIZE,
            height: 0.5,
            depth: ROOM_SIZE,
            material: mat,
            castShadow: false,
            solid: false,
        });
        return;
    }

    const hole = floorHoles[0];
    const hx0 = hole.cx - hole.width / 2,
        hx1 = hole.cx + hole.width / 2;
    const hz0 = hole.cz - hole.depth / 2,
        hz1 = hole.cz + hole.depth / 2;
    const xMin = x - half,
        xMax = x + half;
    const zMin = z - half,
        zMax = z + half;

    if (hz0 > zMin)
        createBox(scene, collision, {
            x,
            y: -0.25,
            z: (zMin + hz0) / 2,
            width: ROOM_SIZE,
            height: 0.5,
            depth: hz0 - zMin,
            material: mat,
            castShadow: false,
            solid: false,
        });
    if (zMax > hz1)
        createBox(scene, collision, {
            x,
            y: -0.25,
            z: (hz1 + zMax) / 2,
            width: ROOM_SIZE,
            height: 0.5,
            depth: zMax - hz1,
            material: mat,
            castShadow: false,
            solid: false,
        });
    if (hx0 > xMin)
        createBox(scene, collision, {
            x: (xMin + hx0) / 2,
            y: -0.25,
            z: (hz0 + hz1) / 2,
            width: hx0 - xMin,
            height: 0.5,
            depth: hz1 - hz0,
            material: mat,
            castShadow: false,
            solid: false,
        });
    if (xMax > hx1)
        createBox(scene, collision, {
            x: (hx1 + xMax) / 2,
            y: -0.25,
            z: (hz0 + hz1) / 2,
            width: xMax - hx1,
            height: 0.5,
            depth: hz1 - hz0,
            material: mat,
            castShadow: false,
            solid: false,
        });
}

function createWallWithDoor(scene, collision, x, z, dir, hasDoor) {
    const h = WALL_HEIGHT;
    const addWall = (cx, cz, w, d) =>
        createBox(scene, collision, {
            x: cx,
            y: h / 2,
            z: cz,
            width: w,
            height: h,
            depth: d,
            material: materials.walls,
        });

    if (dir === "horizontal") {
        if (hasDoor) {
            const side = (ROOM_SIZE - DOOR_WIDTH) / 2;
            addWall(x - ROOM_SIZE / 2 + side / 2, z, side, WALL_THICKNESS);
            addWall(x + ROOM_SIZE / 2 - side / 2, z, side, WALL_THICKNESS);
        } else addWall(x, z, ROOM_SIZE, WALL_THICKNESS);
    } else {
        if (hasDoor) {
            const side = (ROOM_SIZE - DOOR_WIDTH) / 2;
            addWall(x, z - ROOM_SIZE / 2 + side / 2, WALL_THICKNESS, side);
            addWall(x, z + ROOM_SIZE / 2 - side / 2, WALL_THICKNESS, side);
        } else addWall(x, z, WALL_THICKNESS, ROOM_SIZE);
    }
}
