import * as THREE from "three";
import { createBox } from "../box.js";
import { WALL_HEIGHT } from "../config.js";

export function addRoom0Decor(scene, collision, room) {
    const { x, z } = room;
    const wood = new THREE.MeshStandardMaterial({
        color: "#494332",
        roughness: 0.96,
    });
    const darkWood = new THREE.MeshStandardMaterial({
        color: "#302d23",
        roughness: 1,
    });
    const metal = new THREE.MeshStandardMaterial({
        color: "#4b493c",
        metalness: 0.28,
        roughness: 0.85,
    });

    const solidBox = (cx, cy, cz, width, height, depth, material) =>
        createBox(scene, collision, {
            x: cx,
            y: cy,
            z: cz,
            width,
            height,
            depth,
            material,
        });

    solidBox(x - 5.2, 0.82, z - 7.3, 3.4, 0.16, 1.35, wood);
    for (const dx of [-1.45, 1.45]) {
        for (const dz of [-0.5, 0.5]) {
            solidBox(x - 5.2 + dx, 0.4, z - 7.3 + dz, 0.12, 0.8, 0.12, darkWood);
        }
    }
    solidBox(x - 5.2, 0.58, z - 6.58, 1.1, 0.36, 0.08, darkWood);
    solidBox(x - 5.2, 0.56, z - 6.51, 0.12, 0.035, 0.035, metal);
    const deskX = x - 5.2;
    const deskZ = z - 7.3;
    const updateWallScreen = addWallScreen(scene, deskX, z - 9.68);
    addDeskComputer(scene, deskX, deskZ);
    addWhiteboard(scene, x);
    addUpsideDownBed(scene, x + 4, z + 3);

    const labelMaterial = new THREE.MeshBasicMaterial({
        map: createMovingLabelTexture(),
        side: THREE.DoubleSide,
    });
    const boxMaterials = ["#9a805a", "#ad936b", "#8e7655", "#a88d63"].map(
        (color) => new THREE.MeshStandardMaterial({ color, roughness: 1 }),
    );
    addMovingBox(
        scene,
        collision,
        x - 7.2,
        0,
        z - 6.1,
        1.0,
        0.86,
        0.9,
        boxMaterials[0],
        labelMaterial,
    );
    addMovingBox(
        scene,
        collision,
        x - 7.0,
        0.86,
        z - 6.15,
        0.72,
        0.7,
        0.68,
        boxMaterials[1],
        labelMaterial,
    );
    addMovingBox(
        scene,
        collision,
        x + 3.2,
        0,
        z - 6.4,
        0.95,
        0.9,
        0.85,
        boxMaterials[2],
        labelMaterial,
    );
    addMovingBox(
        scene,
        collision,
        x + 3.15,
        0.9,
        z - 6.35,
        0.68,
        0.72,
        0.66,
        boxMaterials[3],
        labelMaterial,
    );

    const signCanvas = document.createElement("canvas");
    signCanvas.width = 512;
    signCanvas.height = 256;
    const signContext = signCanvas.getContext("2d");
    signContext.fillStyle = "#41433d";
    signContext.fillRect(0, 0, 512, 256);
    signContext.strokeStyle = "#888776";
    signContext.lineWidth = 5;
    signContext.strokeRect(12, 12, 488, 232);
    signContext.fillStyle = "#d1cebd";
    signContext.font = "bold 35px monospace";
    signContext.fillText("ARCHIVO  /  NIVEL 00", 36, 82);
    signContext.font = "24px monospace";
    signContext.fillStyle = "#a8ad97";
    signContext.fillText("SI OYES TU NOMBRE, NO CONTESTES", 36, 137);
    signContext.fillText("EL TURNO TERMINO HACE MUCHO", 36, 184);
    const signTexture = new THREE.CanvasTexture(signCanvas);
    signTexture.colorSpace = THREE.SRGBColorSpace;
    const warning = new THREE.Mesh(
        new THREE.PlaneGeometry(1.95, 0.98),
        new THREE.MeshBasicMaterial({ map: signTexture, side: THREE.DoubleSide }),
    );
    warning.position.set(x + 9.73, 2.7, z - 5.3);
    warning.rotation.y = -Math.PI / 2;
    scene.add(warning);

    const ventFrame = new THREE.MeshStandardMaterial({
        color: "#494a44",
        metalness: 0.35,
        roughness: 0.85,
    });
    const vent = new THREE.Group();
    vent.position.set(x + 9.71, 3.7, z + 5.2);
    vent.rotation.y = -Math.PI / 2;
    const ventBacking = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 0.82, 0.08),
        ventFrame,
    );
    vent.add(ventBacking);
    for (let i = 0; i < 7; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.045, 0.1), metal);
        slat.position.y = -0.29 + i * 0.095;
        slat.position.z = 0.05;
        vent.add(slat);
    }
    scene.add(vent);

    solidBox(x - 8.15, 1.05, z + 4.8, 1.35, 2.1, 1.5, metal);
    for (const y of [0.55, 1.05, 1.55]) {
        solidBox(x - 7.45, y, z + 4.8, 0.035, 0.38, 1.32, darkWood);
    }
    solidBox(x - 2.4, 0.48, z - 4.8, 0.72, 0.12, 0.72, darkWood);
    solidBox(x - 2.4, 0.97, z - 5.12, 0.72, 0.9, 0.12, wood);
    for (const dx of [-0.27, 0.27]) {
        for (const dz of [-0.27, 0.27]) {
            solidBox(x - 2.4 + dx, 0.23, z - 4.8 + dz, 0.07, 0.46, 0.07, darkWood);
        }
    }

    for (const y of [0.22, 1.02, 1.82]) {
        solidBox(x + 5.3, y, z + 8.7, 2.6, 0.12, 0.46, metal);
    }
    for (const dx of [-1.22, 1.22]) {
        solidBox(x + 5.3 + dx, 1.08, z + 8.7, 0.1, 2.1, 0.48, metal);
    }
    solidBox(x + 4.75, 0.48, z + 7.9, 0.78, 0.92, 0.72, wood);
    solidBox(x + 5.65, 0.36, z + 7.7, 0.64, 0.68, 0.6, darkWood);
    solidBox(x - 5.9, 0.32, z + 6.8, 0.82, 0.64, 0.72, wood);
    solidBox(x - 5.65, 0.92, z + 6.75, 0.56, 0.56, 0.58, darkWood);

    const stainMaterial = new THREE.MeshBasicMaterial({
        color: "#655b3b",
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
    });
    for (const [dx, y, radius] of [
        [-7.5, 1.5, 0.65],
        [-4.6, 3.4, 0.42],
        [2.8, 1.1, 0.55],
        [6.8, 3.1, 0.7],
    ]) {
        const stain = new THREE.Mesh(
            new THREE.CircleGeometry(radius, 24),
            stainMaterial,
        );
        stain.position.set(x + dx, y, z - 9.735);
        scene.add(stain);
    }

    const peelMaterial = new THREE.MeshStandardMaterial({
        color: "#98885a",
        roughness: 1,
        side: THREE.DoubleSide,
    });
    for (const [dx, y, width, height] of [
        [-1.6, 3.6, 0.42, 1.1],
        [4.1, 1.8, 0.3, 1.4],
    ]) {
        const peel = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            peelMaterial,
        );
        peel.position.set(x + dx, y, z - 9.72);
        peel.rotation.z = dx < 0 ? 0.08 : -0.12;
        scene.add(peel);
    }

    const conduit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 11, 8),
        new THREE.MeshStandardMaterial({
            color: "#625a43",
            metalness: 0.35,
            roughness: 0.8,
        }),
    );
    conduit.rotation.x = Math.PI / 2;
    conduit.position.set(x - 9.2, WALL_HEIGHT - 0.38, z - 2.8);
    scene.add(conduit);

    const hangingCord = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 1.05, 6),
        new THREE.MeshStandardMaterial({ color: "#383a34", roughness: 1 }),
    );
    hangingCord.position.set(x + 6.4, WALL_HEIGHT - 0.58, z + 1.8);
    scene.add(hangingCord);
    const deadTube = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.09, 0.16),
        new THREE.MeshStandardMaterial({
            color: "#77766b",
            emissive: "#3e4136",
            emissiveIntensity: 0.12,
        }),
    );
    deadTube.position.set(x + 6.4, WALL_HEIGHT - 1.12, z + 1.8);
    scene.add(deadTube);

    const floorStain = new THREE.Mesh(
        new THREE.CircleGeometry(1.25, 40),
        new THREE.MeshBasicMaterial({
            color: "#444740",
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
        }),
    );
    floorStain.rotation.x = -Math.PI / 2;
    floorStain.scale.set(1.5, 0.62, 1);
    floorStain.position.set(x + 1.8, 0.008, z + 7);
    scene.add(floorStain);

    return updateWallScreen;
}

