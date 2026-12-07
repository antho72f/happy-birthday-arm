import * as THREE from "three";
import { createBox } from "../box.js";

const CEIL = 5.72;

const M = {
    iron: new THREE.MeshStandardMaterial({
        color: "#22251f",
        metalness: 0.55,
        roughness: 0.8,
    }),
    rust: new THREE.MeshStandardMaterial({
        color: "#4a3626",
        metalness: 0.3,
        roughness: 0.95,
    }),
    brass: new THREE.MeshStandardMaterial({
        color: "#4e3f24",
        metalness: 0.62,
        roughness: 0.62,
    }),
    wood: new THREE.MeshStandardMaterial({ color: "#2a2018", roughness: 0.96 }),
    darkWood: new THREE.MeshStandardMaterial({
        color: "#160f08",
        roughness: 0.99,
    }),
    salt: new THREE.MeshStandardMaterial({
        color: "#c8bea0",
        roughness: 0.99,
        transparent: true,
        opacity: 0.72,
    }),
    paper: new THREE.MeshStandardMaterial({ color: "#a89c7a", roughness: 1.0 }),
    paperWhite: new THREE.MeshStandardMaterial({
        color: "#efe9d2",
        roughness: 0.95,
    }),
    feather: new THREE.MeshStandardMaterial({
        color: "#e8e4d8",
        roughness: 0.85,
        side: THREE.DoubleSide,
    }),
    sky: new THREE.MeshBasicMaterial({
        color: "#5a6070",
        side: THREE.DoubleSide,
    }),
    dark: new THREE.MeshStandardMaterial({ color: "#0a0b08", roughness: 1.0 }),
    bone: new THREE.MeshStandardMaterial({ color: "#c7bc9d", roughness: 0.85 }),
};

const SPECIMENS = {
    alive: {
        body: "#3a5a4a",
        head: "#4a6a58",
        wing: "#1a2a22",
        tail: "#6a5a30",
        beak: "#8a7040",
    },

    dead0: {
        body: "#453d2e",
        head: "#554d3a",
        wing: "#25201a",
        tail: "#4a3f28",
        beak: "#6a5a3a",
    },

    dead1: {
        body: "#3f3d35",
        head: "#4f4d42",
        wing: "#23221c",
        tail: "#3f3d30",
        beak: "#5a5038",
    },

    dead2: {
        body: "#2e2a24",
        head: "#3a352e",
        wing: "#181510",
        tail: "#3a3528",
        beak: "#5a4a30",
    },
};

const _barGeo = new THREE.CylinderGeometry(0.014, 0.014, 1, 6);
const _ringGeo = new THREE.TorusGeometry(1, 0.018, 6, 20);
const _baseGeo = new THREE.CylinderGeometry(0.38, 0.4, 0.08, 16);

const _dummy = new THREE.Object3D();

export function addRoom1Decor(scene, collision, room) {
    const { x, z } = room;
    const controllers = [];
    const chairX = x;
    const chairZ = z;

    buildPlatform(scene, collision, chairX, chairZ);
    buildChair(scene, chairX, chairZ, -Math.PI / 2);
    buildPaperAndFeather(scene, x - 3.1, z + 1.1);
    buildSaltCircle(scene, x, z);
    buildSkylight(scene, x, z);
    buildWireCanopy(scene, x, z);
    buildFallingFeathers(scene, x, z, controllers);
    buildSpiralCages(scene, x, z);
    buildHangingChains(scene, x, z, controllers);
    buildHangingCages(scene, collision, x, z);
    buildFloorChains(scene, x, z);
    buildCageBanks(scene, collision, x, z);
    buildReservedFrame(scene, x, z);
    buildLights(scene, x, z, controllers);

    buildLivingParrot(scene, chairX, chairZ, controllers);
    buildTaxidermyInCages(scene, x, z);
    buildHangingParrot(scene, x, z, controllers);
    buildFloorParrot(scene, x, z);

    return controllers;
}

