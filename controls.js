import {
    PLAYER_SPEED,
    PLAYER_RADIUS,
    EYE_HEIGHT,
    MOUSE_SENSITIVITY,
    GRAVITY,
    SWIM_SPEED,
    SWIM_VERTICAL_SPEED,
    WATER_LEVEL,
} from "./config.js";
import { isUnderwater } from "./decorations/pool.js";

export class FirstPersonControls {
    constructor(camera, player, collision) {
        this.camera = camera;
        this.player = player;
        this.collision = collision;

        this.yaw = 0;
        this.pitch = 0;
        this.keys = {};
        this.locked = false;
        this.velocityY = 0;
        this.isSwimming = false;
        this.walkVelocity = { x: 0, z: 0 };
        this.walkPhase = 0;
        this.walkBob = 0;

        document.addEventListener("click", (event) => {
            if (event.target.closest?.("#birthday-card-modal")) return;
            if (!this.locked) document.body.requestPointerLock();
        });
        document.addEventListener("pointerlockchange", () => {
            this.locked = document.pointerLockElement !== null;
            document.getElementById("hint")?.classList.toggle("hidden", this.locked);
        });
        document.addEventListener("mousemove", (e) => {
            if (!this.locked) return;
            this.yaw -= e.movementX * MOUSE_SENSITIVITY;
            this.pitch -= e.movementY * MOUSE_SENSITIVITY;
            const lim = Math.PI / 2 - 0.05;
            this.pitch = Math.max(-lim, Math.min(lim, this.pitch));
        });
        window.addEventListener("keydown", (e) => {
            const k = e.key.toLowerCase();
            this.keys[k] = true;
            this.keys[e.code.toLowerCase()] = true;
            if (
                [
                    "w",
                    "a",
                    "s",
                    "d",
                    "arrowup",
                    "arrowdown",
                    "arrowleft",
                    "arrowright",
                    " ",
                ].includes(k)
            ) {
                e.preventDefault();
            }
        });
        window.addEventListener("keyup", (e) => {
            const k = e.key.toLowerCase();
            this.keys[k] = false;
            this.keys[e.code.toLowerCase()] = false;
        });

        this.camera.rotation.order = "YXZ";
        this._apply();
    }

    _apply() {
        const p = this.player.position;
        const bob = Math.sin(this.walkPhase) * 0.035 * this.walkBob;
        this.camera.position.set(p.x, p.y + EYE_HEIGHT + bob, p.z);
        this.camera.rotation.set(this.pitch, this.yaw, 0);
        this.camera.rotation.z =
            Math.sin(this.walkPhase * 0.5) * 0.0025 * this.walkBob;
    }

    update(delta) {
        const p = this.player.position;

        const submerged = isUnderwater(p.x, p.y, p.z) && p.y < WATER_LEVEL;

        if (submerged) this.isSwimming = true;

        if (this.isSwimming) this._swim(delta);
        else this._walk(delta);

        this._apply();
    }

