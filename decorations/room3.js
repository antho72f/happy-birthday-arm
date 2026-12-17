import * as THREE from "three";
import { WALL_HEIGHT } from "../config.js";
import { createBox } from "../box.js";

const PALETTE = {
    deepForest: "#17211c",
    forest: "#303c35",
    moss: "#455147",
    sage: "#707b69",
    paleMint: "#b7bdad",
    sickGreen: "#87916e",
    goldGreen: "#9b9473",
    emerald: "#506653",
};

const CARD_TEXT = {
    name: "Arm",
    cover: {
        title: "PARA TI",
        subtitle: "Feliz cumpleaños",
        footer: "Dejé una luz para ti",
    },
    inside: [
        "Amigo, me alegra mucho haberte conocido y haber tenido la oportunidad de compartir momentos contigo. Espero seguir formando parte de tu vida y que todavía nos queden muchas experiencias, historias y recuerdos por crear.",
        "Gracias por hacer más ligeros los caminos de quienes tenemos la dicha de compartir contigo. Ojalá este nuevo año de vida te devuelva, multiplicada, toda la energía que transmites a quienes te rodean.",
        "Y cuando el camino parezca infinito o los días se vuelvan difíciles, recuerda que no tienes que recorrerlo todo solo: siempre habrá alguien dispuesto a caminar a tu lado.",
        "Con todo mi cariño, te deseo un muy feliz cumpleaños.",
    ],
};

export function addRoom3Decor(scene, collision, room) {
    const { x, z } = room;
    addAbandonedStructure(scene, collision, room);
    addMysteriousBirthdayDetails(scene, room);
    addParrotPictures(scene, room);
    addNatillaPillow(scene, room);

    const inverted = new THREE.Group();
    inverted.position.set(x, WALL_HEIGHT, z);
    inverted.scale.y = -1;
    scene.add(inverted);

    const stairMat = new THREE.MeshStandardMaterial({
        color: PALETTE.forest,
        roughness: 0.9,
        side: THREE.DoubleSide,
    });
    const woodMat = new THREE.MeshStandardMaterial({
        color: PALETTE.deepForest,
        roughness: 0.95,
        side: THREE.DoubleSide,
    });
    const ironMat = new THREE.MeshStandardMaterial({
        color: "#05100a",
        roughness: 0.6,
        metalness: 0.7,
        side: THREE.DoubleSide,
    });

    buildStair(inverted, -6, -6, 8, stairMat, 0);
    buildStair(inverted, 6, -6, 8, stairMat, Math.PI);
    buildStair(inverted, -6, 6, 6, stairMat, Math.PI / 2);
    buildStair(inverted, 6, 6, 6, stairMat, -Math.PI / 2);
    buildStair(inverted, 0, 0, 10, ironMat, Math.PI / 4);

    addInvertedTable(inverted, -5, 4, woodMat);
    addInvertedTable(inverted, 6, -1, woodMat);
    addInvertedChair(inverted, -2, 6, woodMat);
    addInvertedChair(inverted, 3, -7, woodMat);

    const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.6, 16, 16),
        new THREE.MeshStandardMaterial({
            color: PALETTE.paleMint,
            emissive: PALETTE.sickGreen,
            emissiveIntensity: 1.2,
        }),
    );
    lamp.position.set(0, 3, 0);
    inverted.add(lamp);

    const lampLight = new THREE.PointLight(PALETTE.sickGreen, 3.5, 13);
    lampLight.position.set(x, WALL_HEIGHT - 3, z);
    scene.add(lampLight);

    inverted.updateMatrixWorld(true);
    inverted.traverse((o) => {
        if (o.isMesh) collision.register(o, true);
    });

    return createGreenBirthdayCorner(scene, collision, room);
}