export function animateParrots(
    controllers,
    elapsedTime,
    playerPosition,
    delta,
) {
    for (const c of controllers) {
        const t = elapsedTime * (c.speed || 1) + (c.phase || 0);

        switch (c.type) {
            case "falling-feather": {
                const phase = (t * c.fallSpeed) % 1;
                c.mesh.position.y = CEIL - 0.35 - phase * (CEIL - 0.7);
                c.mesh.position.x =
                    c.baseX + Math.sin(t * c.swaySpeed + c.phase) * 0.28;
                c.mesh.position.z =
                    c.baseZ + Math.cos(t * c.swaySpeed * 0.7 + c.phase) * 0.28;
                c.mesh.rotation.x = -Math.PI / 2 + Math.sin(t * 0.4 + c.phase) * 0.4;
                c.mesh.rotation.z = t * 0.25 + c.phase;
                break;
            }
            case "chain-sway": {
                c.mesh.rotation.z = Math.sin(t * 0.4 + c.phase) * 0.012;
                c.mesh.rotation.x = Math.cos(t * 0.3 + c.phase) * 0.01;
                break;
            }
            case "flicker": {
                const n =
                    Math.sin(t * 0.25) * 0.3 +
                    Math.sin(t * 1.7) * 0.15 +
                    Math.sin(t * 4.1) * 0.05;
                c.light.intensity = Math.max(0, c.baseIntensity + n * 0.14);
                break;
            }
            case "nervous": {
                if (playerPosition) {
                    const targetYaw = Math.atan2(
                        playerPosition.x - c.mesh.position.x,
                        playerPosition.z - c.mesh.position.z,
                    );
                    const angle = Math.atan2(
                        Math.sin(targetYaw - c.mesh.rotation.y),
                        Math.cos(targetYaw - c.mesh.rotation.y),
                    );
                    c.mesh.rotation.y += angle * Math.min(1, delta * 2.2);
                }
                const head = c.mesh.userData.head;
                if (head) {
                    head.rotation.y = Math.sin(t * 0.42 + c.phase) * 0.1;
                    head.rotation.x = Math.sin(t * 0.7 + c.phase) * 0.025;
                }

                c.mesh.position.y = c.baseY + Math.sin(t * 1.7) * 0.008;
                const wingCycle = (t + c.phase) % 8;
                const wingOpen =
                    wingCycle > 5.1
                        ? Math.sin(Math.min(1, (wingCycle - 5.1) / 2.1) * Math.PI)
                        : 0;
                c.mesh.userData.wings?.forEach((w, i) => {
                    const side = i === 0 ? -1 : 1;
                    const flutter = wingOpen * (0.78 + Math.abs(Math.sin(t * 14)) * 0.34);
                    w.rotation.z = side * (0.18 + flutter);
                });
                break;
            }
            case "static":
            default:
                break;
        }
    }
}

function buildPlatform(scene, collision, x, z) {
    createBox(scene, collision, {
        x,
        y: 0.075,
        z,
        width: 1.9,
        height: 0.15,
        depth: 1.9,
        material: M.darkWood,
    });
    createBox(scene, collision, {
        x,
        y: 0.2,
        z,
        width: 1.4,
        height: 0.1,
        depth: 1.4,
        material: M.darkWood,
    });
}

function buildChair(scene, x, z, rotationY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0.25, z);
    g.rotation.y = rotationY;
    scene.add(g);

    for (const [dx, dz] of [
        [-0.28, -0.28],
        [0.28, -0.28],
        [-0.28, 0.28],
        [0.28, 0.28],
    ]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), M.wood);
        leg.position.set(dx, 0.3, dz);
        g.add(leg);
    }

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.66), M.wood);
    seat.position.set(0, 0.63, 0);
    g.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.3, 0.09), M.wood);
    back.position.set(0, 1.28, -0.29);
    g.add(back);

    const top = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 4), M.brass);
    top.position.set(0, 2.02, -0.29);
    top.rotation.y = Math.PI / 4;
    g.add(top);

    for (const side of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.62), M.wood);
        arm.position.set(side * 0.32, 1.0, 0.02);
        g.add(arm);

        const armLeg = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.37, 0.06),
            M.wood,
        );
        armLeg.position.set(side * 0.32, 0.8, 0.26);
        g.add(armLeg);
    }
}

