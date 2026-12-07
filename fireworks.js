const COLORS = ["#ffd166", "#ff6b6b", "#a8e6cf", "#91c8ff", "#e7a7ff"];

export function createFireworks() {
    const canvas = document.getElementById("fireworks-canvas");
    const modal = document.getElementById("birthday-card-modal");
    const context = canvas?.getContext("2d");
    if (!canvas || !modal || !context) {
        throw new Error("No se pudo iniciar la animación de confeti.");
    }

    let width = 0;
    let height = 0;
    let wasOpen = false;
    const particles = [];

    const resize = () => {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const addConfetti = (count, spreadAcrossScreen = false) => {
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * width,
                y: spreadAcrossScreen
                    ? Math.random() * height * 0.45
                    : -Math.random() * 40,
                vx: (Math.random() - 0.5) * 70,
                vy: 45 + Math.random() * 100,
                age: 0,
                rotation: Math.random() * Math.PI * 2,
                rotationSpeed: (Math.random() - 0.5) * 8,
                sway: Math.random() * Math.PI * 2,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                width: 4 + Math.random() * 5,
                height: 7 + Math.random() * 8,
            });
        }
    };

    resize();
    window.addEventListener("resize", resize);

    return {
        update(delta, elapsed) {
            if (modal.hidden) {
                particles.length = 0;
                wasOpen = false;
                context.clearRect(0, 0, width, height);
                return;
            }

            if (!wasOpen) {
                addConfetti(120, true);
                wasOpen = true;
            }

            context.clearRect(0, 0, width, height);
            for (let i = particles.length - 1; i >= 0; i--) {
                const particle = particles[i];
                particle.age += delta;
                if (
                    particle.y > height + 20 ||
                    particle.x < -30 ||
                    particle.x > width + 30
                ) {
                    particles.splice(i, 1);
                    continue;
                }

                particle.x +=
                    (particle.vx + Math.sin(particle.age * 5 + particle.sway) * 18) *
                    delta;
                particle.y += particle.vy * delta;
                particle.vy += 18 * delta;
                particle.rotation += particle.rotationSpeed * delta;

                context.fillStyle = particle.color;
                context.save();
                context.translate(particle.x, particle.y);
                context.rotate(particle.rotation);
                context.fillRect(
                    -particle.width / 2,
                    -particle.height / 2,
                    particle.width,
                    particle.height,
                );
                context.restore();
            }
        },
    };
}