function addAbandonedStructure(scene, collision, room) {
    const { x, z } = room;
    const concrete = new THREE.MeshStandardMaterial({
        color: "#555750",
        roughness: 1,
    });
    const pipeMaterial = new THREE.MeshStandardMaterial({
        color: "#494c46",
        metalness: 0.32,
        roughness: 0.86,
    });
    const stainMaterial = new THREE.MeshBasicMaterial({
        color: "#353832",
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
        side: THREE.DoubleSide,
    });

    for (const dx of [-8.7, 8.7]) {
        for (const dz of [-8.7, 8.7]) {
            createBox(scene, collision, {
                x: x + dx,
                y: WALL_HEIGHT / 2,
                z: z + dz,
                width: 0.48,
                height: WALL_HEIGHT,
                depth: 0.48,
                material: concrete,
            });
        }
    }

    for (const dz of [-8.7, 8.7]) {
        createBox(scene, collision, {
            x,
            y: WALL_HEIGHT - 0.42,
            z: z + dz,
            width: 17.4,
            height: 0.28,
            depth: 0.34,
            material: concrete,
        });
    }
    for (const dx of [-8.7, 8.7]) {
        createBox(scene, collision, {
            x: x + dx,
            y: WALL_HEIGHT - 0.42,
            z,
            width: 0.34,
            height: 0.28,
            depth: 17.4,
            material: concrete,
        });
    }

    for (const dx of [-6, 0, 6]) {
        const pipe = new THREE.Mesh(
            new THREE.CylinderGeometry(0.045, 0.045, 18.5, 8),
            pipeMaterial,
        );
        pipe.rotation.x = Math.PI / 2;
        pipe.position.set(x + dx, WALL_HEIGHT - 0.13, z);
        scene.add(pipe);
    }

    const addLeak = (px, py, pz, width, height, rotationY) => {
        const leak = new THREE.Mesh(
            new THREE.PlaneGeometry(width, height),
            stainMaterial,
        );
        leak.position.set(px, py, pz);
        leak.rotation.y = rotationY;
        scene.add(leak);
    };
    for (const dx of [-7, -3.2, 2.4, 6.8]) {
        addLeak(x + dx, 2.25, z - 9.74, 0.32, 3.8, 0);
        addLeak(x + dx, 2.0, z + 9.74, 0.48, 3.2, Math.PI);
    }
    for (const dz of [-6.5, -1.5, 5.2]) {
        addLeak(x - 9.74, 2.1, z + dz, 0.36, 3.4, Math.PI / 2);
        addLeak(x + 9.74, 2.0, z + dz, 0.44, 3.8, -Math.PI / 2);
    }

    const crateMaterial = new THREE.MeshStandardMaterial({
        color: "#4b4b42",
        roughness: 1,
    });
    for (const [dx, dz, scale] of [
        [-7, 6, 1],
        [7, -6.5, 1],
        [-6.3, -6.8, 0.72],
    ]) {
        createBox(scene, collision, {
            x: x + dx,
            y: 0.42 * scale,
            z: z + dz,
            width: 0.9 * scale,
            height: 0.84 * scale,
            depth: 0.8 * scale,
            material: crateMaterial,
        });
    }
}

function addMysteriousBirthdayDetails(scene, room) {
    const centerX = room.x + 5;
    const centerZ = room.z + 4;
    const fadedGreen = new THREE.MeshBasicMaterial({
        color: "#526b50",
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
    });
    const floorMark = new THREE.Mesh(
        new THREE.RingGeometry(2.62, 2.67, 72),
        fadedGreen,
    );
    floorMark.rotation.x = -Math.PI / 2;
    floorMark.position.set(centerX, 0.025, centerZ);
    scene.add(floorMark);

    const moteMaterial = new THREE.MeshStandardMaterial({
        color: PALETTE.paleMint,
        emissive: PALETTE.sickGreen,
        emissiveIntensity: 0.6,
        roughness: 0.45,
    });
    const cordMaterial = new THREE.MeshStandardMaterial({
        color: "#424940",
        metalness: 0.3,
        roughness: 0.85,
    });
    const positions = [
        [-2.95, 0],
        [2.95, 0],
        [0, -2.95],
        [0, 2.95],
    ];
    positions.forEach(([dx, dz], index) => {
        const lantern = new THREE.Group();
        lantern.position.set(centerX + dx, 2.25, centerZ + dz);

        const cord = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, WALL_HEIGHT - 2.25, 6),
            cordMaterial,
        );
        cord.position.y = (WALL_HEIGHT - 2.25) / 2;
        lantern.add(cord);

        const cage = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 12, 8),
            new THREE.MeshStandardMaterial({
                color: PALETTE.forest,
                roughness: 0.7,
                metalness: 0.24,
                wireframe: true,
            }),
        );
        lantern.add(cage);

        const mote = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 12, 8),
            moteMaterial,
        );
        lantern.add(mote);
        const light = new THREE.PointLight(PALETTE.sickGreen, 0.42, 3.2, 2);
        lantern.add(light);
        lantern.rotation.z = index % 2 ? 0.06 : -0.06;
        scene.add(lantern);
    });

    const wallWords = [
        ["NO TENÍAMOS PRISA.", room.x - 6, room.z - 9.72, 0],
        ["SABÍAMOS QUE LLEGARÍAS.", room.x + 6, room.z + 9.72, Math.PI],
    ];
    wallWords.forEach(([text, px, pz, rotationY]) => {
        const canvas = document.createElement("canvas");
        canvas.width = 768;
        canvas.height = 128;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#b7bdad";
        ctx.font = "26px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, 384, 64);
        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        const inscription = new THREE.Mesh(
            new THREE.PlaneGeometry(4.5, 0.75),
            new THREE.MeshBasicMaterial({
                map: texture,
                transparent: true,
                opacity: 0.54,
                side: THREE.DoubleSide,
            }),
        );
        inscription.position.set(px, 3.2, pz);
        inscription.rotation.y = rotationY;
        scene.add(inscription);
    });
}