function buildPaperAndFeather(scene, x, z) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 700;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#c8bfa2";
    ctx.fillRect(0, 0, 512, 700);
    ctx.fillStyle = "rgba(40,30,18,0.22)";
    for (let i = 0; i < 24; i++) {
        const px = Math.random() * 512;
        const py = Math.random() * 700;
        const pr = 6 + Math.random() * 40;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.fillStyle = "#2c271b";
    ctx.textAlign = "center";
    ctx.font = "bold 42px serif";
    ctx.fillText("AVIARY", 256, 130);
    ctx.font = "28px serif";
    ctx.fillText("— REGISTRY —", 256, 180);
    ctx.font = "22px serif";
    ctx.fillText("No. 000", 256, 230);

    ctx.strokeStyle = "#3e3625";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 280);
    ctx.lineTo(432, 280);
    ctx.stroke();

    ctx.font = "bold 38px serif";
    ctx.fillStyle = "#1a1610";
    ctx.fillText("THE SEAT", 256, 420);
    ctx.fillText("IS TAKEN.", 256, 480);

    ctx.font = "italic 22px serif";
    ctx.fillStyle = "#3e3625";
    ctx.fillText("— Office of Records", 256, 620);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const paper = new THREE.Mesh(
        new THREE.PlaneGeometry(0.45, 0.62),
        new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 1.0,
            side: THREE.DoubleSide,
        }),
    );
    paper.position.set(x, 0.99, z - 0.18);
    paper.rotation.x = -Math.PI / 3.2;
    paper.rotation.z = 0.04;
    scene.add(paper);

    const feather = new THREE.Mesh(
        new THREE.PlaneGeometry(0.22, 1.35),
        M.feather,
    );
    feather.position.set(x + 0.05, 0.71, z + 0.05);
    feather.rotation.x = -Math.PI / 2;
    feather.rotation.z = 0.55;
    scene.add(feather);

    const rachis = new THREE.Mesh(
        new THREE.BoxGeometry(0.015, 1.35, 0.012),
        new THREE.MeshStandardMaterial({ color: "#c8c2b0", roughness: 0.9 }),
    );
    rachis.position.copy(feather.position);
    rachis.position.y += 0.002;
    rachis.rotation.x = -Math.PI / 2;
    rachis.rotation.z = 0.55;
    scene.add(rachis);
}

function buildSaltCircle(scene, x, z) {
    const r1 = new THREE.Mesh(new THREE.RingGeometry(3.4, 3.55, 64), M.salt);
    r1.rotation.x = -Math.PI / 2;
    r1.position.set(x, 0.012, z);
    scene.add(r1);

    const r2 = new THREE.Mesh(new THREE.RingGeometry(4.0, 4.08, 64), M.salt);
    r2.rotation.x = -Math.PI / 2;
    r2.position.set(x, 0.012, z);
    scene.add(r2);
}

function buildSkylight(scene, x, z) {
    const sky = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), M.sky);
    sky.rotation.x = -Math.PI / 2;
    sky.position.set(x, CEIL - 0.02, z);
    scene.add(sky);

    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(1.25, 0.09, 8, 40),
        M.iron,
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(x, CEIL - 0.06, z);
    scene.add(rim);

    for (let i = -2; i <= 2; i++) {
        const barX = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.05, 0.05), M.iron);
        barX.position.set(x, CEIL - 0.1, z + i * 0.45);
        scene.add(barX);

        const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 2.5), M.iron);
        barZ.position.set(x + i * 0.45, CEIL - 0.1, z);
        scene.add(barZ);
    }
}

function buildWireCanopy(scene, x, z) {
    const points = [];
    const ceilingY = 4.93;
    for (let offset = -8; offset <= 8; offset += 1) {
        points.push(x - 9, ceilingY, z + offset, x + 9, ceilingY, z + offset);
        points.push(x + offset, ceilingY, z - 9, x + offset, ceilingY, z + 9);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(points, 3),
    );
    const mesh = new THREE.LineSegments(
        geometry,
        new THREE.LineBasicMaterial({
            color: "#414640",
            transparent: true,
            opacity: 0.42,
        }),
    );
    scene.add(mesh);
}

function buildFallingFeathers(scene, x, z, controllers) {
    const featherGeo = new THREE.PlaneGeometry(0.08, 0.32);

    for (let i = 0; i < 16; i++) {
        const mesh = new THREE.Mesh(featherGeo, M.feather);
        const baseX = x + (Math.random() - 0.5) * 2.0;
        const baseZ = z + (Math.random() - 0.5) * 2.0;

        mesh.position.set(baseX, CEIL * Math.random(), baseZ);
        mesh.rotation.x = -Math.PI / 2;
        scene.add(mesh);

        controllers.push({
            type: "falling-feather",
            mesh,
            baseX,
            baseZ,
            fallSpeed: 0.02 + Math.random() * 0.008,
            swaySpeed: 0.25 + Math.random() * 0.2,
            phase: Math.random() * Math.PI * 2,
            speed: 1,
        });
    }
}

