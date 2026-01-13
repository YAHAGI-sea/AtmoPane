import { useEffect, useRef } from 'react';

export default function Visualizer({ rainAmount, windSpeed }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        let animationId;
        let drops = [];
        let width = canvas.width;
        let height = canvas.height;

        // Resize handler
        const handleResize = () => {
            // Double check window dims
            if (window.innerWidth === 0 || window.innerHeight === 0) return;
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            width = canvas.width;
            height = canvas.height;
        };

        window.addEventListener('resize', handleResize);
        handleResize();

        // Particle System
        const createDrops = (count) => {
            // Manage array size based on intensity
            if (drops.length < count) {
                for (let i = drops.length; i < count; i++) {
                    drops.push({
                        x: Math.random() * width,
                        y: Math.random() * height,
                        z: Math.random() * 0.5 + 0.5, // Depth for parallax
                        len: Math.random() * 20 + 10,
                        speed: Math.random() * 10 + 20
                    });
                }
            } else if (drops.length > count) {
                drops.splice(count);
            }
        };

        // Glass Drops ( droplets hitting the screen)
        let glassDrops = [];

        const createGlassDrops = () => {
            // Chance to spawn a new drop on glass
            // Higher rainAmount = higher chance
            if (Math.random() < (rainAmount * 0.005)) {
                glassDrops.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: Math.random() * 2 + 1,
                    alpha: Math.random() * 0.5 + 0.3,
                    life: Math.random() * 100 + 50
                });
            }
        };

        const update = () => {
            // Map rain amount to drop count (0-100 -> 0-2000 drops)
            // Cap at reasonable max for performance
            const targetCount = Math.min(Math.floor(rainAmount * 30), 5000);
            createDrops(targetCount);
            createGlassDrops();

            // Wind moves drops horizontally
            // windSpeed 0-50 m/s
            // Map to pixels per frame drift (Increased multiplier for more dramatic effect)
            const windDrift = windSpeed * 1.5;

            // Rain speed increases slightly with intensity (heavier drops fall faster)
            const rainGravity = 15 + (rainAmount * 0.1);

            // --- DRAW PARK SCENE ---

            // Sky Gradient (Darkens with rain, but start lighter)
            const skyDarkness = Math.min(rainAmount * 1.5, 150); // Cap darkness
            // Base: Lighter Twilight/Overcast Blue
            const skyCol1 = `rgb(${40 - skyDarkness / 10}, ${50 - skyDarkness / 8}, ${80 - skyDarkness / 5})`;
            const skyCol2 = `rgb(${60 - skyDarkness / 8}, ${70 - skyDarkness / 6}, ${100 - skyDarkness / 4})`;
            const grad = ctx.createLinearGradient(0, 0, 0, height);
            grad.addColorStop(0, skyCol1);
            grad.addColorStop(1, skyCol2);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, width, height);

            // Ground / Pond Area
            const groundY = height * 0.75;

            // Draw Pond
            ctx.fillStyle = `rgba(10, 15, 30, 0.8)`;
            ctx.beginPath();
            ctx.ellipse(width / 2, height, width * 0.8, height * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();

            // Pond Ripples
            // Chance based on rain
            if (Math.random() < rainAmount * 0.05) {
                ctx.strokeStyle = `rgba(100, 150, 200, 0.3)`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                const rx = width / 2 + (Math.random() - 0.5) * width * 1.2;
                const ry = height - Math.random() * (height * 0.25);
                // Only draw if within reasonable bounds (simple check)
                if (ry > groundY) {
                    ctx.ellipse(rx, ry, Math.random() * 20 + 5, Math.random() * 5 + 2, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }

            // Trees
            // Simple fractal-ish or just lines for now due to canvas performace
            const drawTree = (x, y, h, w, angle) => {
                ctx.save();
                ctx.translate(x, y);
                // Wind affects the angle of the tree
                // Skew based on windSpeed
                const windBend = (windSpeed * 0.02) * (Math.sin(Date.now() / 500 + x) * 0.2 + 1); // Add visible oscillation
                ctx.rotate(angle + windBend);

                // Trunk
                ctx.fillStyle = '#1a120b';
                ctx.fillRect(-w / 2, -h, w, h);

                // Leaves / Branches
                ctx.fillStyle = `rgba(20, 60, 30, ${0.6 - rainAmount * 0.002})`; // Leaves darken/fade in heavy rain
                ctx.beginPath();
                ctx.arc(0, -h, w * 4, 0, Math.PI * 2);
                ctx.fill();

                ctx.restore();
            };

            // Draw a few trees
            drawTree(width * 0.2, groundY, 150, 20, 0);
            drawTree(width * 0.8, groundY, 120, 15, 0);
            drawTree(width * 0.5, groundY + 50, 180, 25, 0); // Foreground

            // --- PERSON WITH UMBRELLA ---
            // Position: Foreground, slightly off-center
            const px = width * 0.7; // Moved slightly more right
            const py = groundY + 50;
            // Larger scale
            const pScale = 1.5;

            ctx.save();
            ctx.translate(px, py);
            ctx.scale(pScale, pScale); // Apply scale

            // Wind interaction: Person leans into wind, Umbrella tilts to block rain
            // windSpeed is 0-50+. Positive wind means blowing to the RIGHT.
            // Rain falls to the Right.
            // Tilt should be negative (Left) to block rain.
            const leanAngle = Math.max(-0.5, -windSpeed * 0.015);
            ctx.rotate(leanAngle);

            // Silhouette color - slightly lighter than black for visibility against dark trees
            ctx.fillStyle = '#2a2a2a';
            ctx.strokeStyle = 'rgba(200, 200, 200, 0.3)'; // Rim light effect
            ctx.lineWidth = 1;

            // Legs
            ctx.fillRect(-10, -40, 8, 40);
            ctx.strokeRect(-10, -40, 8, 40);
            ctx.fillRect(2, -40, 8, 40);
            ctx.strokeRect(2, -40, 8, 40);

            // Torso
            ctx.fillRect(-12, -90, 24, 50);
            ctx.strokeRect(-12, -90, 24, 50);

            // Head
            ctx.beginPath();
            ctx.arc(0, -100, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Arms (Holding umbrella)
            ctx.beginPath();
            ctx.moveTo(-5, -85);
            ctx.lineTo(15, -70); // Hand position
            ctx.stroke();

            // UMBRELLA
            // Pivot at hand
            ctx.translate(15, -70);
            // Umbrella tilts MORE against the wind
            const umbrellaTilt = Math.max(-1.2, -windSpeed * 0.03);
            ctx.rotate(umbrellaTilt);

            ctx.fillStyle = '#111';
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;

            // Shaft
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -50);
            ctx.stroke();

            // Canopy
            ctx.beginPath();
            ctx.arc(0, -50, 45, Math.PI, 0); // Semi-circle top
            ctx.lineTo(45, -50);
            ctx.lineTo(0, -50);
            ctx.fill();

            ctx.restore();
            // --- END PERSON ---

            // --- END PARK SCENE ---

            // WIND STREAKS (Visualizing air movement)
            if (windSpeed > 5) {
                const streakCount = Math.floor(windSpeed * 2);
                ctx.strokeStyle = `rgba(255, 255, 255, ${windSpeed * 0.002})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                for (let k = 0; k < streakCount; k++) {
                    const sx = Math.random() * width;
                    const sy = Math.random() * height;
                    const slen = Math.random() * 50 + 50 + (windSpeed * 5);
                    ctx.moveTo(sx, sy);
                    ctx.lineTo(sx + slen, sy + slen * 0.1); // Horizontal-ish streak
                }
                ctx.stroke();
            }

            // Draw Falling Drops
            ctx.strokeStyle = 'rgba(200, 220, 255, 0.8)'; // Brighter
            ctx.lineWidth = 2; // Thicker
            ctx.beginPath();

            for (let i = 0; i < drops.length; i++) {
                const d = drops[i];

                // Update position
                d.x += windDrift * d.z;
                d.y += (d.speed + rainGravity) * d.z;

                // Wrap around
                if (d.y > height) {
                    d.y = -d.len;
                    d.x = Math.random() * width;
                }
                if (d.x > width) {
                    d.x = 0;
                } else if (d.x < 0) {
                    d.x = width;
                }

                // Draw
                const dx = windDrift * d.z;
                const dy = d.len;

                ctx.moveTo(d.x, d.y);
                ctx.lineTo(d.x + dx, d.y + dy);
            }
            ctx.stroke();

            // Debug Info (Temporary, for verification)
            // ctx.fillStyle = 'rgba(255,255,255,0.5)';
            // ctx.font = '12px monospace';
            // ctx.fillText(`Rain: ${rainAmount} | Wind: ${windSpeed} | Drops: ${drops.length}`, 10, 20);

            // Standby Text
            if (rainAmount === 0 && windSpeed === 0) {
                ctx.fillStyle = 'rgba(255,255,255,0.3)';
                ctx.font = '20px sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText('Waiting for Weather Input...', width / 2, height / 2);
            }

            // Draw Glass Drops (Droplets on the window/screen)
            for (let i = glassDrops.length - 1; i >= 0; i--) {
                const gd = glassDrops[i];
                gd.life--;

                // Trickle down slightly if heavy rain
                if (rainAmount > 20 && Math.random() > 0.95) {
                    gd.y += 1;
                }

                if (gd.life <= 0) {
                    glassDrops.splice(i, 1);
                    continue;
                }

                ctx.fillStyle = `rgba(180, 200, 220, ${gd.alpha * (gd.life / 100)})`;
                ctx.beginPath();
                ctx.arc(gd.x, gd.y, gd.r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Simple fog/mist layer for high wind
            if (windSpeed > 10) {
                ctx.fillStyle = `rgba(200, 210, 230, ${Math.min(windSpeed * 0.002, 0.2)})`;
                ctx.fillRect(0, 0, width, height);
            }

            animationId = requestAnimationFrame(update);
        };

        update();

        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationId);
        };
    }, [rainAmount, windSpeed]);

    return (
        <canvas
            ref={canvasRef}
            style={{ display: 'block', width: '100vw', height: '100vh' }}
        />
    );
}