function addParrotPictures(scene, room) {
    const portraits = [
        {
            x: room.x - 9.73,
            z: room.z - 4.5,
            rotation: Math.PI / 2,
            title: "",
            body: "#438dbb",
            wing: "#28658d",
            head: "#63b7d1",
            face: "#b5e0dc",
            beak: "#dc6950",
        },
        {
            x: room.x + 9.73,
            z: room.z - 4.5,
            rotation: -Math.PI / 2,
            title: "",
            body: "#4b9650",
            wing: "#2f7040",
            head: "#d74735",
            face: "#d74735",
            beak: "#e6c77e",
            collar: "#e6c943",
        },
        {
            x: room.x + 9.73,
            z: room.z + 4.5,
            rotation: -Math.PI / 2,
            title: "",
            body: "#858b89",
            wing: "#626d70",
            head: "#f0d34f",
            face: "#f3d85b",
            beak: "#c59b67",
            crest: "#f0d34f",
            cheeks: "#e66a45",
        },
        {
            x: room.x - 9.73,
            z: room.z + 4.5,
            rotation: Math.PI / 2,
            title: "",
            body: "#4b9849",
            wing: "#347343",
            head: "#55a34e",
            face: "#63aa53",
            beak: "#d5ad58",
            wingAccent: "#dfd04c",
        },
    ];

    portraits.forEach((portrait) => {
        const frame = new THREE.Group();
        frame.position.set(portrait.x, 2.75, portrait.z);
        frame.rotation.y = portrait.rotation;

        const outer = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 1.82, 0.12),
            new THREE.MeshStandardMaterial({ color: "#303a33", roughness: 0.72 }),
        );
        frame.add(outer);

        const mat = new THREE.Mesh(
            new THREE.BoxGeometry(1.34, 1.66, 0.035),
            new THREE.MeshStandardMaterial({ color: "#c7b995", roughness: 0.86 }),
        );
        mat.position.z = 0.071;
        frame.add(mat);

        const picture = new THREE.Mesh(
            new THREE.PlaneGeometry(1.2, 1.52),
            new THREE.MeshBasicMaterial({
                map: createParrotPortrait(portrait),
                side: THREE.DoubleSide,
            }),
        );
        picture.position.z = 0.092;
        frame.add(picture);
        scene.add(frame);
    });
}

