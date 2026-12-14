import { useEffect, useRef } from "react";

type Vec2 = {
  x: number;
  y: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  depth: number;
  phase: number;
  frequency: number;
  age: number;
  lifetime: number;
  bokeh: boolean;
  connectionCount: number;
};

type BoltPath = {
  points: Vec2[];
  delay: number;
  intensity: number;
  weight: number;
};

type ProtectedArea = {
  rect: DOMRect;
  margin: number;
};

type LightningEvent = {
  startedAt: number;
  duration: number;
  origin: Vec2;
  paths: BoltPath[];
  pulses: { at: number; strength: number }[];
  peakIntensity: number;
};

type CursorState = {
  x: number;
  y: number;
  active: boolean;
  lastMoved: number;
  pointerType: "mouse" | "touch" | "pen" | "";
};

const random = (min: number, max: number) =>
  min + Math.random() * (max - min);

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const smoothstep = (a: number, b: number, value: number) => {
  const t = clamp((value - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function createJaggedPath(
  start: Vec2,
  end: Vec2,
  roughness: number,
  depth = 5,
): Vec2[] {
  let points: Vec2[] = [start, end];
  let displacement = roughness;

  for (let iteration = 0; iteration < depth; iteration++) {
    const next: Vec2[] = [points[0]];

    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy) || 1;

      const midpoint = {
        x: (a.x + b.x) * 0.5,
        y: (a.y + b.y) * 0.5,
      };

      const offset = random(-displacement, displacement);

      next.push({
        x: midpoint.x - (dy / distance) * offset,
        y: midpoint.y + (dx / distance) * offset,
      });

      next.push(b);
    }

    points = next;
    displacement *= 0.55;
  }

  return points;
}

function createParticle(width: number, height: number): Particle {
  const depth = random(0.35, 1.3);
  const lifetime = random(6500, 15000);

  return {
    x: random(0, width),
    y: random(0, height),

    vx: random(-4.5, 4.5) * depth,
    vy: random(-7.5, -1.4) * depth,

    radius: random(0.45, 1.65),
    opacity: random(0.35, 0.9),

    depth,
    phase: random(0, Math.PI * 2),
    frequency: random(0.6, 2.0),

    age: random(0, lifetime * 0.65),
    lifetime,

    bokeh: Math.random() < 0.065,
    connectionCount: 0,
  };
}

function pointInsideExpandedRect(
  point: Vec2,
  rect: DOMRect,
  margin: number,
) {
  return (
    point.x >= rect.left - margin &&
    point.x <= rect.right + margin &&
    point.y >= rect.top - margin &&
    point.y <= rect.bottom + margin
  );
}

function createLightning(
  width: number,
  height: number,
  now: number,
  protectedAreas: ProtectedArea[],
): LightningEvent | null {
  let mainPoints: Vec2[] = [];
  let origin: Vec2 = { x: width * 0.8, y: 0 };
  const intersectsProtectedArea = (points: Vec2[]) =>
    protectedAreas.some(({ rect, margin }) =>
      points.some((point) =>
        pointInsideExpandedRect(point, rect, margin),
      ),
    );
  let hasSafeMainPath = false;

  // Prefer the outer sides of the screen to avoid the main content.
  for (let attempt = 0; attempt < 8; attempt++) {
    const rightSide = Math.random() > 0.5;

    origin = {
      x: rightSide
        ? random(width * 0.94, width * 0.985)
        : random(width * 0.015, width * 0.06),
      y: random(height * 0.1, height * 0.18),
    };

    const angle =
      Math.PI / 2 +
      (rightSide ? -1 : 1) * random(0.12, 0.38);
    const length = random(height * 0.22, height * 0.4);

    const end = {
      x: clamp(
        origin.x + Math.cos(angle) * length,
        8,
        width - 8,
      ),
      y: clamp(
        origin.y + Math.sin(angle) * length,
        8,
        height * 0.75,
      ),
    };

    mainPoints = createJaggedPath(
      origin,
      end,
      Math.min(length * 0.14, width * 0.022),
      6,
    );

    if (!intersectsProtectedArea(mainPoints)) {
      hasSafeMainPath = true;
      break;
    }
  }

  if (!hasSafeMainPath) return null;

  const paths: BoltPath[] = [
    {
      points: mainPoints,
      delay: 0,
      intensity: 1,
      weight: 1,
    },
  ];

  const trunkAngle = Math.atan2(
    mainPoints[mainPoints.length - 1].y - origin.y,
    mainPoints[mainPoints.length - 1].x - origin.x,
  );

  const primaryBranchCount = Math.round(random(5, 9));

  for (let i = 0; i < primaryBranchCount; i++) {
    const index = Math.floor(
      random(6, mainPoints.length - 6),
    );

    const branchOrigin = mainPoints[index];
    const side = Math.random() > 0.5 ? 1 : -1;

    const angle =
      trunkAngle + side * random(0.48, 1.32);

    const length = random(height * 0.045, height * 0.16);

    const branchEnd = {
      x: clamp(
        branchOrigin.x + Math.cos(angle) * length,
        4,
        width - 4,
      ),
      y: clamp(
        branchOrigin.y + Math.sin(angle) * length,
        4,
        height - 4,
      ),
    };

    const branch = createJaggedPath(
      branchOrigin,
      branchEnd,
      length * 0.16,
      5,
    );

    if (intersectsProtectedArea(branch)) continue;

    paths.push({
      points: branch,
      delay: random(25, 115),
      intensity: random(0.58, 0.9),
      weight: random(0.48, 0.72),
    });

    if (Math.random() < 0.62) {
      const secondaryOrigin =
        branch[Math.floor(random(0.38, 0.72) * branch.length)];

      const secondaryAngle =
        angle + random(-0.82, 0.82);

      const secondaryLength = length * random(0.22, 0.52);

      const secondaryEnd = {
        x: clamp(
          secondaryOrigin.x +
            Math.cos(secondaryAngle) * secondaryLength,
          2,
          width - 2,
        ),
        y: clamp(
          secondaryOrigin.y +
            Math.sin(secondaryAngle) * secondaryLength,
          2,
          height - 2,
        ),
      };

      const secondaryPath = createJaggedPath(
        secondaryOrigin,
        secondaryEnd,
        secondaryLength * 0.17,
        4,
      );

      if (!intersectsProtectedArea(secondaryPath)) {
        paths.push({
          points: secondaryPath,
          delay: random(65, 165),
          intensity: random(0.34, 0.62),
          weight: random(0.24, 0.43),
        });
      }
    }
  }

  const pulses = [{ at: 0, strength: random(0.82, 1) }];

  if (Math.random() < 0.38) {
    pulses.push({ at: random(145, 215), strength: random(0.48, 0.76) });
  }

  if (Math.random() < 0.1) {
    pulses.push({ at: random(285, 390), strength: random(0.32, 0.58) });
  }

  return {
    startedAt: now,
    duration: random(1150, 1550),
    origin,
    paths,
    pulses,
    peakIntensity: random(0.62, 1),
  };
}

function drawLightningPath(
  ctx: CanvasRenderingContext2D,
  points: Vec2[],
  progress: number,
  alpha: number,
  intensity: number,
  weight: number,
) {
  if (points.length < 2 || progress <= 0 || alpha <= 0) {
    return;
  }

  const position = clamp(progress, 0, 1) * (points.length - 1);
  const complete = Math.floor(position);
  const partial = position - complete;

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);

  for (let i = 1; i <= complete; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }

  if (complete < points.length - 1 && partial > 0) {
    const a = points[complete];
    const b = points[complete + 1];

    ctx.lineTo(
      a.x + (b.x - a.x) * partial,
      a.y + (b.y - a.y) * partial,
    );
  }

  ctx.save();

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.globalCompositeOperation = "screen";

  // Wide, soft electric aura.
  ctx.globalAlpha = alpha * intensity * 0.5;
  ctx.strokeStyle = "rgba(15, 105, 255, 0.9)";
  ctx.lineWidth = 8 * weight;
  ctx.shadowColor = "rgba(0, 115, 255, 1)";
  ctx.shadowBlur = 25 * weight;
  ctx.stroke();

  // Bright cyan filament.
  ctx.globalAlpha = alpha * intensity * 0.9;
  ctx.strokeStyle = "rgba(70, 190, 255, 1)";
  ctx.lineWidth = 2.1 * weight;
  ctx.shadowColor = "rgba(45, 160, 255, 1)";
  ctx.shadowBlur = 12 * weight;
  ctx.stroke();

  // Fine icy-white electric core.
  ctx.globalAlpha = alpha * intensity;
  ctx.strokeStyle = "rgba(229, 248, 255, 1)";
  ctx.lineWidth = Math.max(0.35, 0.85 * weight);
  ctx.shadowColor = "rgba(190, 230, 255, 1)";
  ctx.shadowBlur = 5 * weight;
  ctx.stroke();

  ctx.restore();
}

