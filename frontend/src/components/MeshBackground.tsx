import { useEffect, useRef } from 'react';

/**
 * MeshBackground — a canvas-drawn jittered triangular mesh.
 *
 * A grid of points is nudged slightly off-square; each cell is split into two
 * triangles. Every frame we paint two slowly-drifting radial "blobs" and a
 * field of floating particles for ambient movement, then stroke every triangle.
 *
 * A window mousemove listener stores the cursor position. For each triangle we
 * measure the distance from its center to the cursor; within a 200px radius the
 * glow rises as (1 - distance/200)^2, which boosts the stroke opacity (and adds
 * a faint fill) and shifts the color warm. A gentle baseline shimmer keeps the
 * whole field breathing even away from the pointer.
 */

const CELL = 64;            // grid spacing (px)
const JITTER = 0.42;        // how far points are nudged off-square (fraction of CELL)
const RADIUS = 200;         // cursor glow radius (px)
const PARTICLE_COUNT = 48;

// Accent palette (Catppuccin Mocha) — kept in sync with the design system.
const MESH = [137, 180, 250]; // blue
const WARM = [250, 179, 135]; // peach — proximity warm shift
const BLOBS = [
  [203, 166, 247], // purple
  [137, 180, 250], // blue
];

type Pt = { x: number; y: number };
type Tri = { a: Pt; b: Pt; c: Pt; cx: number; cy: number; phase: number };
type Particle = { x: number; y: number; vx: number; vy: number; r: number; a: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rgba = (c: number[], a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export default function MeshBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let triangles: Tri[] = [];
    let particles: Particle[] = [];
    let raf = 0;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const buildMesh = () => {
      const cols = Math.ceil(width / CELL) + 1;
      const rows = Math.ceil(height / CELL) + 1;

      // Jittered grid points — stable per build so the geometry doesn't swim.
      const pts: Pt[][] = [];
      for (let r = 0; r <= rows; r++) {
        const row: Pt[] = [];
        for (let c = 0; c <= cols; c++) {
          const jx = (Math.random() - 0.5) * 2 * JITTER * CELL;
          const jy = (Math.random() - 0.5) * 2 * JITTER * CELL;
          row.push({ x: c * CELL + jx, y: r * CELL + jy });
        }
        pts.push(row);
      }

      // Split each cell into two triangles.
      triangles = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tl = pts[r][c];
          const tr = pts[r][c + 1];
          const bl = pts[r + 1][c];
          const br = pts[r + 1][c + 1];
          for (const [a, b, cc] of [
            [tl, tr, bl],
            [tr, br, bl],
          ] as [Pt, Pt, Pt][]) {
            triangles.push({
              a,
              b,
              c: cc,
              cx: (a.x + b.x + cc.x) / 3,
              cy: (a.y + b.y + cc.y) / 3,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }

      particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 1.6 + 0.6,
        a: Math.random() * 0.4 + 0.15,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildMesh();
    };

    const drawBlobs = (t: number) => {
      ctx.globalCompositeOperation = 'lighter';
      BLOBS.forEach((color, i) => {
        const dir = i === 0 ? 1 : -1;
        const x = width * (0.5 + 0.32 * dir * Math.sin(t * 0.00007 + i * 2));
        const y = height * (0.5 + 0.3 * Math.cos(t * 0.00009 * dir + i));
        const rad = Math.max(width, height) * 0.42;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, rgba(color, 0.1));
        g.addColorStop(1, rgba(color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      });
    };

    const drawParticles = () => {
      ctx.globalCompositeOperation = 'lighter';
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        else if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        else if (p.y > height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = rgba([180, 200, 255], p.a);
        ctx.fill();
      }
    };

    const drawMesh = (t: number) => {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 1;
      const mx = mouse.current.x;
      const my = mouse.current.y;
      for (const tri of triangles) {
        const dx = tri.cx - mx;
        const dy = tri.cy - my;
        const d = Math.hypot(dx, dy);

        let glow = 0;
        if (d < RADIUS) {
          const k = 1 - d / RADIUS;
          glow = k * k; // squared proximity
        }

        // Gentle baseline shimmer so the whole field breathes.
        const shimmer = 0.5 + 0.5 * Math.sin(t * 0.0011 + tri.phase);
        const alpha = 0.04 + 0.045 * shimmer + glow * 0.55;

        const col = [
          lerp(MESH[0], WARM[0], glow * 0.85),
          lerp(MESH[1], WARM[1], glow * 0.85),
          lerp(MESH[2], WARM[2], glow * 0.85),
        ];

        ctx.beginPath();
        ctx.moveTo(tri.a.x, tri.a.y);
        ctx.lineTo(tri.b.x, tri.b.y);
        ctx.lineTo(tri.c.x, tri.c.y);
        ctx.closePath();

        if (glow > 0.12) {
          ctx.fillStyle = rgba(col, glow * 0.09);
          ctx.fill();
        }
        ctx.strokeStyle = rgba(col, alpha);
        ctx.stroke();
      }
    };

    const render = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      drawBlobs(t);
      drawParticles();
      drawMesh(t);
      raf = requestAnimationFrame(render);
    };

    const handleMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
    };
    const handleLeave = () => {
      mouse.current.x = -9999;
      mouse.current.y = -9999;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouse);
    window.addEventListener('mouseout', handleLeave);

    if (reduced) {
      // Static frame — no animation loop.
      render(0);
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      window.removeEventListener('mouseout', handleLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="wb-mesh-canvas" aria-hidden="true" />;
}