function createParrotPortrait(portrait) {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 532;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No se pudo dibujar el cuadro del loro.");

    const background = ctx.createLinearGradient(
        0,
        0,
        canvas.width,
        canvas.height,
    );
    background.addColorStop(0, "#d6d5bd");
    background.addColorStop(1, "#879b81");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255,255,255,0.15)";
    for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(45 + i * 48, 80 + (i % 3) * 32, 24, 58, -0.5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.strokeStyle = "#584b38";
    ctx.lineWidth = 12;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(60, 390);
    ctx.quadraticCurveTo(180, 350, 360, 378);
    ctx.stroke();

    for (const [lx, ly, angle] of [
        [85, 360, -0.6],
        [325, 360, 0.5],
        [130, 345, 0.3],
    ]) {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(angle);
        ctx.fillStyle = "#557b56";
        ctx.beginPath();
        ctx.ellipse(0, 0, 18, 48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    ctx.fillStyle = portrait.body;
    ctx.beginPath();
    ctx.ellipse(220, 280, 82, 108, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = portrait.wing;
    ctx.beginPath();
    ctx.ellipse(190, 286, 48, 77, 0.25, 0, Math.PI * 2);
    ctx.fill();
    for (let row = 0; row < 4; row++) {
        for (let feather = 0; feather < 3; feather++) {
            ctx.fillStyle =
                portrait.wingAccent
                    ? row === 1 && feather === 1
                        ? portrait.wingAccent
                        : portrait.body
                    : row % 2
                      ? portrait.body
                      : "#d8c46b";
            ctx.beginPath();
            ctx.ellipse(
                165 + feather * 19,
                250 + row * 22,
                5,
                12,
                -0.35,
                0,
                Math.PI * 2,
            );
            ctx.fill();
        }
    }

    ctx.fillStyle = portrait.body;
    ctx.beginPath();
    ctx.moveTo(185, 344);
    ctx.lineTo(160, 466);
    ctx.lineTo(204, 387);
    ctx.lineTo(219, 475);
    ctx.lineTo(228, 352);
    ctx.closePath();
    ctx.fill();

    if (portrait.collar) {
        ctx.fillStyle = portrait.collar;
        ctx.beginPath();
        ctx.ellipse(226, 218, 43, 18, -0.12, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = portrait.head;
    ctx.beginPath();
    ctx.ellipse(244, 154, 66, 66, 0.05, 0, Math.PI * 2);
    ctx.fill();
    if (portrait.crest) {
        ctx.fillStyle = portrait.crest;
        for (let feather = -1; feather <= 1; feather++) {
            ctx.save();
            ctx.translate(244 + feather * 15, 98);
            ctx.rotate(feather * 0.16);
            ctx.beginPath();
            ctx.ellipse(0, -16, 7, 24, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    ctx.fillStyle = portrait.face;
    ctx.beginPath();
    ctx.ellipse(268, 166, 35, 40, 0.25, 0, Math.PI * 2);
    ctx.fill();
    if (portrait.cheeks) {
        ctx.fillStyle = portrait.cheeks;
        ctx.beginPath();
        ctx.arc(242, 179, 14, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = portrait.beak;
    ctx.beginPath();
    ctx.moveTo(300, 158);
    ctx.lineTo(352, 174);
    ctx.lineTo(302, 190);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f1ead3";
    ctx.beginPath();
    ctx.arc(270, 132, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#151a17";
    ctx.beginPath();
    ctx.arc(274, 133, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#353a2d";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(205, 374);
    ctx.lineTo(204, 392);
    ctx.lineTo(187, 399);
    ctx.moveTo(204, 392);
    ctx.lineTo(220, 400);
    ctx.stroke();

    ctx.fillStyle = "rgba(31, 39, 31, 0.86)";
    ctx.fillRect(0, 478, canvas.width, 54);
    ctx.fillStyle = "#eee8d5";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(portrait.title, canvas.width / 2, 506);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function addNatillaPillow(scene, room) {
    const group = new THREE.Group();
    group.position.set(room.x - 5, 0, room.z + 4);
    group.rotation.y = -0.24;

    const pillow = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 24, 16),
        new THREE.MeshStandardMaterial({ color: "#c9bea0", roughness: 1 }),
    );
    pillow.scale.set(1.2, 0.3, 0.8);
    pillow.position.y = 0.19;
    group.add(pillow);

    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 320;
    labelCanvas.height = 90;
    const ctx = labelCanvas.getContext("2d");
    if (!ctx) throw new Error("No se pudo dibujar la etiqueta de la almohada.");
    ctx.fillStyle = "rgba(240, 230, 202, 0.88)";
    ctx.fillRect(12, 12, 296, 66);
    ctx.fillStyle = "#405447";
    ctx.font = "bold 42px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("NATILLA", 160, 46);

    const labelTexture = new THREE.CanvasTexture(labelCanvas);
    labelTexture.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.92, 0.25),
        new THREE.MeshBasicMaterial({
            map: labelTexture,
            transparent: true,
            side: THREE.DoubleSide,
        }),
    );
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.36;
    group.add(label);
    scene.add(group);
}

function createGreenBirthdayCorner(scene, collision, room) {
    const tableX = room.x + 5;
    const tableZ = room.z + 4;

    const woodMat = new THREE.MeshStandardMaterial({
        color: PALETTE.deepForest,
        roughness: 0.85,
    });
    const trimMat = new THREE.MeshStandardMaterial({
        color: PALETTE.goldGreen,
        metalness: 0.55,
        roughness: 0.4,
    });
    const clothMat = new THREE.MeshStandardMaterial({
        color: PALETTE.forest,
        roughness: 0.92,
    });
    const rugMat = new THREE.MeshStandardMaterial({
        color: PALETTE.deepForest,
        roughness: 1,
    });
    const rugTrimMat = new THREE.MeshStandardMaterial({
        color: PALETTE.goldGreen,
        metalness: 0.35,
        roughness: 0.55,
    });
    const frostingMat = new THREE.MeshStandardMaterial({
        color: PALETTE.paleMint,
        roughness: 0.65,
    });
    const cakeMat = new THREE.MeshStandardMaterial({
        color: PALETTE.deepForest,
        roughness: 0.9,
    });
    const plateMat = new THREE.MeshStandardMaterial({
        color: PALETTE.sage,
        roughness: 0.5,
        metalness: 0.15,
    });
    const candleMat = new THREE.MeshStandardMaterial({
        color: PALETTE.paleMint,
        roughness: 0.7,
    });
    const flameMat = new THREE.MeshBasicMaterial({ color: "#d8f0a0" });
    const giftWrapMat = new THREE.MeshStandardMaterial({
        color: PALETTE.forest,
        roughness: 0.88,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
        color: PALETTE.goldGreen,
        metalness: 0.5,
        roughness: 0.4,
    });
    const hatMat = new THREE.MeshStandardMaterial({
        color: PALETTE.sage,
        roughness: 0.85,
        side: THREE.DoubleSide,
    });
    const stringMat = new THREE.LineBasicMaterial({ color: PALETTE.sage });
    const glassMat = new THREE.MeshStandardMaterial({
        color: PALETTE.paleMint,
        transparent: true,
        opacity: 0.28,
        roughness: 0.05,
        metalness: 0.1,
    });

    const addBox = (x, y, z, w, h, d, mat) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        scene.add(mesh);
        collision.register(mesh, true);
        return mesh;
    };
    const addMesh = (mesh) => {
        scene.add(mesh);
        return mesh;
    };

    const rug = new THREE.Mesh(new THREE.CircleGeometry(2.35, 48), rugMat);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(tableX, 0.012, tableZ);
    addMesh(rug);

    const rugTrim = new THREE.Mesh(
        new THREE.RingGeometry(2.12, 2.2, 48),
        rugTrimMat,
    );
    rugTrim.rotation.x = -Math.PI / 2;
    rugTrim.position.set(tableX, 0.02, tableZ);
    addMesh(rugTrim);

    addBox(tableX, 0.91, tableZ, 2.5, 0.14, 1.55, woodMat);
    addBox(tableX, 0.99, tableZ, 2.45, 0.035, 1.5, trimMat);
    addBox(tableX, 1.015, tableZ, 1.45, 0.025, 1.48, clothMat);

    for (const dx of [-1.03, 1.03]) {
        for (const dz of [-0.58, 0.58]) {
            addBox(tableX + dx, 0.46, tableZ + dz, 0.12, 0.9, 0.12, woodMat);
        }
    }

    const chairX = tableX - 1.6;
    const chairZ = tableZ + 1.4;
    const chairGroup = new THREE.Group();
    chairGroup.position.set(chairX, 0, chairZ);
    chairGroup.rotation.y = Math.PI / 4;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.55), woodMat);
    seat.position.y = 0.48;
    chairGroup.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.08), woodMat);
    back.position.set(0, 0.83, -0.24);
    chairGroup.add(back);

    for (const dx of [-0.22, 0.22]) {
        for (const dz of [-0.22, 0.22]) {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 0.48, 0.06),
                woodMat,
            );
            leg.position.set(dx, 0.24, dz);
            chairGroup.add(leg);
        }
    }
    addMesh(chairGroup);

    const partyHat = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.32, 12),
        hatMat,
    );
    partyHat.position.set(chairX, 1.35, chairZ - 0.15);
    partyHat.rotation.z = 0.25;
    addMesh(partyHat);

    const cakeX = tableX;
    const cakeZ = tableZ - 0.15;

    const plate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.55, 0.02, 32),
        plateMat,
    );
    plate.position.set(cakeX, 1.04, cakeZ);
    addMesh(plate);

    const cake = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.44, 0.22, 32),
        cakeMat,
    );
    cake.position.set(cakeX, 1.16, cakeZ);
    addMesh(cake);

    const topFrosting = new THREE.Mesh(
        new THREE.CylinderGeometry(0.43, 0.43, 0.02, 32),
        frostingMat,
    );
    topFrosting.position.set(cakeX, 1.28, cakeZ);
    addMesh(topFrosting);

    for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const drop = new THREE.Mesh(
            new THREE.SphereGeometry(0.045, 8, 8),
            frostingMat,
        );
        drop.scale.y = 1.6;
        drop.position.set(
            cakeX + Math.cos(a) * 0.42,
            1.22,
            cakeZ + Math.sin(a) * 0.42,
        );
        addMesh(drop);
    }

    const candleData = [
        { a: 0.0, r: 0.22, h: 0.2, burned: false },
        { a: 0.9, r: 0.24, h: 0.22, burned: false },
        { a: 1.8, r: 0.2, h: 0.06, burned: true },
        { a: 2.7, r: 0.25, h: 0.18, burned: false },
        { a: 3.6, r: 0.22, h: 0.04, burned: true },
        { a: 4.5, r: 0.24, h: 0.21, burned: false },
        { a: 5.4, r: 0.2, h: 0.08, burned: true },
    ];

    for (const c of candleData) {
        const cx = cakeX + Math.cos(c.a) * c.r;
        const cz = cakeZ + Math.sin(c.a) * c.r;
        const yBase = 1.29;

        const candle = new THREE.Mesh(
            new THREE.CylinderGeometry(0.022, 0.022, c.h, 8),
            candleMat,
        );
        candle.position.set(cx, yBase + c.h / 2, cz);
        addMesh(candle);

        if (!c.burned) {
            const flame = new THREE.Mesh(
                new THREE.ConeGeometry(0.02, 0.06, 6),
                flameMat,
            );
            flame.position.set(cx, yBase + c.h + 0.04, cz);
            addMesh(flame);
        }
    }

    const candleLight = new THREE.PointLight(PALETTE.sickGreen, 0.55, 4, 2);
    candleLight.position.set(cakeX, 1.55, cakeZ);
    scene.add(candleLight);

    const crumbsX = tableX - 0.55;
    const crumbsZ = tableZ + 0.35;

    const crumbPlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.015, 20),
        plateMat,
    );
    crumbPlate.position.set(crumbsX, 1.05, crumbsZ);
    addMesh(crumbPlate);

    for (let i = 0; i < 6; i++) {
        const crumb = new THREE.Mesh(
            new THREE.SphereGeometry(0.02, 6, 6),
            frostingMat,
        );
        crumb.scale.y = 0.4;
        crumb.position.set(
            crumbsX + (Math.random() - 0.5) * 0.18,
            1.06,
            crumbsZ + (Math.random() - 0.5) * 0.18,
        );
        addMesh(crumb);
    }

    const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.05, 0.14, 12),
        glassMat,
    );
    glass.position.set(crumbsX + 0.25, 1.11, crumbsZ + 0.05);
    addMesh(glass);

    const residue = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.045, 0.03, 12),
        new THREE.MeshStandardMaterial({
            color: PALETTE.emerald,
            roughness: 0.4,
            transparent: true,
            opacity: 0.75,
        }),
    );
    residue.position.set(crumbsX + 0.25, 1.05, crumbsZ + 0.05);
    addMesh(residue);

    addGreenGifts(
        scene,
        tableX + 1.1,
        tableZ + 0.9,
        giftWrapMat,
        ribbonMat,
        collision,
    );

    const card = new THREE.Group();
    card.position.set(tableX, 1.04, tableZ);
    scene.add(card);

    const cover = new THREE.Mesh(
        new THREE.PlaneGeometry(0.82, 0.58),
        new THREE.MeshBasicMaterial({
            map: makeCardTexture("cover"),
            side: THREE.DoubleSide,
        }),
    );
    cover.rotation.x = -Math.PI / 2;
    card.add(cover);

    const insideMaterial = new THREE.MeshBasicMaterial({
        map: makeCardTexture("inside"),
        side: THREE.DoubleSide,
    });

    const leftPage = new THREE.Mesh(
        new THREE.PlaneGeometry(0.4, 0.56),
        insideMaterial,
    );
    leftPage.position.x = -0.205;
    leftPage.rotation.x = -Math.PI / 2;
    leftPage.visible = false;
    card.add(leftPage);

    const rightPage = leftPage.clone();
    rightPage.position.x = 0.205;
    rightPage.material = insideMaterial;
    rightPage.visible = false;
    card.add(rightPage);

    addGreenBalloons(scene, tableX + 1.75, tableZ + 0.45, stringMat);

    addGreenBanner(scene, tableX, tableZ - 3.2, PALETTE, collision);

    addGreenStreamers(scene, tableX, tableZ, PALETTE, room);

    const floorLamp = new THREE.Group();
    floorLamp.position.set(tableX - 2.0, 0, tableZ - 1.5);

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8),
        trimMat,
    );
    pole.position.y = 0.8;
    floorLamp.add(pole);

    const shade = new THREE.Mesh(
        new THREE.ConeGeometry(0.35, 0.4, 16, 1, true),
        new THREE.MeshStandardMaterial({
            color: PALETTE.sage,
            roughness: 0.85,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.85,
        }),
    );
    shade.position.y = 1.6;
    floorLamp.add(shade);

    const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 8, 8),
        new THREE.MeshBasicMaterial({ color: "#d8f0a0" }),
    );
    bulb.position.y = 1.55;
    floorLamp.add(bulb);

    const lampPoint = new THREE.PointLight(PALETTE.sickGreen, 0.6, 5, 2);
    lampPoint.position.y = 1.55;
    floorLamp.add(lampPoint);

    scene.add(floorLamp);

    const hint = document.getElementById("birthday-card-hint");
    const modal = document.getElementById("birthday-card-modal");
    const closeButton = document.getElementById("birthday-card-close");
    if (!hint || !modal || !closeButton) {
        throw new Error("Falta el contenido HTML de la carta de cumpleaños.");
    }

    let nearby = false;
    let isOpen = false;

    const openCard = () => {
        if (!nearby) return;
        isOpen = true;
        cover.visible = false;
        leftPage.visible = true;
        rightPage.visible = true;
        modal.hidden = false;
        hint.classList.add("hidden");
        document.exitPointerLock?.();
    };

    const closeCard = () => {
        modal.hidden = true;
        isOpen = false;
        cover.visible = true;
        leftPage.visible = false;
        rightPage.visible = false;
    };

    document.addEventListener("keydown", (event) => {
        if (event.key.toLowerCase() === "e" && nearby && !isOpen) {
            event.preventDefault();
            openCard();
        } else if (event.key === "Escape" && !modal.hidden) {
            closeCard();
        }
    });

    closeButton.addEventListener("click", closeCard);

    return {
        update(playerPosition) {
            nearby =
                playerPosition.y > -0.2 &&
                Math.hypot(playerPosition.x - tableX, playerPosition.z - tableZ) < 3.2;
            hint.classList.toggle("hidden", !nearby || !modal.hidden || isOpen);
        },
    };
}

