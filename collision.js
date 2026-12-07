import * as THREE from "three";

export class CollisionWorld {
    constructor() {
        this.solids = [];
        this.all = [];
    }

    register(mesh, blocksMovement = true) {
        mesh.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(mesh);
        this.all.push(box);
        if (blocksMovement) this.solids.push(box);
        return box;
    }

    isBlocked(x, y, z, radius) {
        for (const b of this.solids) {
            if (
                x + radius > b.min.x &&
                x - radius < b.max.x &&
                z + radius > b.min.z &&
                z - radius < b.max.z &&
                y + 1.6 > b.min.y &&
                y < b.max.y
            )
                return true;
        }
        return false;
    }

    getGroundY(x, z, maxY, radius = 0) {
        let best = -Infinity;
        for (const b of this.all) {
            if (
                x + radius > b.min.x &&
                x - radius < b.max.x &&
                z + radius > b.min.z &&
                z - radius < b.max.z &&
                b.max.y <= maxY + 0.05
            ) {
                if (b.max.y > best) best = b.max.y;
            }
        }
        return best;
    }
}