function buildSpiralCages(scene, x, z) {
    const cageR = 0.32;
    const cageH = 0.55;

    const SKIP = 13;
    const indices = [];
    for (let i = 0; i < 25; i++) if (i !== SKIP) indices.push(i);

    const barsInst = new THREE.InstancedMesh(_barGeo, M.iron, indices.length * 6);
    const ringsInst = new THREE.InstancedMesh(
        _ringGeo,
        M.rust,
        indices.length * 2,
    );
    const basesInst = new THREE.InstancedMesh(_baseGeo, M.wood, indices.length);

    let barIdx = 0,
        ringIdx = 0,
        baseIdx = 0;

    for (const i of indices) {
        const angle = i * 0.42;
        const radius = 2.6 + i * 0.19;
        const cx = x + Math.cos(angle) * radius;
        const cz = z + Math.sin(angle) * radius;

        _dummy.position.set(cx, 0.04, cz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(cageR / 0.38, 1, cageR / 0.4);
        _dummy.updateMatrix();
        basesInst.setMatrixAt(baseIdx++, _dummy.matrix);

        for (let j = 0; j < 6; j++) {
            const barAngle = angle + Math.PI + (j / 6) * Math.PI * 1.66;
            _dummy.position.set(
                cx + Math.cos(barAngle) * cageR,
                0.04 + cageH / 2,
                cz + Math.sin(barAngle) * cageR,
            );
            _dummy.rotation.set(0, 0, 0);
            _dummy.scale.set(1, cageH, 1);
            _dummy.updateMatrix();
            barsInst.setMatrixAt(barIdx++, _dummy.matrix);
        }

        for (let j = 0; j < 2; j++) {
            _dummy.position.set(cx, 0.08 + j * cageH * 0.85, cz);
            _dummy.rotation.set(Math.PI / 2, 0, 0);
            _dummy.scale.set(cageR, cageR, 1);
            _dummy.updateMatrix();
            ringsInst.setMatrixAt(ringIdx++, _dummy.matrix);
        }
    }

    scene.add(barsInst, ringsInst, basesInst);

    const tippedAngle = SKIP * 0.42;
    const tippedRadius = 2.6 + SKIP * 0.19;
    const tcx = x + Math.cos(tippedAngle) * tippedRadius;
    const tcz = z + Math.sin(tippedAngle) * tippedRadius;

    const tipped = new THREE.Group();
    tipped.position.set(tcx, 0.32, tcz);
    tipped.rotation.z = Math.PI / 2;
    tipped.rotation.y = tippedAngle + 0.6;

    for (let j = 0; j < 8; j++) {
        const a = (j / 8) * Math.PI * 2;
        const bar = new THREE.Mesh(_barGeo, M.rust);
        bar.position.set(Math.cos(a) * cageR, 0, Math.sin(a) * cageR);
        bar.scale.y = cageH;
        tipped.add(bar);
    }
    for (const ry of [-cageH / 2 + 0.04, cageH / 2 - 0.04]) {
        const ring = new THREE.Mesh(_ringGeo, M.rust);
        ring.position.set(0, ry, 0);
        ring.rotation.x = Math.PI / 2;
        ring.scale.set(cageR, cageR, 1);
        tipped.add(ring);
    }
    const base = new THREE.Mesh(_baseGeo, M.wood);
    base.position.set(0, -cageH / 2 + 0.04, 0);
    base.scale.set(cageR / 0.38, 1, cageR / 0.4);
    tipped.add(base);

    scene.add(tipped);

    for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.3), M.feather);
        const tx = tcx + (x - tcx) * (i * 0.18 + 0.05);
        const tz = tcz + (z - tcz) * (i * 0.18 + 0.05);
        f.position.set(tx, 0.014, tz);
        f.rotation.x = -Math.PI / 2;
        f.rotation.z = Math.atan2(x - tcx, z - tcz) + 0.1 * i;
        scene.add(f);
    }
}