function makeCardTexture(side) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No se pudo dibujar la carta.");

    ctx.fillStyle = "#dce8d8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = PALETTE.deepForest;
    ctx.lineWidth = 16;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    ctx.strokeStyle = PALETTE.sage;
    ctx.lineWidth = 3;
    ctx.strokeRect(31, 31, canvas.width - 62, canvas.height - 62);

    ctx.textAlign = "center";

    if (side === "cover") {
        ctx.fillStyle = PALETTE.deepForest;
        ctx.font = "bold 30px Georgia, serif";
        ctx.fillText(CARD_TEXT.cover.title, 256, 110);

        ctx.fillStyle = PALETTE.forest;
        ctx.font = "bold 38px Georgia, serif";
        ctx.fillText(CARD_TEXT.cover.subtitle, 256, 180);

        if (CARD_TEXT.name) {
            ctx.fillStyle = PALETTE.deepForest;
            ctx.font = "28px Georgia, serif";
            ctx.fillText(CARD_TEXT.name, 256, 225);
        }

        ctx.fillStyle = PALETTE.moss;
        ctx.font = "italic 20px Georgia, serif";
        ctx.fillText(CARD_TEXT.cover.footer, 256, 285);
    } else {
        ctx.fillStyle = PALETTE.deepForest;
        ctx.font = "14px Georgia, serif";
        ctx.textAlign = "left";

        const left = 44;
        const maxWidth = 424;
        const lineHeight = 17;
        let y = 48;

        for (const paragraph of CARD_TEXT.inside) {
            let line = "";
            for (const word of paragraph.split(/\s+/)) {
                const candidate = line ? `${line} ${word}` : word;
                if (line && ctx.measureText(candidate).width > maxWidth) {
                    ctx.fillText(line, left, y);
                    y += lineHeight;
                    line = word;
                } else {
                    line = candidate;
                }
            }
            if (line) {
                ctx.fillText(line, left, y);
                y += lineHeight + 5;
            }
        }
    }

    ctx.fillStyle = "rgba(50,80,50,0.08)";
    for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.arc(
            Math.random() * 512,
            Math.random() * 360,
            8 + Math.random() * 30,
            0,
            Math.PI * 2,
        );
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function addGreenBalloons(scene, x, z, stringMat) {
    const balloonData = [
        {
            x: -0.3,
            z: -0.1,
            y: 2.1,
            s: 0.3,
            color: PALETTE.emerald,
            deflated: false,
        },
        { x: 0.0, z: 0.15, y: 2.38, s: 0.32, color: PALETTE.moss, deflated: false },
        {
            x: 0.32,
            z: -0.05,
            y: 2.05,
            s: 0.28,
            color: PALETTE.sage,
            deflated: false,
        },
        {
            x: 0.15,
            z: 0.28,
            y: 1.95,
            s: 0.26,
            color: PALETTE.paleMint,
            deflated: false,
        },
        {
            x: -0.18,
            z: 0.35,
            y: 1.75,
            s: 0.24,
            color: PALETTE.sickGreen,
            deflated: false,
        },
        { x: -0.55, z: 0.6, y: 0.06, s: 0.2, color: PALETTE.sage, deflated: true },
    ];

    for (const b of balloonData) {
        const bx = x + b.x;
        const bz = z + b.z;

        const balloon = new THREE.Mesh(
            new THREE.SphereGeometry(1, 16, 12),
            new THREE.MeshStandardMaterial({
                color: b.color,
                roughness: 0.35,
                metalness: 0.08,
            }),
        );

        if (b.deflated) {
            balloon.scale.set(b.s * 1.3, b.s * 0.35, b.s * 1.3);
        } else {
            balloon.scale.set(b.s * 0.85, b.s * 1.1, b.s * 0.85);
        }
        balloon.position.set(bx, b.y, bz);
        scene.add(balloon);

        const anchorY = b.deflated ? 0.03 : 1.04;
        const string = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(bx, b.y - b.s * (b.deflated ? 0.2 : 1.1), bz),
                new THREE.Vector3(x, anchorY, z),
            ]),
            stringMat,
        );
        scene.add(string);
    }
}

