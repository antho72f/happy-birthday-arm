import * as THREE from "three";

function createWallpaperTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#aaa9a1";
    ctx.fillRect(0, 0, 512, 512);

    for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = "rgba(52, 54, 51, 0.15)";
        ctx.fillRect(x, 0, 2, 512);
        ctx.fillStyle = "rgba(241, 238, 222, 0.12)";
        ctx.fillRect(x + 3, 0, 2, 512);
    }

    for (let i = 0; i < 1400; i++) {
        const shade =
            i % 2 ? "rgba(45, 47, 45, 0.05)" : "rgba(240, 239, 230, 0.06)";
        ctx.fillStyle = shade;
        ctx.fillRect((i * 73) % 512, (i * 151) % 512, 1 + (i % 3), 1 + (i % 2));
    }

    for (let i = 0; i < 14; i++) {
        const x = (i * 97 + 31) % 512;
        const y = (i * 163 + 47) % 512;
        const stain = ctx.createRadialGradient(x, y, 2, x, y, 18 + (i % 4) * 7);
        stain.addColorStop(0, "rgba(54, 56, 52, 0.14)");
        stain.addColorStop(1, "rgba(54, 56, 52, 0)");
        ctx.fillStyle = stain;
        ctx.fillRect(x - 45, y - 45, 90, 90);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(5, 1);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

function createCarpetTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#77766f";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
        const light = i % 3 === 0;
        ctx.fillStyle = light
            ? "rgba(220, 218, 207, 0.10)"
            : "rgba(32, 34, 33, 0.12)";
        ctx.fillRect((i * 47) % 256, (i * 89) % 256, 1, 2 + (i % 4));
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(8, 8);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
}

const wallpaper = createWallpaperTexture();
const carpet = createCarpetTexture();

export const materials = {
    floor: new THREE.MeshStandardMaterial({
        color: "#c4c3bb",
        map: carpet,
        roughness: 1,
    }),
    walls: new THREE.MeshStandardMaterial({
        color: "#deddd5",
        map: wallpaper,
        roughness: 1,
    }),
    darkWall: new THREE.MeshStandardMaterial({ color: "#555750", roughness: 1 }),
    ceiling: new THREE.MeshStandardMaterial({ color: "#b5b4ac", roughness: 1 }),
    furniture: new THREE.MeshStandardMaterial({ color: "#514f47", roughness: 1 }),
    black: new THREE.MeshStandardMaterial({ color: "#020503", roughness: 0.9 }),
    green: new THREE.MeshBasicMaterial({ color: "#aaff65" }),
};