export default function AmbientParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", {
      alpha: true,
    });

    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let width = 0;
    let height = 0;
    let dpr = 1;

    let particles: Particle[] = [];
    let lightning: LightningEvent | null = null;

    let frame = 0;
    let lastFrame = 0;
    let frameCounter = 0;
    let nextLightningAt = 0;

    let visible = !document.hidden;
    let destroyed = false;

    let portraitElement =
      document.querySelector<HTMLElement>(
        '[data-ambient-anchor="portrait"]',
      );

    let portraitRect: DOMRect | null = null;
    let portraitResizeObserver: ResizeObserver | null = null;
    let observedPortrait: HTMLElement | null = null;

    let cursor: CursorState = {
      x: -1000,
      y: -1000,
      active: false,
      lastMoved: 0,
      pointerType: "",
    };

    const updatePortraitRect = () => {
      const nextPortrait =
        document.querySelector<HTMLElement>(
          '[data-ambient-anchor="portrait"]',
        );

      if (
        nextPortrait !== portraitElement ||
        nextPortrait !== observedPortrait
      ) {
        if (observedPortrait) {
          portraitResizeObserver?.unobserve(observedPortrait);
        }

        portraitElement = nextPortrait;
        observedPortrait = nextPortrait;

        if (observedPortrait) {
          portraitResizeObserver?.observe(observedPortrait);
        }
      }

      portraitRect =
        portraitElement?.getBoundingClientRect() ?? null;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const compact = width < 640;

      const screenPixels = Math.max(1, width * height);
      const pixelBudget = compact ? 1250000 : 2600000;

      const budgetDpr = Math.sqrt(
        pixelBudget / screenPixels,
      );

      dpr = Math.min(
        window.devicePixelRatio || 1,
        compact ? 1.15 : 1.5,
        budgetDpr,
      );

      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(
        compact
          ? clamp((width * height) / 10500, 38, 100)
          : clamp((width * height) / 8500, 55, 165),
      );

      particles = Array.from(
        { length: count },
        () => createParticle(width, height),
      );

      updatePortraitRect();
      lightning = null;
      nextLightningAt =
        performance.now() + random(2400, 4200);
    };

    const resetParticle = (particle: Particle) => {
      const fresh = createParticle(width, height);

      Object.assign(particle, fresh);

      // Respawn outside the visible area, avoiding sudden appearance.
      particle.y = height + random(3, 24);
      particle.x = random(0, width);
      particle.age = 0;
    };

    const updatePortraitAura = (now: number) => {
      if (!portraitElement || !portraitRect) return;

      const centerX = portraitRect.left + portraitRect.width / 2;
      const centerY = portraitRect.top + portraitRect.height / 2;
      const radius = Math.min(portraitRect.width, portraitRect.height) / 2;
      const distanceToCenter = Math.hypot(
        cursor.x - centerX,
        cursor.y - centerY,
      );
      const distanceToRing = Math.abs(distanceToCenter - radius);
      const activity = cursor.active
        ? 1 - clamp((now - cursor.lastMoved) / 1500, 0, 1)
        : 0;
      const proximity =
        activity * (1 - clamp(distanceToRing / 185, 0, 1));

      portraitElement.style.setProperty(
        "--portrait-glow-size",
        `${Math.round(14 + proximity * 24)}px`,
      );

      portraitElement.style.setProperty(
        "--portrait-glow-alpha",
        (0.13 + proximity * 0.4).toFixed(2),
      );
    };

    const updateParticles = (
      delta: number,
      now: number,
      animate: boolean,
    ) => {
      const pointerActivity = cursor.active
        ? 1 - clamp((now - cursor.lastMoved) / 1600, 0, 1)
        : 0;
      const pointerRadius = cursor.pointerType === "touch" ? 190 : 155;

      for (const p of particles) {
        if (animate) {
          p.age += delta * 1000;

          if (p.age >= p.lifetime) {
            resetParticle(p);
          }

          // Gentle natural drifting.
          p.x += p.vx * delta;
          p.y += p.vy * delta;

          // Slight atmospheric floating.
          p.vx +=
            Math.sin(now * 0.0006 + p.phase) *
            2.2 *
            delta;

          // Interactive cursor field: particles bend around the pointer.
          if (pointerActivity > 0) {
            const dx = p.x - cursor.x;
            const dy = p.y - cursor.y;
            const distance = Math.hypot(dx, dy);

            if (distance > 1 && distance < pointerRadius) {
              const force = Math.pow(
                1 - distance / pointerRadius,
                2,
              );

              const strength =
                force * pointerActivity * 38 * delta;

              p.vx += (dx / distance) * strength;
              p.vy += (dy / distance) * strength;

              // Gentle tangential movement gives the field a fluid feel.
              p.vx +=
                (-dy / distance) *
                force *
                pointerActivity *
                9 *
                delta;
              p.vy +=
                (dx / distance) *
                force *
                pointerActivity *
                9 *
                delta;
            }
          }

          // Subtle orbital influence around the portrait frame.
          if (portraitRect) {
            const centerX =
              portraitRect.left + portraitRect.width / 2;

            const centerY =
              portraitRect.top + portraitRect.height / 2;

            const dx = p.x - centerX;
            const dy = p.y - centerY;
            const distance = Math.hypot(dx, dy);

            if (distance < 155 && distance > 5) {
              const proximity = 1 - distance / 155;

              p.vx +=
                (-dy / distance) *
                proximity *
                7 *
                delta;

              p.vy +=
                (dx / distance) *
                proximity *
                7 *
                delta;
            }
          }

          // Natural velocity damping and protection from runaway particles.
          const damping = Math.pow(0.985, delta * 60);

          p.vx *= damping;
          p.vy *= damping;

          p.vx = clamp(p.vx, -28, 28);
          p.vy = clamp(p.vy, -28, 28);

          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }
      }
    };

    const drawParticleConnections = (now: number) => {
      const pointerActivity = cursor.active
        ? 1 - clamp((now - cursor.lastMoved) / 1400, 0, 1)
        : 0;
      const range = width < 640 ? 84 : 112;
      const rangeSquared = range * range;

      for (const particle of particles) {
        particle.connectionCount = 0;
      }

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = "rgba(80, 175, 255, 1)";
      ctx.lineWidth = 0.6;

      for (let i = 0; i < particles.length - 1; i++) {
        const first = particles[i];

        if (first.connectionCount >= 2) continue;

        for (let j = i + 1; j < particles.length; j++) {
          const second = particles[j];

          if (
            second.connectionCount >= 2 ||
            Math.abs(first.depth - second.depth) > 0.5
          ) {
            continue;
          }

          const dx = second.x - first.x;
          const dy = second.y - first.y;
          const distanceSquared = dx * dx + dy * dy;

          if (distanceSquared > rangeSquared) continue;

          const distance = Math.sqrt(distanceSquared);
          const proximity = 1 - distance / range;
          let alpha =
            proximity *
            Math.min(first.opacity, second.opacity) *
            0.11;

          if (pointerActivity > 0) {
            const midpointX = (first.x + second.x) * 0.5;
            const midpointY = (first.y + second.y) * 0.5;
            const cursorDistance = Math.hypot(
              midpointX - cursor.x,
              midpointY - cursor.y,
            );

            if (cursorDistance < 150) {
              alpha *= 1 + (1 - cursorDistance / 150) * 0.7;
            }
          }

          if (alpha < 0.012) continue;

          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.moveTo(first.x, first.y);
          ctx.lineTo(second.x, second.y);
          ctx.stroke();
          first.connectionCount++;
          second.connectionCount++;

          if (first.connectionCount >= 2) break;
        }
      }

      ctx.restore();
    };

    const drawParticles = (
      now: number,
      animate: boolean,
    ) => {
      for (const p of particles) {
        const progress = clamp(
          p.age / p.lifetime,
          0,
          1,
        );

        // Smooth appearance and disappearance.
        const fadeIn = smoothstep(0, 0.22, progress);
        const fadeOut = 1 - smoothstep(0.68, 1, progress);

        const twinkle = animate
          ? 0.48 +
            (0.52 *
              (Math.sin(
                now * 0.001 * p.frequency + p.phase,
              ) +
                1)) /
              2
          : 0.75;

        const alpha =
          p.opacity * fadeIn * fadeOut * twinkle;

        if (alpha < 0.012) continue;

        if (p.bokeh) {
          const radius = p.radius * 3.2;

          const gradient = ctx.createRadialGradient(
            p.x,
            p.y,
            0,
            p.x,
            p.y,
            radius,
          );

          gradient.addColorStop(
            0,
            `rgba(226, 243, 255, ${alpha * 0.24})`,
          );

          gradient.addColorStop(
            0.35,
            `rgba(75, 165, 255, ${alpha * 0.12})`,
          );

          gradient.addColorStop(
            1,
            "rgba(40, 120, 255, 0)",
          );

          ctx.fillStyle = gradient;

          ctx.fillRect(
            p.x - radius,
            p.y - radius,
            radius * 2,
            radius * 2,
          );

          continue;
        }

        ctx.save();

        ctx.globalAlpha = alpha;
        ctx.beginPath();

        ctx.arc(
          p.x,
          p.y,
          p.radius,
          0,
          Math.PI * 2,
        );

        ctx.fillStyle = "rgba(224, 241, 255, 1)";
        ctx.shadowColor = "rgba(80, 170, 255, 0.9)";
        ctx.shadowBlur = 3 + p.depth * 5;

        ctx.fill();
        ctx.restore();
      }

      // A very soft light field following the mouse.
      const pointerActivity = cursor.active
        ? 1 - clamp((now - cursor.lastMoved) / 1700, 0, 1)
        : 0;

      if (pointerActivity > 0) {
        const idle = clamp(
          pointerActivity,
          0,
          1,
        );

        if (idle > 0) {
          const radius = cursor.pointerType === "touch" ? 128 : 105;

          const gradient = ctx.createRadialGradient(
            cursor.x,
            cursor.y,
            0,
            cursor.x,
            cursor.y,
            radius,
          );

          gradient.addColorStop(
            0,
            `rgba(45, 155, 255, ${0.07 * idle})`,
          );

          gradient.addColorStop(
            0.45,
            `rgba(40, 130, 255, ${0.03 * idle})`,
          );

          gradient.addColorStop(
            1,
            "rgba(0, 90, 255, 0)",
          );

          ctx.save();
          ctx.globalCompositeOperation = "screen";
          ctx.fillStyle = gradient;

          ctx.fillRect(
            cursor.x - radius,
            cursor.y - radius,
            radius * 2,
            radius * 2,
          );

          ctx.restore();
        }
      }
    };

    const drawLightning = (now: number) => {
      if (!lightning && now >= nextLightningAt) {
        const protectedAreas = Array.from(
          document.querySelectorAll<HTMLElement>(
            "h1, h2, h3, p, a, button, [data-ambient-anchor='portrait']",
          ),
        )
          .map((element): ProtectedArea => {
            const rect = element.getBoundingClientRect();
            const isPortrait = element.matches(
              '[data-ambient-anchor="portrait"]',
            );

            return {
              rect,
              margin: isPortrait
                ? clamp(rect.width * 0.055, 20, 34)
                : element.matches("h1, h2, h3, p")
                  ? width < 640
                    ? 2
                    : 18
                  : width < 640
                    ? 6
                    : 12,
            };
          })
          .filter(
            ({ rect }) =>
              rect.width > 0 &&
              rect.height > 0 &&
              rect.right > 0 &&
              rect.left < width &&
              rect.bottom > 0 &&
              rect.top < height,
          );

        lightning = createLightning(
          width,
          height,
          now,
          protectedAreas,
        );

        nextLightningAt = now + random(9500, 16000);
      }

      if (!lightning) return;

      const event = lightning;
      const age = now - event.startedAt;

      if (age >= event.duration) {
        lightning = null;
        return;
      }

      /*
       * Lightning must strike quickly.
       * It must NOT slowly draw like a decorative SVG line.
       */

      const drawingProgress = smoothstep(0, 115, age);
      let pulseIntensity = 0;

      for (const pulse of event.pulses) {
        const pulseAge = age - pulse.at;

        if (pulseAge < 0 || pulseAge > 130) continue;

        const attack = smoothstep(0, 16, pulseAge);
        const decay = 1 - smoothstep(48, 130, pulseAge);

        pulseIntensity = Math.max(
          pulseIntensity,
          pulse.strength * attack * decay,
        );
      }

      const afterglow =
        0.14 * (1 - smoothstep(170, event.duration, age));

      const intensity =
        event.peakIntensity * Math.max(pulseIntensity, afterglow);

      if (intensity <= 0.008) return;

      // Atmospheric blue illumination around the strike.
      const glowRadius = Math.min(
        260,
        Math.max(135, height * 0.24),
      );

      const glow = ctx.createRadialGradient(
        event.origin.x,
        event.origin.y,
        0,
        event.origin.x,
        event.origin.y,
        glowRadius,
      );

      glow.addColorStop(
        0,
        `rgba(30, 135, 255, ${intensity * 0.17})`,
      );

      glow.addColorStop(
        0.35,
        `rgba(0, 75, 210, ${intensity * 0.06})`,
      );

      glow.addColorStop(
        1,
        "rgba(0, 30, 100, 0)",
      );

      ctx.save();

      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = glow;

      ctx.fillRect(
        event.origin.x - glowRadius,
        event.origin.y - glowRadius,
        glowRadius * 2,
        glowRadius * 2,
      );

      ctx.restore();

      // Draw the trunk and all branches with slightly different timing.
      for (const path of event.paths) {
        const progress = smoothstep(path.delay, path.delay + 100, age);

        drawLightningPath(
          ctx,
          path.points,
          Math.min(drawingProgress, progress),
          intensity,
          path.intensity,
          path.weight,
        );
      }
    };

    const render = (
      now: number,
      delta: number,
      animate: boolean,
    ) => {
      ctx.clearRect(0, 0, width, height);

      updateParticles(delta, now, animate);
      drawParticleConnections(now);
      drawParticles(now, animate);

      if (animate) {
        drawLightning(now);
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    };

    const animationLoop = (now: number) => {
      if (
        destroyed ||
        !visible ||
        reducedMotion.matches
      ) {
        return;
      }

      frame = requestAnimationFrame(animationLoop);

      // Stable 30 FPS cap.
      if (now - lastFrame < 1000 / 30) return;

      const delta =
        lastFrame === 0
          ? 0
          : Math.min((now - lastFrame) / 1000, 0.05);

      lastFrame = now;
      frameCounter++;

      if (frameCounter % 12 === 0) {
        updatePortraitRect();
      }

      updatePortraitAura(now);
      render(now, delta, true);
    };

    const startAnimation = () => {
      cancelAnimationFrame(frame);

      if (destroyed || !visible) return;

      if (reducedMotion.matches) {
        render(performance.now(), 0, false);
        return;
      }

      lastFrame = 0;

      frame = requestAnimationFrame(animationLoop);
    };

    const recordPointer = (event: PointerEvent) => {
      cursor.x = event.clientX;
      cursor.y = event.clientY;
      cursor.active = true;
      cursor.lastMoved = performance.now();
      cursor.pointerType =
        event.pointerType === "touch"
          ? "touch"
          : event.pointerType === "pen"
            ? "pen"
            : "mouse";
    };

    const handlePointerLeave = () => {
      if (cursor.pointerType === "mouse") {
        cursor.active = false;
      }
    };

    const handlePointerEnd = () => {
      if (cursor.pointerType !== "mouse") {
        cursor.lastMoved = performance.now();
      }
    };

    const handleVisibility = () => {
      visible = !document.hidden;

      if (visible) {
        startAnimation();
      } else {
        cancelAnimationFrame(frame);
      }
    };

    const handleMotionChange = () => {
      lightning = null;
      startAnimation();
    };

    portraitResizeObserver = new ResizeObserver(updatePortraitRect);
    resize();

    window.addEventListener("resize", resize, {
      passive: true,
    });

    window.addEventListener(
      "pointermove",
      recordPointer,
      { passive: true },
    );

    window.addEventListener(
      "pointerdown",
      recordPointer,
      { passive: true },
    );

    window.addEventListener(
      "pointerleave",
      handlePointerLeave,
      { passive: true },
    );

    window.addEventListener(
      "pointerup",
      handlePointerEnd,
      { passive: true },
    );

    window.addEventListener(
      "pointercancel",
      handlePointerEnd,
      { passive: true },
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibility,
    );

    reducedMotion.addEventListener(
      "change",
      handleMotionChange,
    );

    startAnimation();

    return () => {
      destroyed = true;

      cancelAnimationFrame(frame);

      window.removeEventListener("resize", resize);
      window.removeEventListener(
        "pointermove",
        recordPointer,
      );
      window.removeEventListener(
        "pointerdown",
        recordPointer,
      );

      window.removeEventListener(
        "pointerleave",
        handlePointerLeave,
      );

      window.removeEventListener("pointerup", handlePointerEnd);
      window.removeEventListener("pointercancel", handlePointerEnd);

      document.removeEventListener(
        "visibilitychange",
        handleVisibility,
      );

      reducedMotion.removeEventListener(
        "change",
        handleMotionChange,
      );

      if (portraitElement) {
        portraitElement.style.removeProperty(
          "--portrait-glow-size",
        );

        portraitElement.style.removeProperty(
          "--portrait-glow-alpha",
        );
      }

      particles = [];
      lightning = null;
      portraitResizeObserver?.disconnect();
      portraitResizeObserver = null;
      observedPortrait = null;
      portraitElement = null;
      portraitRect = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="ambient-particles"
      aria-hidden="true"
    />
  );
}
