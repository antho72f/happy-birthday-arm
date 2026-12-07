import * as THREE from "three";
import { WATER_LEVEL, WALL_HEIGHT } from "../config.js";
import { createBox } from "../box.js";

const regions = [
    { minX: 20, maxX: 28, minZ: -4, maxZ: 4, minY: -6 },
    { minX: 28, maxX: 46, minZ: -2, maxZ: 2, minY: -6 },
    { minX: 46, maxX: 50, minZ: -2, maxZ: 2, minY: -6 },
];

export function isUnderwater(x, y, z) {
    if (y >= WATER_LEVEL) return false;
    for (const r of regions) {
        if (x > r.minX && x < r.maxX && z > r.minZ && z < r.maxZ && y > r.minY)
            return true;
    }
    return false;
}

const POOL_ROOM = {
    half: 9.75,
    poolHalf: 4,
};

function roundedRectangle(path, width, height, radius, clockwise = false) {
    const halfWidth = width / 2;
    const halfHeight = height / 2;
    const r = Math.min(radius, halfWidth, halfHeight);

    if (clockwise) {
        path.moveTo(-halfWidth + r, halfHeight);
        path.lineTo(halfWidth - r, halfHeight);
        path.quadraticCurveTo(halfWidth, halfHeight, halfWidth, halfHeight - r);
        path.lineTo(halfWidth, -halfHeight + r);
        path.quadraticCurveTo(halfWidth, -halfHeight, halfWidth - r, -halfHeight);
        path.lineTo(-halfWidth + r, -halfHeight);
        path.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth, -halfHeight + r);
        path.lineTo(-halfWidth, halfHeight - r);
        path.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth + r, halfHeight);
        return;
    }

    path.moveTo(-halfWidth + r, -halfHeight);
    path.lineTo(halfWidth - r, -halfHeight);
    path.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + r);
    path.lineTo(halfWidth, halfHeight - r);
    path.quadraticCurveTo(halfWidth, halfHeight, halfWidth - r, halfHeight);
    path.lineTo(-halfWidth + r, halfHeight);
    path.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - r);
    path.lineTo(-halfWidth, -halfHeight + r);
    path.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + r, -halfHeight);
}

function addShaftRim(scene, x, z) {
    const shape = new THREE.Shape();
    roundedRectangle(shape, 5.4, 5.4, 0.55);
    const opening = new THREE.Path();
    roundedRectangle(opening, 4.15, 4.15, 0.3, true);
    shape.holes.push(opening);

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: 0.04,
        bevelEnabled: true,
        bevelSegments: 3,
        bevelSize: 0.045,
        bevelThickness: 0.035,
        curveSegments: 8,
        steps: 1,
    });
    const rim = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({
            color: "#77796e",
            metalness: 0.28,
            roughness: 0.62,
        }),
    );
    rim.rotation.x = -Math.PI / 2;
    rim.position.set(x, -0.03, z);
    scene.add(rim);
}

function createTileTexture(baseColor, groutColor) {
    const size = 512;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = groutColor;
    ctx.fillRect(0, 0, size, size);

    const tiles = 4;
    const gap = 5;
    const tileSize = size / tiles;

    const r0 = parseInt(baseColor.slice(1, 3), 16);
    const g0 = parseInt(baseColor.slice(3, 5), 16);
    const b0 = parseInt(baseColor.slice(5, 7), 16);

    for (let x = 0; x < tiles; x++) {
        for (let y = 0; y < tiles; y++) {
            const v = (Math.random() - 0.5) * 6;
            const r = Math.max(0, Math.min(255, r0 + v)) | 0;
            const g = Math.max(0, Math.min(255, g0 + v)) | 0;
            const b = Math.max(0, Math.min(255, b0 + v)) | 0;

            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.fillRect(
                x * tileSize + gap / 2,
                y * tileSize + gap / 2,
                tileSize - gap,
                tileSize - gap,
            );

            if (Math.random() < 0.12) {
                ctx.fillStyle = "rgba(60,50,40,0.28)";
                const sw = tileSize * (0.2 + Math.random() * 0.5);
                const sh = tileSize * (0.2 + Math.random() * 0.5);
                ctx.fillRect(
                    x * tileSize + gap / 2 + Math.random() * (tileSize - sw),
                    y * tileSize + gap / 2 + Math.random() * (tileSize - sh),
                    sw,
                    sh,
                );
            }
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}

function createTileMaterial(baseColor, groutColor, repeatX = 4, repeatY = 4) {
    const tex = createTileTexture(baseColor, groutColor);
    tex.repeat.set(repeatX, repeatY);

    return new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.32,
        metalness: 0.02,
    });
}