function buildHangingChains(scene, x, z, controllers) {
    for (let i = 0; i < 20; i++) {
        const cx = x + (Math.random() - 0.5) * 16;
        const cz = z + (Math.random() - 0.5) * 16;

        const dx = cx - x,
            dz = cz - z;
        if (dx * dx + dz * dz < 5.5) continue;

        if (Math.abs(cx - (x + 4.5)) < 1.2 && Math.abs(cz - (z - 7.5)) < 1.2)
            continue;

        const length = 0.4 + Math.random() * 2.4;

        const group = new THREE.Group();
        group.position.set(cx, CEIL, cz);

        const chain = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.012, length, 6),
            M.rust,
        );
        chain.position.y = -length / 2;
        group.add(chain);

        const anchor = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10),
            M.iron,
        );
        anchor.position.y = 0.02;
        group.add(anchor);

        scene.add(group);
        controllers.push({
            type: "chain-sway",
            mesh: group,
            phase: Math.random() * Math.PI * 2,
            speed: 1,
        });
    }
}

function buildHangingCages(scene, collision, x, z) {
    const width = 1.15;
    const height = 1.35;
    const depth = 0.85;
    const positions = [
        [-5.8, -5.8],
        [5.8, -5.8],
        [-5.8, 5.8],
        [5.8, 5.8],
    ];

    positions.forEach(([dx, dz], index) => {
        const cage = new THREE.Group();
        cage.position.set(x + dx, 2.95, z + dz);
        cage.rotation.y = (index * Math.PI) / 5;

        const addBar = (bx, by, bz, bw, bh, bd, material = M.iron) => {
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), material);
            mesh.position.set(bx, by, bz);
            cage.add(mesh);
        };
        const frontZ = depth / 2;
        const backZ = -depth / 2;
        for (const railZ of [backZ, frontZ]) {
            for (const railY of [-height / 2, height / 2]) {
                addBar(0, railY, railZ, width, 0.045, 0.045, M.rust);
            }
            for (const sideX of [-width / 2, width / 2]) {
                addBar(sideX, 0, railZ, 0.04, height, 0.04);
            }
        }
        for (let i = 1; i < 6; i++) {
            addBar(
                -width / 2 + (width / 6) * i,
                0,
                frontZ,
                0.025,
                height - 0.08,
                0.025,
            );
        }

        const perch = new THREE.Mesh(
            new THREE.CylinderGeometry(0.035, 0.035, width * 0.6, 8),
            M.wood,
        );
        perch.rotation.z = Math.PI / 2;
        perch.position.set(0, -0.2, 0.02);
        cage.add(perch);

        if (index === 0 || index === 3) {
            const bird = createParrot(SPECIMENS.dead1, { dead: true, eyes: "dull" });
            bird.position.set(0, -0.32, 0.03);
            bird.scale.setScalar(0.72);
            cage.add(bird);
        }

        scene.add(cage);
        collision.register(cage, true);

        for (const chainX of [-0.38, 0.38]) {
            const chainLength = 4.93 - (2.95 + height / 2);
            const chain = new THREE.Mesh(
                new THREE.CylinderGeometry(0.014, 0.014, chainLength, 6),
                M.rust,
            );
            chain.position.set(x + dx + chainX, 4.93 - chainLength / 2, z + dz);
            scene.add(chain);
        }
    });
}

function buildFloorChains(scene, x, z) {
    for (let i = 0; i < 6; i++) {
        const cx = x + (Math.random() - 0.5) * 14;
        const cz = z + (Math.random() - 0.5) * 14;

        const coil = new THREE.Mesh(
            new THREE.TorusGeometry(0.28 + Math.random() * 0.1, 0.022, 6, 24),
            M.rust,
        );
        coil.rotation.x = -Math.PI / 2;
        coil.rotation.z = Math.random() * Math.PI;
        coil.position.set(cx, 0.024, cz);
        scene.add(coil);
    }
}