    _walk(delta) {
        const p = this.player.position;

        let f = 0,
            s = 0;
        if (this.keys["w"] || this.keys["arrowup"]) f += 1;
        if (this.keys["s"] || this.keys["arrowdown"]) f -= 1;
        if (this.keys["a"] || this.keys["arrowleft"]) s -= 1;
        if (this.keys["d"] || this.keys["arrowright"]) s += 1;
        const len = Math.hypot(f, s);
        let targetX = 0;
        let targetZ = 0;
        if (len > 0) {
            f /= len;
            s /= len;
            const fx = -Math.sin(this.yaw),
                fz = -Math.cos(this.yaw);
            const rx = Math.cos(this.yaw),
                rz = -Math.sin(this.yaw);
            targetX = (fx * f + rx * s) * PLAYER_SPEED;
            targetZ = (fz * f + rz * s) * PLAYER_SPEED;
        }

        const blend = 1 - Math.exp(-12 * delta);
        this.walkVelocity.x += (targetX - this.walkVelocity.x) * blend;
        this.walkVelocity.z += (targetZ - this.walkVelocity.z) * blend;
        const dx = this.walkVelocity.x * delta;
        const dz = this.walkVelocity.z * delta;
        if (!this.collision.isBlocked(p.x + dx, p.y, p.z, PLAYER_RADIUS)) p.x += dx;
        else this.walkVelocity.x = 0;
        if (!this.collision.isBlocked(p.x, p.y, p.z + dz, PLAYER_RADIUS)) p.z += dz;
        else this.walkVelocity.z = 0;

        const walkAmount = Math.min(
            Math.hypot(this.walkVelocity.x, this.walkVelocity.z) / PLAYER_SPEED,
            1,
        );
        this.walkBob += (walkAmount - this.walkBob) * blend;
        if (walkAmount > 0.02) this.walkPhase += delta * (7 + walkAmount * 2);

        const ground = this.collision.getGroundY(p.x, p.z, p.y + 0.1);
        if (ground === -Infinity) {
            this.velocityY -= GRAVITY * delta;
            p.y += this.velocityY * delta;
        } else if (p.y > ground + 0.05) {
            this.velocityY -= GRAVITY * delta;
            p.y += this.velocityY * delta;
            if (p.y <= ground) {
                p.y = ground;
                this.velocityY = 0;
            }
        } else {
            p.y = ground;
            this.velocityY = 0;
        }

        if (isUnderwater(p.x, p.y, p.z) && p.y < WATER_LEVEL) {
            this.isSwimming = true;
            this.velocityY = 0;
            this.walkVelocity.x = 0;
            this.walkVelocity.z = 0;
        }
    }

    _swim(delta) {
        const p = this.player.position;
        this.walkBob += (0 - this.walkBob) * (1 - Math.exp(-8 * delta));

        const cp = Math.cos(this.pitch),
            sp = Math.sin(this.pitch);
        const fx = -Math.sin(this.yaw) * cp;
        const fy = sp;
        const fz = -Math.cos(this.yaw) * cp;
        const rx = Math.cos(this.yaw);
        const rz = -Math.sin(this.yaw);

        let f = 0,
            s = 0,
            v = 0;
        if (this.keys["w"] || this.keys["arrowup"]) f += 1;
        if (this.keys["s"] || this.keys["arrowdown"]) f -= 1;
        if (this.keys["a"] || this.keys["arrowleft"]) s -= 1;
        if (this.keys["d"] || this.keys["arrowright"]) s += 1;
        if (this.keys[" "]) v += 1;
        if (this.keys["shift"]) v -= 1;

        const len = Math.hypot(f, s);
        if (len > 0) {
            f /= len;
            s /= len;
        }

        const sp2 = SWIM_SPEED * delta;
        const vx = (fx * f + rx * s) * sp2;
        const vy = fy * f * sp2 + v * SWIM_VERTICAL_SPEED * delta;
        const vz = (fz * f + rz * s) * sp2;

        if (!this.collision.isBlocked(p.x + vx, p.y, p.z, PLAYER_RADIUS)) p.x += vx;
        if (!this.collision.isBlocked(p.x, p.y, p.z + vz, PLAYER_RADIUS)) p.z += vz;
        p.y += vy;

        const ground = this.collision.getGroundY(p.x, p.z, p.y + 0.1);
        if (ground !== -Infinity && p.y < ground) p.y = ground;

        if (p.y > WATER_LEVEL - 0.15 && vy > 0) {
            const exit = this._findExitGround(p.x, p.z);
            if (exit) {
                p.x += exit.ox;
                p.z += exit.oz;
                p.y = exit.ground;
                this.velocityY = 0;
                this.isSwimming = false;
                return;
            }
        }

        if (!isUnderwater(p.x, p.y, p.z) && p.y >= WATER_LEVEL) {
            this.isSwimming = false;
        }
    }

    _findExitGround(px, pz) {
        const offsets = [
            [0, 0],
            [0.8, 0],
            [-0.8, 0],
            [0, 0.8],
            [0, -0.8],
            [0.6, 0.6],
            [-0.6, 0.6],
            [0.6, -0.6],
            [-0.6, -0.6],
        ];
        for (const [ox, oz] of offsets) {
            const g = this.collision.getGroundY(px + ox, pz + oz, 1);
            if (g > WATER_LEVEL && g < 2) return { ground: g, ox, oz };
        }
        return null;
    }
}