function createWaterMaterial() {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uDeepColor: { value: new THREE.Color("#08161c") },
            uShallowColor: { value: new THREE.Color("#4a7a88") },
            uFoamColor: { value: new THREE.Color("#b8d8e0") },
        },
        vertexShader: `
            uniform float uTime;
            varying vec3 vWorldPos;
            varying vec2 vUv;
            void main() {
                vUv = uv;
                vec3 pos = position;
                float wave =
                    sin(pos.x * 2.5 + uTime * 0.9) * 0.012 +
                    cos(pos.y * 1.8 + uTime * 1.2) * 0.012;
                pos.z += wave;
                vec4 wp = modelMatrix * vec4(pos, 1.0);
                vWorldPos = wp.xyz;
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            uniform float uTime;
            uniform vec3 uDeepColor;
            uniform vec3 uShallowColor;
            uniform vec3 uFoamColor;
            varying vec3 vWorldPos;
            varying vec2 vUv;
            void main() {
                vec3 viewDir = normalize(cameraPosition - vWorldPos);
                vec2 p = vWorldPos.xz;
                float t = uTime * 0.6;
                float c1 = sin(p.x * 2.1 + t * 1.1) * sin(p.y * 2.7 - t * 0.9);
                float c2 = sin(p.x * 1.4 - t * 0.7) * cos(p.y * 3.2 + t * 1.3);
                float c3 = sin((p.x + p.y) * 1.8 + t * 0.8);
                float caustic = pow(abs(c1 * c2) * 0.5 + abs(c3) * 0.15, 1.3);
                float fresnel = pow(1.0 - abs(viewDir.y), 3.5);
                float depthBlend = smoothstep(-1.0, 1.0, viewDir.y);
                vec3 baseColor = mix(uShallowColor, uDeepColor, depthBlend);
                vec3 color = baseColor + uFoamColor * caustic * 0.35;
                color = mix(color, uFoamColor * 0.85, fresnel * 0.55);
                float alpha = 0.7 + fresnel * 0.25 + caustic * 0.1;
                alpha = clamp(alpha, 0.0, 1.0);
                gl_FragColor = vec4(color, alpha);
            }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
    });
}

function createCausticPlane(scene, PX0, PX1, PZ0, PZ1, y) {
    const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: `
            varying vec3 vWorldPos;
            void main() {
                vec4 wp = modelMatrix * vec4(position, 1.0);
                vWorldPos = wp.xyz;
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            uniform float uTime;
            varying vec3 vWorldPos;
            void main() {
                vec2 p = vWorldPos.xz;
                float t = uTime * 0.6;
                float c1 = sin(p.x * 2.1 + t * 1.1) * sin(p.y * 2.7 - t * 0.9);
                float c2 = sin(p.x * 1.4 - t * 0.7) * cos(p.y * 3.2 + t * 1.3);
                float c3 = sin((p.x + p.y) * 1.8 + t * 0.8);
                float caustic = pow(abs(c1 * c2), 1.3) + abs(c3) * 0.2;
                caustic = clamp(caustic, 0.0, 1.0);
                vec3 color = vec3(0.7, 0.9, 1.0) * caustic;
                gl_FragColor = vec4(color, caustic * 0.5);
            }
        `,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });

    const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(PX1 - PX0, PZ1 - PZ0),
        mat,
    );
    plane.rotation.x = -Math.PI / 2;
    plane.position.set((PX0 + PX1) / 2, y, (PZ0 + PZ1) / 2);
    plane.onBeforeRender = () => {
        mat.uniforms.uTime.value = performance.now() * 0.001;
    };
    scene.add(plane);
    return plane;
}

function addDrain(scene, cx, cy, cz, metalMat, drainMat) {
    const hole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.7, 0.7, 0.02, 32),
        drainMat,
    );
    hole.position.set(cx, cy - 0.01, cz);
    scene.add(hole);

    for (let r = 0.15; r <= 0.65; r += 0.18) {
        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(r, 0.025, 6, 32),
            metalMat,
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, cy + 0.01, cz);
        scene.add(ring);
    }

    for (let i = 0; i < 4; i++) {
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(1.4, 0.03, 0.05),
            metalMat,
        );
        bar.rotation.y = (i * Math.PI) / 4;
        bar.position.set(cx, cy + 0.01, cz);
        scene.add(bar);
    }
}

function addLadder(scene, wallX, topY, bottomY, z, metalMat) {
    const railLength = topY - bottomY;
    const railY = (topY + bottomY) / 2;

    [-0.25, 0.25].forEach((dz) => {
        const rail = new THREE.Mesh(
            new THREE.CylinderGeometry(0.03, 0.03, railLength, 8),
            metalMat,
        );
        rail.position.set(wallX, railY, z + dz);
        scene.add(rail);

        const handle = new THREE.Mesh(
            new THREE.TorusGeometry(0.15, 0.03, 6, 16, Math.PI),
            metalMat,
        );
        handle.position.set(wallX, topY, z + dz);
        handle.rotation.y = Math.PI / 2;
        scene.add(handle);
    });

    for (let y = bottomY + 0.3; y < topY; y += 0.35) {
        const rung = new THREE.Mesh(
            new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6),
            metalMat,
        );
        rung.rotation.x = Math.PI / 2;
        rung.position.set(wallX, y, z);
        scene.add(rung);
    }
}

function addWaterLineStain(scene, PX0, PX1, PZ0, PZ1) {
    const stainMat = new THREE.MeshStandardMaterial({
        color: "#8a8065",
        roughness: 1,
        transparent: true,
        opacity: 0.55,
    });

    const bandHeight = 0.18;
    const Y = WATER_LEVEL;

    const north = new THREE.Mesh(
        new THREE.PlaneGeometry(PX1 - PX0, bandHeight),
        stainMat,
    );
    north.position.set((PX0 + PX1) / 2, Y, PZ0 + 0.01);
    scene.add(north);

    const south = new THREE.Mesh(
        new THREE.PlaneGeometry(PX1 - PX0, bandHeight),
        stainMat,
    );
    south.position.set((PX0 + PX1) / 2, Y, PZ1 - 0.01);
    south.rotation.y = Math.PI;
    scene.add(south);

    const west = new THREE.Mesh(
        new THREE.PlaneGeometry(PZ1 - PZ0, bandHeight),
        stainMat,
    );
    west.position.set(PX0 + 0.01, Y, (PZ0 + PZ1) / 2);
    west.rotation.y = Math.PI / 2;
    scene.add(west);

    const east = new THREE.Mesh(
        new THREE.PlaneGeometry(PZ1 - PZ0, bandHeight),
        stainMat,
    );
    east.position.set(PX1 - 0.01, Y, (PZ0 + PZ1) / 2);
    east.rotation.y = -Math.PI / 2;
    scene.add(east);
}

function addUnderwaterLights(scene, positions) {
    positions.forEach(([x, y, z]) => {
        const light = new THREE.PointLight("#6ab8d0", 0.55, 5, 2);
        light.position.set(x, y, z);
        scene.add(light);

        const housing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.15, 0.15, 0.08, 12),
            new THREE.MeshStandardMaterial({
                color: "#8a8a88",
                metalness: 0.85,
                roughness: 0.25,
            }),
        );
        housing.rotation.z = Math.PI / 2;
        housing.position.set(x, y, z);
        scene.add(housing);

        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.08, 8, 8),
            new THREE.MeshBasicMaterial({ color: "#a8e0f0" }),
        );
        bulb.position.set(x, y, z);
        scene.add(bulb);
    });
}

function createSignTexture(text, subtext = "", opts = {}) {
    const {
        bg = "#e8e2d0",
        fg = "#1a1610",
        border = false,
        scratched = false,
    } = opts;
    const W = 512,
        H = subtext ? 220 : 160;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(50,40,25,0.18)";
    for (let i = 0; i < 15; i++) {
        const px = Math.random() * W;
        const py = Math.random() * H;
        const pr = 5 + Math.random() * 30;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
    }

    if (border) {
        ctx.strokeStyle = fg;
        ctx.lineWidth = 4;
        ctx.strokeRect(8, 8, W - 16, H - 16);
    }

    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (subtext) {
        ctx.font = `bold ${Math.floor(H * 0.28)}px sans-serif`;
        ctx.fillText(text, W / 2, H * 0.38);
        ctx.font = `${Math.floor(H * 0.13)}px sans-serif`;
        ctx.fillText(subtext, W / 2, H * 0.72);
    } else {
        ctx.font = `bold ${Math.floor(H * 0.32)}px sans-serif`;
        ctx.fillText(text, W / 2, H / 2);
    }

    if (scratched) {
        ctx.strokeStyle = bg;
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
            const y0 = H * (0.3 + Math.random() * 0.4);
            ctx.beginPath();
            ctx.moveTo(0, y0);
            ctx.lineTo(W, y0 + (Math.random() - 0.5) * 20);
            ctx.stroke();
        }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function addSign(scene, x, y, z, w, h, rotY, texture) {
    const board = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04),
        new THREE.MeshStandardMaterial({ color: "#1a1610", roughness: 0.8 }),
    );
    board.position.set(x, y, z);
    board.rotation.y = rotY;
    scene.add(board);

    const face = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }),
    );
    face.position.set(x, y, z);
    face.rotation.y = rotY;

    const dx = Math.sin(rotY) * 0.022;
    const dz = Math.cos(rotY) * 0.022;
    face.position.x += dx;
    face.position.z += dz;
    scene.add(face);
}

function addBench(scene, x, z, rotY, woodMat, metalMat) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;

    for (let i = 0; i < 3; i++) {
        const slat = new THREE.Mesh(
            new THREE.BoxGeometry(2.0, 0.05, 0.12),
            woodMat,
        );
        slat.position.set(0, 0.45, -0.18 + i * 0.18);
        g.add(slat);
    }

    for (const dx of [-0.9, 0.9]) {
        for (const dz of [-0.2, 0.2]) {
            const leg = new THREE.Mesh(
                new THREE.BoxGeometry(0.06, 0.45, 0.06),
                metalMat,
            );
            leg.position.set(dx, 0.225, dz);
            g.add(leg);
        }
    }

    scene.add(g);
}

function addLockers(scene, x, z, metalMat, darkMat) {
    const total = 6;
    const spacing = 0.55;

    for (let i = 0; i < total; i++) {
        const isOpen = i === 2 || i === 5;

        const g = new THREE.Group();
        g.position.set(x + 0.25, 0.9, z + i * spacing);

        const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, 0.45), darkMat);
        g.add(body);

        const door = new THREE.Mesh(
            new THREE.BoxGeometry(0.48, 1.75, 0.03),
            metalMat,
        );
        if (isOpen) {
            door.position.set(-0.15, 0, 0.35);
            door.rotation.y = -Math.PI / 3;
        } else {
            door.position.set(0, 0, 0.24);
        }
        g.add(door);

        const numCanvas = document.createElement("canvas");
        numCanvas.width = 64;
        numCanvas.height = 32;
        const nctx = numCanvas.getContext("2d");
        nctx.fillStyle = "#c8bfa2";
        nctx.fillRect(0, 0, 64, 32);
        nctx.fillStyle = "#1a1610";
        nctx.font = "bold 22px monospace";
        nctx.textAlign = "center";
        nctx.textBaseline = "middle";
        nctx.fillText(String(i + 1).padStart(2, "0"), 32, 17);

        const numTex = new THREE.CanvasTexture(numCanvas);
        numTex.colorSpace = THREE.SRGBColorSpace;

        const plate = new THREE.Mesh(
            new THREE.PlaneGeometry(0.1, 0.05),
            new THREE.MeshBasicMaterial({ map: numTex }),
        );
        plate.position.set(0, 0.55, isOpen ? 0.22 : 0.26);
        if (isOpen) plate.position.x = -0.15;
        plate.rotation.y = isOpen ? -Math.PI / 3 : 0;
        g.add(plate);

        scene.add(g);
    }
}

function addShowerHead(scene, x, z, y, metalMat) {
    const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, y - 2.5, 6),
        metalMat,
    );
    pipe.position.set(x, (y + 2.5) / 2, z);
    scene.add(pipe);

    const elbow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.15, 6),
        metalMat,
    );
    elbow.rotation.x = Math.PI / 2;
    elbow.position.set(x, y, z + 0.075);
    scene.add(elbow);

    const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.06, 0.06, 12),
        metalMat,
    );
    head.rotation.x = Math.PI / 2;
    head.position.set(x, y, z + 0.17);
    scene.add(head);

    const valve = new THREE.Mesh(
        new THREE.TorusGeometry(0.04, 0.012, 6, 12),
        metalMat,
    );
    valve.position.set(x + 0.08, y - 0.2, z + 0.03);
    valve.rotation.y = Math.PI / 2;
    scene.add(valve);
}

function addClock(scene, x, y, z, metalMat) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#e8e2d0";
    ctx.fillRect(0, 0, 256, 256);

    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fillStyle = "#f0ead8";
    ctx.fill();
    ctx.strokeStyle = "#1a1610";
    ctx.lineWidth = 4;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x1 = 128 + Math.cos(a) * 105;
        const y1 = 128 + Math.sin(a) * 105;
        const x2 = 128 + Math.cos(a) * 92;
        const y2 = 128 + Math.sin(a) * 92;
        ctx.strokeStyle = "#1a1610";
        ctx.lineWidth = i % 3 === 0 ? 5 : 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    ctx.strokeStyle = "#1a1610";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128, 200);
    ctx.stroke();

    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128, 60);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(128, 128, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#1a1610";
    ctx.fill();

    ctx.fillStyle = "rgba(50,40,25,0.15)";
    for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.arc(
            Math.random() * 256,
            Math.random() * 256,
            4 + Math.random() * 20,
            0,
            Math.PI * 2,
        );
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.06, 24),
        metalMat,
    );
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, y, z);
    scene.add(rim);

    const face = new THREE.Mesh(
        new THREE.CircleGeometry(0.36, 24),
        new THREE.MeshBasicMaterial({ map: tex }),
    );
    face.position.set(x - 0.035, y, z);
    face.rotation.y = -Math.PI / 2;
    scene.add(face);
}

function addFootprints(scene, x, z, poolHalf, half, wetMat) {
    const geo = new THREE.PlaneGeometry(0.14, 0.28);
    const count = 8;

    const startX = x - 6;
    const startZ = z - half + 1;
    const endX = x - 5;
    const endZ = z - poolHalf;

    for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const px = startX + (endX - startX) * t;
        const pz = startZ + (endZ - startZ) * t;

        for (const side of [-0.12, 0.12]) {
            const fp = new THREE.Mesh(geo, wetMat);
            fp.rotation.x = -Math.PI / 2;
            fp.rotation.z =
                Math.atan2(endX - startX, endZ - startZ) + (side > 0 ? 0.05 : -0.05);
            fp.position.set(
                px + (side > 0 ? side : side * 0.7),
                0.004,
                pz + (side > 0 ? 0 : 0.15),
            );
            scene.add(fp);
        }
    }
}

function addMoldPatches(scene, x, z, half, H, moldMat) {
    const spots = [
        [x - half + 0.05, H - 0.6, z - half + 0.05, 1.2, 1.5, "nw"],
        [x + half - 0.05, H - 0.6, z - half + 0.05, 1.0, 1.3, "ne"],
        [x - half + 0.05, H - 0.6, z + half - 0.05, 1.5, 1.8, "sw"],
        [x + half - 0.05, H - 0.6, z + half - 0.05, 0.8, 1.0, "se"],

        [x - half + 0.05, 2.0, z + 3, 0.8, 0.9, "w"],
        [x + half - 0.05, 3.0, z - 6, 1.1, 1.0, "e"],
    ];

    for (const [px, py, pz, w, h, side] of spots) {
        const geo = new THREE.PlaneGeometry(w, h);
        const mesh = new THREE.Mesh(geo, moldMat);

        if (side === "nw" || side === "ne" || side === "sw" || side === "se") {
            if (side === "nw") {
                mesh.position.set(px, py, pz);
            } else if (side === "ne") {
                mesh.position.set(px, py, pz);
                mesh.rotation.y = -Math.PI / 2;
            } else if (side === "sw") {
                mesh.position.set(px, py, pz);
                mesh.rotation.y = Math.PI / 2;
            } else if (side === "se") {
                mesh.position.set(px, py, pz);
                mesh.rotation.y = Math.PI;
            }
        } else if (side === "w") {
            mesh.position.set(px, py, pz);
            mesh.rotation.y = Math.PI / 2;
        } else if (side === "e") {
            mesh.position.set(px, py, pz);
            mesh.rotation.y = -Math.PI / 2;
        }

        scene.add(mesh);
    }
}

function addCeilingLights(scene, x, z, half, H, metalMat) {
    const positions = [
        { x: x - 4, z: z - 4, on: true, flicker: false },
        { x: x + 4, z: z - 4, on: true, flicker: false },
        { x: x - 4, z: z + 4, on: false, flicker: false },
        { x: x + 4, z: z + 4, on: true, flicker: true },
    ];

    for (const p of positions) {
        const fixture = new THREE.Group();
        fixture.position.set(p.x, H - 0.5, p.z);

        const cable = new THREE.Mesh(
            new THREE.CylinderGeometry(0.01, 0.01, 0.5, 4),
            metalMat,
        );
        cable.position.y = 0.25;
        fixture.add(cable);

        const housing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.25, 0.18, 12),
            metalMat,
        );
        housing.position.y = -0.02;
        fixture.add(housing);

        const bulbMat = new THREE.MeshStandardMaterial({
            color: p.on ? "#e8e4c0" : "#2a2a22",
            emissive: p.on ? "#c0b890" : "#000000",
            emissiveIntensity: p.on ? 0.85 : 0,
            roughness: 0.4,
        });
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), bulbMat);
        bulb.position.y = -0.13;
        fixture.add(bulb);

        if (p.on) {
            const light = new THREE.PointLight("#e8e4c0", 0.85, 9, 2);
            light.position.y = -0.3;
            fixture.add(light);

            if (p.flicker) {
                const base = 0.85;
                fixture.onBeforeRender = () => {
                    const t = performance.now() * 0.001;
                    const n =
                        Math.sin(t * 0.9) * 0.4 +
                        Math.sin(t * 2.7) * 0.15 +
                        (Math.random() < 0.02 ? -0.8 : 0);
                    light.intensity = Math.max(0, base + n * 0.35);
                    bulbMat.emissiveIntensity = Math.max(0, 0.85 + n * 0.4);
                };
            }
        }

        scene.add(fixture);
    }
}

function addLifeRing(scene, x, y, z, metalMat) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#e8e4d8";
    ctx.fillRect(0, 0, 256, 256);

    ctx.fillStyle = "#b83a28";
    for (let i = 0; i < 8; i++) {
        const a0 = (i / 8) * Math.PI * 2;
        const a1 = a0 + Math.PI / 8;
        ctx.beginPath();
        ctx.moveTo(128, 128);
        ctx.arc(128, 128, 128, a0, a1);
        ctx.closePath();
        ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(128, 128, 70, 0, Math.PI * 2);
    ctx.fillStyle = "#e8e4d8";
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.1, 8, 24),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }),
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.set(x, y, z);
    scene.add(ring);

    const hook = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, 0.3, 4),
        metalMat,
    );
    hook.position.set(x, y + 0.5, z);
    scene.add(hook);
}

function addFloorDrain(scene, x, z, metalMat, darkMat) {
    const grate = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.4), darkMat);
    grate.position.set(x, 0.005, z);
    scene.add(grate);

    for (let i = -1; i <= 1; i++) {
        const bar = new THREE.Mesh(
            new THREE.BoxGeometry(0.4, 0.025, 0.03),
            metalMat,
        );
        bar.position.set(x, 0.015, z + i * 0.1);
        scene.add(bar);
    }
}

function addTowel(scene, x, z, mat) {
    const stack = new THREE.Group();
    stack.position.set(x, 0.48, z);

    for (let i = 0; i < 2; i++) {
        const towel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.32), mat);
        towel.position.y = i * 0.06;
        stack.add(towel);
    }

    scene.add(stack);
}

function addFlipFlop(scene, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const sole = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.02, 0.26),
        new THREE.MeshStandardMaterial({ color: "#4a2a2a", roughness: 0.9 }),
    );
    g.add(sole);

    for (const side of [-1, 1]) {
        const strap = new THREE.Mesh(
            new THREE.BoxGeometry(0.015, 0.008, 0.1),
            new THREE.MeshStandardMaterial({ color: "#8a7a3a", roughness: 0.8 }),
        );
        strap.position.set(side * 0.04, 0.015, 0.06);
        strap.rotation.y = side * 0.5;
        g.add(strap);
    }

    g.rotation.y = 0.8;
    scene.add(g);
}

function decoratePoolRoom(scene, poolRoom, coll) {
    const x = poolRoom.x;
    const z = poolRoom.z;
    const H = WALL_HEIGHT;
    const half = POOL_ROOM.half;
    const poolHalf = POOL_ROOM.poolHalf;

    const floorMat = createTileMaterial("#d8d5cc", "#9a978c", 9, 9);
    const wallMat = createTileMaterial("#e8e5dc", "#a8a59a", 9, 3);
    const ceilMat = createTileMaterial("#c0bdb4", "#7a776e", 9, 9);

    const metalMat = new THREE.MeshStandardMaterial({
        color: "#8a8a88",
        metalness: 0.85,
        roughness: 0.25,
    });
    const darkMetalMat = new THREE.MeshStandardMaterial({
        color: "#2a2a28",
        metalness: 0.55,
        roughness: 0.75,
    });
    const woodMat = new THREE.MeshStandardMaterial({
        color: "#4a3a28",
        roughness: 0.9,
    });
    const wetMat = new THREE.MeshStandardMaterial({
        color: "#0a1018",
        roughness: 0.15,
        metalness: 0.05,
        transparent: true,
        opacity: 0.55,
    });
    const whiteTowelMat = new THREE.MeshStandardMaterial({
        color: "#d8d4c8",
        roughness: 0.95,
    });
    const moldMat = new THREE.MeshStandardMaterial({
        color: "#2a3428",
        roughness: 1,
        transparent: true,
        opacity: 0.75,
    });

    const stripW = half - poolHalf;
    const stripY = 0.001;

    const floorStrip = (cx, cz, w, d) => {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(cx, stripY, cz);
        scene.add(mesh);
    };

    floorStrip(x, z - poolHalf - stripW / 2, half * 2, stripW);
    floorStrip(x, z + poolHalf + stripW / 2, half * 2, stripW);
    floorStrip(x - poolHalf - stripW / 2, z, stripW, poolHalf * 2);
    floorStrip(x + poolHalf + stripW / 2, z, stripW, poolHalf * 2);

    const wallTileH = H;
    const wallTileY = wallTileH / 2;

    const mkWall = (cx, cz, w, ry) => {
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, wallTileH), wallMat);
        mesh.position.set(cx, wallTileY, cz);
        mesh.rotation.y = ry;
        scene.add(mesh);
    };

    mkWall(x, z - half + 0.006, half * 2, 0);
    mkWall(x, z + half - 0.006, half * 2, Math.PI);
    const sideSpan = half - 2;
    mkWall(x - half + 0.006, z - (half + 2) / 2, sideSpan, Math.PI / 2);
    mkWall(x - half + 0.006, z + (half + 2) / 2, sideSpan, Math.PI / 2);
    mkWall(x + half - 0.006, z, half * 2, -Math.PI / 2);

    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(half * 2, half * 2),
        ceilMat,
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(x, H - 0.02, z);
    scene.add(ceiling);

    addBench(scene, x - 5, z - half + 0.5, 0, woodMat, metalMat);
    addBench(scene, x + 5, z - half + 0.5, 0, woodMat, metalMat);
    addBench(scene, x, z + half - 0.5, Math.PI, woodMat, metalMat);

    addLockers(scene, x - half + 0.05, z + 3.5, metalMat, darkMetalMat);

    addSign(
        scene,
        x - 3,
        3.8,
        z - half + 0.08,
        1.2,
        0.5,
        0,
        createSignTexture("NO RUNNING", "POOL RULES — SECTION 4", { border: true }),
    );

    addSign(
        scene,
        x + 4,
        3.8,
        z - half + 0.08,
        1.4,
        0.55,
        0,
        createSignTexture("DEEP END", "NO LIFEGUARD ON DUTY", {
            bg: "#8a2018",
            fg: "#e8e2d0",
        }),
    );

    addSign(
        scene,
        x + 3,
        3.0,
        z + half - 0.08,
        1.4,
        0.6,
        Math.PI,
        createSignTexture("POOL CLOSES", "6:00 PM SHARP", {
            bg: "#c8bfa2",
            fg: "#2a2015",
        }),
    );

    addSign(
        scene,
        x - 3,
        4.5,
        z + half - 0.08,
        1.2,
        0.5,
        Math.PI,
        createSignTexture("NO DIVING", "", {
            bg: "#8a2018",
            fg: "#e8e2d0",
            scratched: true,
        }),
    );

    for (let i = 0; i < 4; i++) {
        addShowerHead(scene, x - 6.5 + i * 1.1, z - half + 0.15, H - 0.3, metalMat);
    }

    addClock(scene, x + half - 0.05, 3.8, z - 4, metalMat);

    addFootprints(scene, x, z, poolHalf, half, wetMat);

    addMoldPatches(scene, x, z, half, H, moldMat);

    addCeilingLights(scene, x, z, half, H, darkMetalMat);

    addLifeRing(scene, x + half - 0.15, 2.6, z + 4, metalMat);

    addFloorDrain(scene, x - half + 2.5, z + 1, metalMat, darkMetalMat);

    addTowel(scene, x + 5, z - half + 0.5, whiteTowelMat);

    addFlipFlop(scene, x + 1.5, -5.99, z - 1);
}

export function createPool(scene, roomData) {
    const poolRoom = roomData[2];
    const invRoom = roomData[3];

    const poolWallMat = createTileMaterial("#e8e5dc", "#a8a59a", 4, 3);
    const poolFloorMat = createTileMaterial("#d8d5cc", "#9a978c", 4, 4);
    const tunnelMat = createTileMaterial("#c8c5bc", "#88857a", 10, 1.5);
    const shaftMat = createTileMaterial("#a8a59a", "#6a675e", 2, 3);
    const deepMat = new THREE.MeshStandardMaterial({
        color: "#0a1a1f",
        roughness: 0.95,
    });

    const metalMat = new THREE.MeshStandardMaterial({
        color: "#8a8a88",
        metalness: 0.85,
        roughness: 0.25,
    });
    const drainMat = new THREE.MeshStandardMaterial({
        color: "#050505",
        metalness: 0.4,
        roughness: 0.7,
    });

    const coll = scene.userData.collision;

    const PX0 = poolRoom.x - 4,
        PX1 = poolRoom.x + 4;
    const PZ0 = poolRoom.z - 4,
        PZ1 = poolRoom.z + 4;
    const PD = 6;
    const wY = -PD / 2 - 0.25;

    createBox(scene, coll, {
        x: PX0 - 0.25,
        y: wY,
        z: (PZ0 + PZ1) / 2,
        width: 0.5,
        height: PD,
        depth: PZ1 - PZ0 + 1,
        material: poolWallMat,
    });
    createBox(scene, coll, {
        x: (PX0 + PX1) / 2,
        y: wY,
        z: PZ0 - 0.25,
        width: PX1 - PX0 + 1,
        height: PD,
        depth: 0.5,
        material: poolWallMat,
    });
    createBox(scene, coll, {
        x: (PX0 + PX1) / 2,
        y: wY,
        z: PZ1 + 0.25,
        width: PX1 - PX0 + 1,
        height: PD,
        depth: 0.5,
        material: poolWallMat,
    });

    createBox(scene, coll, {
        x: PX1 + 0.25,
        y: wY,
        z: -3,
        width: 0.5,
        height: PD,
        depth: 2,
        material: poolWallMat,
    });
    createBox(scene, coll, {
        x: PX1 + 0.25,
        y: wY,
        z: 3,
        width: 0.5,
        height: PD,
        depth: 2,
        material: poolWallMat,
    });
    createBox(scene, coll, {
        x: PX1 + 0.25,
        y: -2.25,
        z: 0,
        width: 0.5,
        height: 3.5,
        depth: 4,
        material: poolWallMat,
    });

    createBox(scene, coll, {
        x: (PX0 + PX1) / 2,
        y: -PD - 0.25,
        z: (PZ0 + PZ1) / 2,
        width: PX1 - PX0,
        height: 0.5,
        depth: PZ1 - PZ0,
        material: poolFloorMat,
        solid: false,
    });

    const pcx = (PX0 + PX1) / 2;
    const pcz = (PZ0 + PZ1) / 2;

    addDrain(scene, pcx, -PD - 0.01, pcz, metalMat, drainMat);
    addLadder(scene, PX0 + 0.15, 0.5, -PD + 0.4, pcz, metalMat);
    addWaterLineStain(scene, PX0, PX1, PZ0, PZ1);
    addUnderwaterLights(scene, [
        [PX0 + 1.5, -PD + 0.4, pcz],
        [PX1 - 1.5, -PD + 0.4, pcz],
    ]);

    createCausticPlane(scene, PX0, PX1, PZ0, PZ1, -PD + 0.015);

    const TX0 = PX1,
        TX1 = invRoom.x - 2;
    const TZ0 = -2,
        TZ1 = 2,
        TY0 = -6,
        TY1 = -4;
    const tCx = (TX0 + TX1) / 2,
        tCz = (TZ0 + TZ1) / 2;

    createBox(scene, coll, {
        x: tCx,
        y: TY0 - 0.25,
        z: tCz,
        width: TX1 - TX0,
        height: 0.5,
        depth: TZ1 - TZ0,
        material: deepMat,
        solid: false,
    });
    createBox(scene, coll, {
        x: tCx,
        y: TY1 + 0.25,
        z: tCz,
        width: TX1 - TX0,
        height: 0.5,
        depth: TZ1 - TZ0,
        material: tunnelMat,
    });
    createBox(scene, coll, {
        x: tCx,
        y: (TY0 + TY1) / 2,
        z: TZ0 - 0.25,
        width: TX1 - TX0,
        height: TY1 - TY0,
        depth: 0.5,
        material: tunnelMat,
    });
    createBox(scene, coll, {
        x: tCx,
        y: (TY0 + TY1) / 2,
        z: TZ1 + 0.25,
        width: TX1 - TX0,
        height: TY1 - TY0,
        depth: 0.5,
        material: tunnelMat,
    });

    const SX0 = invRoom.x - 2,
        SX1 = invRoom.x + 2;
    const SZ0 = invRoom.z - 2,
        SZ1 = invRoom.z + 2;
    const sCx = invRoom.x,
        sCz = invRoom.z;

    createBox(scene, coll, {
        x: SX1 + 0.25,
        y: -3,
        z: sCz,
        width: 0.5,
        height: 6,
        depth: SZ1 - SZ0 + 1,
        material: shaftMat,
    });
    createBox(scene, coll, {
        x: sCx,
        y: -3,
        z: SZ0 - 0.25,
        width: SX1 - SX0 + 1,
        height: 6,
        depth: 0.5,
        material: shaftMat,
    });
    createBox(scene, coll, {
        x: sCx,
        y: -3,
        z: SZ1 + 0.25,
        width: SX1 - SX0 + 1,
        height: 6,
        depth: 0.5,
        material: shaftMat,
    });
    createBox(scene, coll, {
        x: SX0 - 0.25,
        y: -1.75,
        z: sCz,
        width: 0.5,
        height: 3.5,
        depth: SZ1 - SZ0,
        material: shaftMat,
    });
    createBox(scene, coll, {
        x: sCx,
        y: -6.25,
        z: sCz,
        width: SX1 - SX0,
        height: 0.5,
        depth: SZ1 - SZ0,
        material: deepMat,
        solid: false,
    });
    addShaftRim(scene, sCx, sCz);

    const waterMat = createWaterMaterial();
    const updateTime = () => {
        waterMat.uniforms.uTime.value = performance.now() * 0.001;
    };

    const poolWater = new THREE.Mesh(
        new THREE.PlaneGeometry(PX1 - PX0, PZ1 - PZ0),
        waterMat,
    );
    poolWater.rotation.x = -Math.PI / 2;
    poolWater.position.set(pcx, WATER_LEVEL, pcz);
    poolWater.onBeforeRender = updateTime;
    scene.add(poolWater);

    const shaftWater = new THREE.Mesh(
        new THREE.PlaneGeometry(SX1 - SX0, SZ1 - SZ0),
        waterMat,
    );
    shaftWater.rotation.x = -Math.PI / 2;
    shaftWater.position.set(sCx, WATER_LEVEL, sCz);
    shaftWater.onBeforeRender = updateTime;
    scene.add(shaftWater);

    decoratePoolRoom(scene, poolRoom, coll);

    return [poolWater, shaftWater];
}