function addGreenBanner(scene, cx, cz, palette, collision) {
    const letters = [
        "F",
        "E",
        "L",
        "I",
        "Z",
        " ",
        "C",
        "U",
        "M",
        "P",
        "L",
        "E",
        "A",
        "Ñ",
        "O",
        "S",
    ];
    const total = letters.length;
    const spacing = 0.28;
    const startX = cx - ((total - 1) * spacing) / 2;
    const bannerY = 2.6;
    const wallZ = cz;

    const stringPoints = [
        new THREE.Vector3(startX - 0.3, bannerY - 0.1, wallZ),
        new THREE.Vector3(startX + total * spacing - 0.15, bannerY - 0.1, wallZ),
    ];
    const bannerString = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(stringPoints),
        new THREE.LineBasicMaterial({ color: palette.deepForest }),
    );
    scene.add(bannerString);

    const greenShades = [
        palette.forest,
        palette.emerald,
        palette.moss,
        palette.sage,
        palette.deepForest,
        palette.sickGreen,
    ];

    for (let i = 0; i < total; i++) {
        const ch = letters[i];
        if (ch === " ") continue;

        const c = document.createElement("canvas");
        c.width = 64;
        c.height = 96;
        const ctx = c.getContext("2d");
        ctx.fillStyle = greenShades[i % greenShades.length];
        ctx.fillRect(0, 0, 64, 96);
        ctx.fillStyle = palette.paleMint;
        ctx.font = "bold 60px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ch, 32, 50);

        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;

        const letterMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(0.22, 0.32),
            new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }),
        );

        letterMesh.position.set(startX + i * spacing, bannerY - 0.18, wallZ + 0.05);
        letterMesh.rotation.z = (Math.random() - 0.5) * 0.12;
        const thread = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(startX + i * spacing, bannerY - 0.1, wallZ + 0.05),
                new THREE.Vector3(startX + i * spacing, bannerY - 0.02, wallZ + 0.05),
            ]),
            new THREE.LineBasicMaterial({ color: palette.deepForest }),
        );
        scene.add(thread);

        scene.add(letterMesh);
    }
}