function buildCageBanks(scene, collision, x, z) {
    const surface = 9.74;
    const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
    const batches = new Map([
        [M.iron, []],
        [M.rust, []],
        [M.wood, []],
    ]);
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);

    const bar = (
        cx,
        cy,
        cz,
        rotationY,
        bx,
        by,
        bz,
        bw,
        bh,
        bd,
        material = M.iron,
    ) => {
        const rotation = new THREE.Quaternion().setFromAxisAngle(up, rotationY);
        const position = new THREE.Vector3(bx, by, bz)
            .applyQuaternion(rotation)
            .add(new THREE.Vector3(cx, cy, cz));
        dummy.position.copy(position);
        dummy.quaternion.copy(rotation);
        dummy.scale.set(bw, bh, bd);
        dummy.updateMatrix();
        batches.get(material).push(dummy.matrix.clone());
    };

    const buildCage = (cx, cy, cz, width, height, depth, rotationY) => {
        const frontZ = depth / 2;
        const backZ = -depth / 2;

        for (const railZ of [backZ, frontZ]) {
            for (const railY of [-height / 2, height / 2]) {
                bar(
                    cx,
                    cy,
                    cz,
                    rotationY,
                    0,
                    railY,
                    railZ,
                    width,
                    0.045,
                    0.045,
                    M.rust,
                );
            }
            for (const sideX of [-width / 2, width / 2]) {
                bar(cx, cy, cz, rotationY, sideX, 0, railZ, 0.045, height, 0.045);
            }
        }
        for (let i = 1; i < 7; i++) {
            const bx = -width / 2 + (width / 7) * i;
            bar(cx, cy, cz, rotationY, bx, 0, frontZ, 0.024, height - 0.08, 0.024);
        }
        for (const sideX of [-width / 2, width / 2]) {
            bar(cx, cy, cz, rotationY, sideX, 0, 0, 0.03, height - 0.08, depth);
        }

        bar(
            cx,
            cy,
            cz,
            rotationY,
            0,
            -height / 2 + 0.13,
            0,
            width * 0.88,
            0.045,
            depth * 0.75,
            M.wood,
        );
        bar(
            cx,
            cy,
            cz,
            rotationY,
            0,
            -0.18,
            0.04,
            width * 0.54,
            0.07,
            0.07,
            M.wood,
        );
        bar(
            cx,
            cy,
            cz,
            rotationY,
            width * 0.29,
            -height / 2 + 0.22,
            frontZ * 0.55,
            0.24,
            0.14,
            0.24,
            M.rust,
        );

        const blocker = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            new THREE.MeshBasicMaterial({
                transparent: true,
                opacity: 0,
                depthWrite: false,
            }),
        );
        blocker.position.set(cx, cy, cz);
        blocker.rotation.y = rotationY;
        collision.register(blocker, true);
    };

    const northZ = z - surface + 0.08;
    const northColumns = [-7.25, -4.85, -2.45, 2.45, 4.85, 7.25];
    for (const column of northColumns) {
        for (const rowY of [1.35, 3.55]) {
            buildCage(x + column, rowY, northZ + 0.4, 2.05, 1.55, 0.8, 0);
        }
    }

    for (const side of [-1, 1]) {
        const wallX = x + side * (surface - 0.08);
        const rotationY = side < 0 ? Math.PI / 2 : -Math.PI / 2;
        for (const centerZ of [-6.4, 6.4]) {
            for (const rowY of [1.35, 3.55]) {
                const cageX = wallX + (side < 0 ? 0.4 : -0.4);
                buildCage(cageX, rowY, z + centerZ, 2.05, 1.55, 0.8, rotationY);
            }
        }

        for (const [material, matrices] of batches) {
            const instances = new THREE.InstancedMesh(
                boxGeometry,
                material,
                matrices.length,
            );
            matrices.forEach((matrix, index) => instances.setMatrixAt(index, matrix));
            instances.instanceMatrix.needsUpdate = true;
            scene.add(instances);
        }
    }
}

function buildReservedFrame(scene, x, z) {
    const frameW = 0.75,
        frameH = 1.05;

    const frame = new THREE.Mesh(
        new THREE.BoxGeometry(frameW + 0.1, frameH + 0.1, 0.05),
        new THREE.MeshStandardMaterial({
            color: "#0c0805",
            roughness: 0.5,
            metalness: 0.1,
        }),
    );
    frame.position.set(x, 3.55, z - 8.88);
    scene.add(frame);

    const inner = new THREE.Mesh(
        new THREE.PlaneGeometry(frameW, frameH),
        new THREE.MeshBasicMaterial({ color: "#f0ead8" }),
    );
    inner.position.set(x, 3.55, z - 8.85);
    scene.add(inner);

    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 80;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#e8e2d0";
    ctx.fillRect(0, 0, 512, 80);
    ctx.fillStyle = "#2a2620";
    ctx.font = "bold 34px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SPECIMEN 055 — RESERVED", 256, 42);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const label = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, 0.13),
        new THREE.MeshBasicMaterial({ map: tex }),
    );
    label.position.set(x, 2.92, z - 8.85);
    scene.add(label);
}

