import * as THREE from "three";
import { PLAYER_START } from "./config.js";

export function createPlayer(scene) {
    const player = new THREE.Group();
    player.position.set(PLAYER_START.x, 0, PLAYER_START.z);
    scene.add(player);

    const auraLight = new THREE.PointLight("#d8c58a", 1.3, 5.5, 1.8);
    auraLight.position.y = 1.4;
    auraLight.castShadow = true;
    auraLight.shadow.mapSize.set(512, 512);
    auraLight.shadow.bias = -0.001;
    player.add(auraLight);

    return { player, auraLight };
}