function addWallScreen(scene, x, z) {
    const y = 3.05;
    const casing = new THREE.MeshStandardMaterial({
        color: "#292f32",
        roughness: 0.7,
    });
    const bezelMaterial = new THREE.MeshStandardMaterial({
        color: "#101517",
        roughness: 0.4,
    });
    const { texture, update } = createInterferenceTexture();

    const body = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.35, 0.12), casing);
    body.position.set(x, y, z);
    scene.add(body);

    const bezel = new THREE.Mesh(
        new THREE.BoxGeometry(3.72, 2.17, 0.035),
        bezelMaterial,
    );
    bezel.position.set(x, y, z + 0.073);
    scene.add(bezel);

    const screen = new THREE.Mesh(
        new THREE.PlaneGeometry(3.58, 2.03),
        new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }),
    );
    screen.position.set(x, y, z + 0.094);
    scene.add(screen);

    const statusLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 8, 6),
        new THREE.MeshBasicMaterial({ color: "#58b9c9" }),
    );
    statusLight.position.set(x + 1.77, y - 1.09, z + 0.096);
    scene.add(statusLight);
    return update;
}

function addDeskComputer(scene, deskX, deskZ) {
    const caseMaterial = new THREE.MeshStandardMaterial({
        color: "#343a3b",
        roughness: 0.7,
    });
    const monitorX = deskX - 0.68;
    const monitorZ = deskZ - 0.14;
    const monitorBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.08, 0.76, 0.08),
        caseMaterial,
    );
    monitorBody.position.set(monitorX, 1.46, monitorZ);
    scene.add(monitorBody);

    const terminalTexture = createTerminalTexture();
    const monitorScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(0.96, 0.64),
        new THREE.MeshBasicMaterial({
            map: terminalTexture,
            side: THREE.DoubleSide,
        }),
    );
    monitorScreen.position.set(monitorX, 1.47, monitorZ + 0.043);
    scene.add(monitorScreen);

    const monitorStand = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.22, 0.08),
        caseMaterial,
    );
    monitorStand.position.set(monitorX, 1.04, monitorZ - 0.02);
    scene.add(monitorStand);
    const monitorBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.045, 0.2),
        caseMaterial,
    );
    monitorBase.position.set(monitorX, 0.93, monitorZ - 0.02);
    scene.add(monitorBase);

    const keyboard = new THREE.Mesh(
        new THREE.BoxGeometry(0.82, 0.045, 0.22),
        new THREE.MeshStandardMaterial({ color: "#252a2b", roughness: 0.72 }),
    );
    keyboard.position.set(monitorX, 0.94, deskZ + 0.42);
    scene.add(keyboard);

    const mouse = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 12, 8),
        new THREE.MeshStandardMaterial({ color: "#252a2b", roughness: 0.6 }),
    );
    mouse.scale.set(0.75, 0.42, 1.2);
    mouse.position.set(deskX - 0.05, 0.98, deskZ + 0.42);
    scene.add(mouse);

    const towerX = deskX + 1.15;
    const towerZ = deskZ - 0.04;
    const tower = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.78, 0.56),
        caseMaterial,
    );
    tower.position.set(towerX, 1.31, towerZ);
    scene.add(tower);

    const towerFront = new THREE.Mesh(
        new THREE.BoxGeometry(0.31, 0.65, 0.02),
        new THREE.MeshStandardMaterial({ color: "#1b2021", roughness: 0.52 }),
    );
    towerFront.position.set(towerX, 1.31, towerZ + 0.291);
    scene.add(towerFront);
    for (let i = 0; i < 5; i++) {
        const vent = new THREE.Mesh(
            new THREE.BoxGeometry(0.19, 0.012, 0.008),
            new THREE.MeshBasicMaterial({ color: "#596263" }),
        );
        vent.position.set(towerX, 1.5 - i * 0.045, towerZ + 0.303);
        scene.add(vent);
    }

    const towerLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.018, 8, 6),
        new THREE.MeshBasicMaterial({ color: "#55b6cf" }),
    );
    towerLight.position.set(towerX + 0.09, 1.04, towerZ + 0.304);
    scene.add(towerLight);

    const consoleX = deskX + 0.18;
    const consoleZ = deskZ - 0.04;
    const gameConsole = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.12, 0.48),
        new THREE.MeshStandardMaterial({ color: "#747875", roughness: 0.62 }),
    );
    gameConsole.position.set(consoleX, 0.98, consoleZ);
    scene.add(gameConsole);

    const consoleSlot = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.012, 0.01),
        new THREE.MeshBasicMaterial({ color: "#202525" }),
    );
    consoleSlot.position.set(consoleX, 1.045, consoleZ + 0.245);
    scene.add(consoleSlot);

    const controllerX = consoleX + 0.02;
    const controllerZ = deskZ + 0.43;
    const controller = new THREE.Mesh(
        new THREE.BoxGeometry(0.44, 0.08, 0.22),
        new THREE.MeshStandardMaterial({ color: "#303638", roughness: 0.62 }),
    );
    controller.position.set(controllerX, 0.98, controllerZ);
    scene.add(controller);

    const buttonMaterial = new THREE.MeshBasicMaterial({ color: "#77b4bd" });
    for (const [offsetX, offsetZ] of [
        [-0.1, 0],
        [0.11, -0.03],
        [0.15, 0.025],
    ]) {
        const button = new THREE.Mesh(
            new THREE.SphereGeometry(0.02, 8, 6),
            buttonMaterial,
        );
        button.position.set(controllerX + offsetX, 1.027, controllerZ + offsetZ);
        scene.add(button);
    }
}