function addGreenStreamers(scene, cx, cz, palette, room) {
    const corners = [
        [room.x - 8, room.z - 8],
        [room.x + 8, room.z - 8],
        [room.x - 8, room.z + 8],
        [room.x + 8, room.z + 8],
    ];

    const colors = [
        palette.emerald,
        palette.moss,
        palette.sage,
        palette.sickGreen,
    ];
    const ceilingY = WALL_HEIGHT - 0.15;

    corners.forEach(([sx, sz], idx) => {
        const points = [];
        const steps = 24;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const px = sx + (cx - sx) * t;
            const pz = sz + (cz - sz) * t;
            const py =
                ceilingY - t * (ceilingY - 1.1) + Math.sin(t * Math.PI * 3) * 0.15;
            points.push(new THREE.Vector3(px, py, pz));
        }

        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(
            geo,
            new THREE.LineBasicMaterial({
                color: colors[idx % colors.length],
                linewidth: 2,
            }),
        );
        scene.add(line);
    });
}

function addGreenGifts(scene, cx, cz, wrapMat, ribbonMat, collision) {
    const gifts = [
        { x: cx - 0.35, z: cz - 0.2, w: 0.45, h: 0.35, d: 0.45, open: false },
        { x: cx + 0.05, z: cz + 0.15, w: 0.55, h: 0.3, d: 0.4, open: true },
        { x: cx - 0.15, z: cz + 0.4, w: 0.4, h: 0.42, d: 0.35, open: false },
    ];

    for (const g of gifts) {
        const box = new THREE.Mesh(new THREE.BoxGeometry(g.w, g.h, g.d), wrapMat);
        box.position.set(g.x, g.h / 2, g.z);
        box.castShadow = true;
        box.receiveShadow = true;
        scene.add(box);
        collision.register(box, true);

        if (g.open) {
            const lid = new THREE.Mesh(
                new THREE.BoxGeometry(g.w + 0.02, 0.04, g.d + 0.02),
                wrapMat,
            );
            lid.position.set(g.x + 0.05, g.h + 0.02, g.z - 0.05);
            lid.rotation.z = 0.35;
            scene.add(lid);

            const tissue = new THREE.Mesh(
                new THREE.SphereGeometry(0.15, 8, 6),
                new THREE.MeshStandardMaterial({
                    color: PALETTE.paleMint,
                    roughness: 0.95,
                }),
            );
            tissue.position.set(g.x, g.h + 0.05, g.z);
            tissue.scale.set(1, 0.4, 1);
            scene.add(tissue);
        } else {
            const ribbonX = new THREE.Mesh(
                new THREE.BoxGeometry(g.w + 0.02, g.h + 0.02, 0.06),
                ribbonMat,
            );
            ribbonX.position.set(g.x, g.h / 2, g.z);
            scene.add(ribbonX);

            const ribbonZ = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, g.h + 0.02, g.d + 0.02),
                ribbonMat,
            );
            ribbonZ.position.set(g.x, g.h / 2, g.z);
            scene.add(ribbonZ);

            const bow = new THREE.Mesh(
                new THREE.TorusGeometry(0.05, 0.015, 6, 12),
                ribbonMat,
            );
            bow.rotation.x = Math.PI / 2;
            bow.position.set(g.x, g.h + 0.03, g.z);
            scene.add(bow);
        }
    }
}