function buildLights(scene, x, z, controllers) {
    const spot = new THREE.SpotLight(
        "#8899aa",
        0.85,
        14,
        Math.PI / 4.5,
        0.6,
        1.3,
    );
    spot.position.set(x, CEIL - 0.3, z);
    spot.target.position.set(x, 0, z);
    scene.add(spot);
    scene.add(spot.target);

    const corner = new THREE.PointLight("#a07850", 0.35, 7, 2);
    corner.position.set(x - 7.5, 3.6, z + 6.5);
    scene.add(corner);

    controllers.push({
        type: "flicker",
        light: corner,
        baseIntensity: 0.35,
        phase: Math.random() * 10,
        speed: 1,
    });
}

function createParrot(colors, options = {}) {
    const { eyes = "bright", dead = false } = options;

    const bird = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
        color: colors.body,
        roughness: 0.86,
    });
    const headMat = new THREE.MeshStandardMaterial({
        color: colors.head,
        roughness: 0.82,
    });
    const wingMat = new THREE.MeshStandardMaterial({
        color: colors.wing,
        roughness: 0.9,
    });
    const tailMat = new THREE.MeshStandardMaterial({
        color: colors.tail,
        roughness: 0.86,
    });
    const beakMat = new THREE.MeshStandardMaterial({
        color: colors.beak,
        roughness: 0.7,
    });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), bodyMat);
    body.scale.set(0.88, 1.22, 0.92);
    bird.add(body);

    const chest = new THREE.Mesh(
        new THREE.SphereGeometry(0.145, 14, 10),
        headMat,
    );
    chest.position.set(0, -0.035, 0.105);
    chest.scale.set(0.85, 1.08, 0.62);
    bird.add(chest);

    const head = new THREE.Group();

    const skull = new THREE.Mesh(
        new THREE.SphereGeometry(0.135, 16, 12),
        headMat,
    );
    skull.position.y = 0.255;
    head.add(skull);

    [-1, 1].forEach((side) => {
        if (eyes === "glass") {
            const pupil = new THREE.Mesh(
                new THREE.SphereGeometry(0.02, 8, 8),
                M.dark,
            );
            pupil.position.set(side * 0.09, 0.27, 0.125);
            head.add(pupil);
        } else if (eyes === "dull") {
            const eyeWhite = new THREE.Mesh(
                new THREE.SphereGeometry(0.022, 10, 8),
                M.paper,
            );
            eyeWhite.position.set(side * 0.09, 0.27, 0.105);
            head.add(eyeWhite);
            const pupil = new THREE.Mesh(
                new THREE.SphereGeometry(0.016, 8, 8),
                M.dark,
            );
            pupil.position.set(side * 0.09, 0.27, 0.123);
            head.add(pupil);
        } else {
            const eyeWhite = new THREE.Mesh(
                new THREE.SphereGeometry(0.027, 10, 8),
                M.paper,
            );
            eyeWhite.position.set(side * 0.09, 0.27, 0.105);
            head.add(eyeWhite);
            const pupil = new THREE.Mesh(
                new THREE.SphereGeometry(0.014, 8, 8),
                M.dark,
            );
            pupil.position.set(side * 0.09, 0.27, 0.128);
            head.add(pupil);
        }
    });

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.047, 0.12, 8), beakMat);
    beak.position.set(0, 0.205, 0.19);
    beak.rotation.x = Math.PI / 2;
    if (dead) beak.rotation.x = Math.PI / 2 + 0.3;
    head.add(beak);

    if (dead) {
        head.rotation.x = 0.45;
        head.rotation.z = 0.3;
    }

    bird.add(head);

    const wings = [];
    [-1, 1].forEach((side) => {
        const wing = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), wingMat);
        wing.position.set(side * 0.155, 0.015, -0.005);
        wing.scale.set(0.55, 1.2, 0.36);
        wing.rotation.z = side * -0.18;
        if (dead) wing.rotation.z = side * 0.35;
        bird.add(wing);
        wings.push(wing);
    });

    for (let i = -1; i <= 1; i++) {
        const feather = new THREE.Mesh(
            new THREE.ConeGeometry(0.035, 0.42, 6),
            tailMat,
        );
        feather.position.set(i * 0.045, -0.29, -0.12);
        feather.rotation.x = -Math.PI / 2.65;
        feather.rotation.z = i * 0.12;
        if (dead) feather.rotation.x = -Math.PI / 2.9;
        bird.add(feather);
    }

    [-1, 1].forEach((side) => {
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.012, 0.014, 0.105, 6),
            beakMat,
        );
        leg.position.set(side * 0.055, -0.205, 0.015);
        bird.add(leg);
    });

    bird.userData.head = head;
    bird.userData.wings = wings;

    return bird;
}

