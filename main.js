import * as THREE from "three";
import {
    UNDERWATER_FOG_COLOR,
    UNDERWATER_FOG_NEAR,
    UNDERWATER_FOG_FAR,
} from "./config.js";
import { createScene } from "./scene.js";
import { CollisionWorld } from "./collision.js";
import { createRooms, roomData } from "./rooms.js";
import { createCorridors } from "./corridors.js";
import { createPlayer } from "./player.js";
import { FirstPersonControls } from "./controls.js";
import { createHud } from "./hud.js";
import { createDecorations } from "./decorations/index.js";
import { isUnderwater } from "./decorations/pool.js";
import { animateParrots } from "./decorations/room1.js";
import { createFireworks } from "./fireworks.js";

const { scene, camera, renderer } = createScene();
const collision = new CollisionWorld();

const roomLights = createRooms(scene, collision);
createCorridors(scene, collision);

const { parrots, waterMeshes, birthdayCard, updateRoom0Screen } =
    createDecorations(scene, collision, roomData);
const fireworks = createFireworks();

const { player, auraLight } = createPlayer(scene);
const controls = new FirstPersonControls(camera, player, collision);
const hud = createHud(roomData);

const BASE_FOG = { color: "#656660", near: 9, far: 40 };
scene.fog.color.set(BASE_FOG.color);
scene.fog.near = BASE_FOG.near;
scene.fog.far = BASE_FOG.far;
scene.background.set(BASE_FOG.color);
let wasUnderwater = false;

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    fireworks.update(delta, t);

    controls.update(delta);
    hud.update(player.position);
    birthdayCard.update(player.position);
    updateRoom0Screen(t);

    roomLights.forEach(({ light, room, baseIntensity }) => {
        const flicker =
            0.94 +
            Math.sin(t * 2.1 + room.id * 2.7) * 0.035 +
            Math.sin(t * 8.3 + room.id) * 0.018;
        light.intensity = baseIntensity * flicker;
    });

    const under = isUnderwater(
        player.position.x,
        player.position.y,
        player.position.z,
    );

    if (under !== wasUnderwater) {
        const fogColor = under ? UNDERWATER_FOG_COLOR : BASE_FOG.color;

        scene.fog.color.set(fogColor);
        scene.fog.near = under ? UNDERWATER_FOG_NEAR : BASE_FOG.near;
        scene.fog.far = under ? UNDERWATER_FOG_FAR : BASE_FOG.far;
        scene.background.set(fogColor);

        wasUnderwater = under;
    }

    waterMeshes.forEach((mesh) => {
        mesh.position.y = -0.3 + Math.sin(t * 2) * 0.02;
    });

    animateParrots(parrots, t, player.position, delta);

    auraLight.intensity = 1.3 + Math.sin(t * 2.4) * 0.15;

    renderer.render(scene, camera);
}

document.getElementById("loading")?.classList.add("hidden");
animate();