function buildStair(parent, ox, oz, steps, mat, rotY) {
    const g = new THREE.Group();
    g.position.set(ox, 0, oz);
    g.rotation.y = rotY;

    const stepH = 0.5,
        stepD = 0.5,
        stepW = 2;
    for (let i = 0; i < steps; i++) {
        const step = new THREE.Mesh(
            new THREE.BoxGeometry(stepW, stepH, stepD),
            mat,
        );
        step.position.set(0, -i * stepH - stepH / 2, -i * stepD);
        g.add(step);
    }
    for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.1, 0.1, steps * stepD),
            mat,
        );
        rail.position.set(side * (stepW / 2), -1, (-steps * stepD) / 2);
        g.add(rail);
    }
    parent.add(g);
}

function addInvertedTable(parent, ox, oz, mat) {
    const g = new THREE.Group();
    g.position.set(ox, 0, oz);

    const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.15, 1.4), mat);
    top.position.y = 2;
    g.add(top);

    for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
    ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2, 0.15), mat);
        leg.position.set(sx * 1.05, 1, sz * 0.55);
        g.add(leg);
    }
    parent.add(g);
}

function addInvertedChair(parent, ox, oz, mat) {
    const g = new THREE.Group();
    g.position.set(ox, 0, oz);

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.8), mat);
    seat.position.y = 1.2;
    g.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.2, 0.1), mat);
    back.position.set(0, 0.6, -0.35);
    g.add(back);

    for (const [sx, sz] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
    ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), mat);
        leg.position.set(sx * 0.33, 0.6, sz * 0.33);
        g.add(leg);
    }
    parent.add(g);
}