function buildLivingParrot(scene, x, z, controllers) {
    const parrot = createParrot(SPECIMENS.alive, { eyes: "bright" });
    parrot.position.set(x + 0.02, 1.51, z + 0.32);
    parrot.rotation.y = -Math.PI / 2;
    scene.add(parrot);

    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 32;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#b8a060";
    ctx.fillRect(0, 0, 128, 32);
    ctx.fillStyle = "#2a2010";
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("055", 64, 17);

    const tagTex = new THREE.CanvasTexture(canvas);
    tagTex.colorSpace = THREE.SRGBColorSpace;

    const tag = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.018, 0.035),
        new THREE.MeshStandardMaterial({
            map: tagTex,
            metalness: 0.5,
            roughness: 0.6,
        }),
    );
    tag.position.set(0.055, -0.245, 0.015);
    parrot.add(tag);

    controllers.push({
        type: "nervous",
        mesh: parrot,
        baseY: parrot.position.y,
        phase: 0.4,
        speed: 1,
    });
}

function buildTaxidermyInCages(scene, x, z) {
    const picks = [
        { i: 5, colors: SPECIMENS.dead0 },
        { i: 11, colors: SPECIMENS.dead1 },
        { i: 21, colors: SPECIMENS.dead2 },
    ];

    for (const pick of picks) {
        const angle = pick.i * 0.42;
        const radius = 2.6 + pick.i * 0.19;
        const cx = x + Math.cos(angle) * radius;
        const cz = z + Math.sin(angle) * radius;

        const parrot = createParrot(pick.colors, { eyes: "dull" });
        parrot.position.set(cx, 0.22, cz);
        parrot.scale.setScalar(0.55);

        parrot.rotation.y = 0;
        scene.add(parrot);
    }
}

function buildHangingParrot(scene, x, z, controllers) {
    const cx = x + 4.5;
    const cz = z - 7.5;
    const chainLength = 2.0;

    const chainGroup = new THREE.Group();
    chainGroup.position.set(cx, CEIL, cz);

    const chain = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, chainLength, 6),
        M.rust,
    );
    chain.position.y = -chainLength / 2;
    chainGroup.add(chain);

    const anchor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.04, 10),
        M.iron,
    );
    anchor.position.y = 0.02;
    chainGroup.add(anchor);

    const hook = new THREE.Mesh(
        new THREE.TorusGeometry(0.08, 0.014, 6, 16, Math.PI * 1.4),
        M.rust,
    );
    hook.position.y = -chainLength;
    hook.rotation.z = Math.PI / 2;
    chainGroup.add(hook);

    scene.add(chainGroup);

    const parrot = createParrot(SPECIMENS.dead1, { eyes: "glass", dead: true });
    parrot.position.set(cx, CEIL - chainLength - 0.26 * 0.85, cz);
    parrot.scale.setScalar(0.85);
    parrot.rotation.x = Math.PI;
    parrot.rotation.z = 0.1;
    scene.add(parrot);

    controllers.push({
        type: "chain-sway",
        mesh: chainGroup,
        phase: Math.random() * Math.PI * 2,
        speed: 1,
    });
}

function buildFloorParrot(scene, x, z) {
    const tippedAngle = 13 * 0.42;
    const tippedRadius = 2.6 + 13 * 0.19;
    const tcx = x + Math.cos(tippedAngle) * tippedRadius;
    const tcz = z + Math.sin(tippedAngle) * tippedRadius;

    const bx = tcx + (x - tcx) * 0.14;
    const bz = tcz + (z - tcz) * 0.14;

    const parrot = createParrot(SPECIMENS.dead0, { eyes: "glass", dead: true });
    parrot.position.set(bx, 0.16, bz);
    parrot.scale.setScalar(0.85);
    parrot.rotation.x = Math.PI / 2;
    parrot.rotation.y = Math.atan2(x - tcx, z - tcz);
    scene.add(parrot);

    for (let i = 0; i < 8; i++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.28), M.feather);
        const a = (i / 8) * Math.PI * 2 + 0.4;
        const r = 0.3 + Math.random() * 0.4;
        f.position.set(bx + Math.cos(a) * r, 0.014, bz + Math.sin(a) * r);
        f.rotation.x = -Math.PI / 2;
        f.rotation.z = Math.random() * Math.PI;
        scene.add(f);
    }
}