function addWhiteboard(scene, roomX) {
    const group = new THREE.Group();
    group.position.set(roomX - 9.63, 2.65, 0);
    group.rotation.y = Math.PI / 2;

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(2.9, 1.9, 0.12),
        new THREE.MeshStandardMaterial({
            color: "#3e4543",
            metalness: 0.3,
            roughness: 0.78,
        }),
    );
    group.add(frame);

    const surface = new THREE.Mesh(
        new THREE.PlaneGeometry(2.68, 1.68),
        new THREE.MeshBasicMaterial({
            map: createWhiteboardTexture(),
            side: THREE.DoubleSide,
        }),
    );
    surface.position.z = 0.066;
    group.add(surface);
    scene.add(group);
}

function createWhiteboardTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 480;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No se pudo dibujar la pizarra.");

    context.fillStyle = "#d7d8ce";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#4d5955";
    context.fillRect(0, 0, canvas.width, 48);
    context.fillStyle = "#e2e4d8";
    context.font = "bold 22px monospace";
    context.fillText("NOTAS  /  TURNO DE NOCHE", 28, 32);

    context.fillStyle = "#d6c98a";
    context.fillRect(34, 76, 425, 218);
    context.fillStyle = "#36372e";
    context.font = "bold 36px monospace";
    context.fillText("19 DE DICIEMBRE", 58, 126);
    context.font = "24px monospace";
    context.fillText("Si escuchas pasos", 58, 174);
    context.fillText("sobre el techo,", 58, 208);
    context.fillText("no mires hacia arriba.", 58, 242);

    context.fillStyle = "#a8b7ae";
    context.fillRect(488, 98, 244, 170);
    context.fillStyle = "#333b37";
    context.font = "bold 24px monospace";
    context.fillText("RECUERDA:", 506, 141);
    context.font = "20px monospace";
    context.fillText("la puerta", 506, 181);
    context.fillText("no estaba ahi", 506, 211);
    context.fillText("ayer.", 506, 241);

    context.strokeStyle = "#8d4e42";
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(50, 340);
    context.lineTo(694, 370);
    context.stroke();
    context.fillStyle = "#594a3c";
    context.font = "italic 24px Georgia, serif";
    context.fillText("Alguien sigue contando los dias.", 96, 430);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function addUpsideDownBed(scene, x, z) {
    const frameMaterial = new THREE.MeshStandardMaterial({
        color: "#443d31",
        roughness: 0.9,
    });
    const mattressMaterial = new THREE.MeshStandardMaterial({
        color: "#b7b2a1",
        roughness: 1,
    });
    const mattress = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.28, 1.9),
        mattressMaterial,
    );
    mattress.position.set(x, 4.66, z);
    scene.add(mattress);

    const bedBase = new THREE.Mesh(
        new THREE.BoxGeometry(3.35, 0.16, 2.05),
        frameMaterial,
    );
    bedBase.position.set(x, 4.43, z);
    scene.add(bedBase);

    for (const dx of [-1.42, 1.42]) {
        for (const dz of [-0.82, 0.82]) {
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(0.055, 0.075, 0.46, 8),
                frameMaterial,
            );
            leg.position.set(x + dx, 4.77, z + dz);
            scene.add(leg);
        }
    }

    const hangingBlanket = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.52, 0.035),
        new THREE.MeshStandardMaterial({
            color: "#777d72",
            roughness: 1,
            side: THREE.DoubleSide,
        }),
    );
    hangingBlanket.position.set(x + 0.35, 4.05, z + 0.99);
    scene.add(hangingBlanket);
}

function createTerminalTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 256;
    const context = canvas.getContext("2d");
    if (!context)
        throw new Error("No se pudo dibujar el monitor del escritorio.");

    context.fillStyle = "#07100d";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#83b39a";
    context.font = "bold 20px monospace";
    context.fillText("ARCHIVO LOCAL", 18, 34);
    context.font = "15px monospace";
    context.fillText("RECUPERANDO SESION...", 18, 78);
    context.fillText("FECHA: 19 / 12", 18, 112);
    context.fillText("USUARIO: DESCONOCIDO", 18, 146);
    context.fillText("NO CIERRES ESTA VENTANA", 18, 206);
    context.fillStyle = "#557762";
    context.fillRect(18, 224, 214, 4);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function createInterferenceTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 320;
    const context = canvas.getContext("2d");
    if (!context)
        throw new Error("No se pudo dibujar la interferencia de la pantalla.");

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    let lastUpdate = -Infinity;

    const update = (elapsed) => {
        if (elapsed - lastUpdate < 0.08) return;
        lastUpdate = elapsed;

        context.fillStyle = "#080d10";
        context.fillRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < 2200; i++) {
            const shade = 95 + Math.random() * 160;
            context.fillStyle = `rgba(${shade - 12}, ${shade}, ${shade + 8}, ${0.08 + Math.random() * 0.32})`;
            context.fillRect(
                Math.random() * canvas.width,
                Math.random() * canvas.height,
                1 + Math.random() * 3,
                1,
            );
        }

        context.fillStyle = "rgba(115, 173, 180, 0.16)";
        const bandY = (elapsed * 115) % canvas.height;
        context.fillRect(0, bandY, canvas.width, 8);
        context.fillStyle = "rgba(0, 0, 0, 0.3)";
        for (let y = 0; y < canvas.height; y += 4)
            context.fillRect(0, y, canvas.width, 1);

        context.fillStyle = "#c0d0cc";
        context.font = "bold 34px monospace";
        context.textAlign = "center";
        context.shadowColor = "#71a2a3";
        context.shadowBlur = 10;
        context.fillText("SIN SEÑAL", 256, 176);
        context.shadowBlur = 0;
        context.font = "16px monospace";
        context.textAlign = "left";
        context.fillText("HDMI 1  /  SIN ENTRADA", 24, 34);
        texture.needsUpdate = true;
    };

    update(0);
    return { texture, update };
}

function createMovingLabelTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 96;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No se pudo dibujar la etiqueta de mudanza.");

    context.fillStyle = "#d7c8a7";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#594b35";
    context.lineWidth = 6;
    context.strokeRect(5, 5, canvas.width - 10, canvas.height - 10);
    context.fillStyle = "#40382b";
    context.font = "bold 30px monospace";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("MUDANZA", canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function addMovingBox(
    scene,
    collision,
    x,
    baseY,
    z,
    width,
    height,
    depth,
    material,
    labelMaterial,
) {
    const box = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material,
    );
    box.position.set(x, baseY + height / 2, z);
    box.castShadow = true;
    box.receiveShadow = true;
    scene.add(box);
    collision.register(box, true);

    const tapeMaterial = new THREE.MeshStandardMaterial({
        color: "#c0a36f",
        roughness: 0.92,
    });
    const frontTape = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.09, height * 0.96, 0.012),
        tapeMaterial,
    );
    frontTape.position.set(x, baseY + height / 2, z + depth / 2 + 0.008);
    scene.add(frontTape);

    const topTape = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.09, 0.012, depth * 0.96),
        tapeMaterial,
    );
    topTape.position.set(x, baseY + height + 0.008, z);
    scene.add(topTape);

    const label = new THREE.Mesh(
        new THREE.PlaneGeometry(
            Math.min(0.42, width * 0.62),
            Math.min(0.18, height * 0.32),
        ),
        labelMaterial,
    );
    label.position.set(
        x + width * 0.16,
        baseY + height * 0.56,
        z + depth / 2 + 0.016,
    );
    scene.add(label);
}
