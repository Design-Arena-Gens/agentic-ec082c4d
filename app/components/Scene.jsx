/* eslint-disable react/no-unknown-property */
"use client";
import { useEffect, useRef } from "react";
import "../globals.css";

function useCanvasAnimation(draw, width = 0, height = 0) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf = 0;
    let frame = 0;
    const resize = () => {
      const w = width || canvas.parentElement.clientWidth;
      const h = height || canvas.parentElement.clientHeight;
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const loop = () => {
      frame++;
      draw(ctx, frame, canvas);
      raf = requestAnimationFrame(loop);
    };
    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [draw, width, height]);
  return ref;
}

function GrainOverlay() {
  const ref = useCanvasAnimation((ctx) => {
    const { width, height } = ctx.canvas;
    const w = Math.floor(width);
    const h = Math.floor(height);
    const imageData = ctx.createImageData(w, h);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const n = Math.random() * 255;
      data[i] = n;
      data[i + 1] = n;
      data[i + 2] = n;
      data[i + 3] = 12; // subtle grain alpha
    }
    ctx.putImageData(imageData, 0, 0);
  });
  return <canvas ref={ref} className="fill overlay" aria-hidden />;
}

function DustParticles() {
  const particlesRef = useRef([]);
  const ref = useCanvasAnimation((ctx, frame, canvas) => {
    const { width, height } = canvas;
    if (particlesRef.current.length === 0) {
      const num = Math.floor((width * height) / 25000);
      particlesRef.current = Array.from({ length: num }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 0.6 + 0.4,
        r: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
      }));
    }
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    particlesRef.current.forEach((p) => {
      p.x += p.vx * p.z;
      p.y += p.vy * p.z;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;
      ctx.beginPath();
      const alpha = 0.08 * p.z;
      ctx.fillStyle = `rgba(200,240,255,${alpha})`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  });
  return <canvas ref={ref} className="fill overlay" aria-hidden />;
}

function Oscilloscope({ className }) {
  const tRef = useRef(0);
  const ref = useCanvasAnimation((ctx) => {
    const { width, height } = ctx.canvas;
    tRef.current += 0.02;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#031309";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(60,255,131,0.9)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < width; x++) {
      const n =
        Math.sin((x / 28 + tRef.current) * 1.7) * 16 +
        Math.sin((x / 12 + tRef.current * 1.7) * 0.9) * 8;
      const y = height / 2 + n;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    // grid
    ctx.strokeStyle = "rgba(60,255,131,0.12)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < width; gx += 16) {
      ctx.beginPath();
      ctx.moveTo(gx + 0.5, 0);
      ctx.lineTo(gx + 0.5, height);
      ctx.stroke();
    }
    for (let gy = 0; gy < height; gy += 12) {
      ctx.beginPath();
      ctx.moveTo(0, gy + 0.5);
      ctx.lineTo(width, gy + 0.5);
      ctx.stroke();
    }
  }, 0, 0);
  return <canvas ref={ref} className={className} aria-label="oscilloscope waveform" />;
}

function GalaxyEye({ className }) {
  const particlesRef = useRef([]);
  const angleRef = useRef(0);
  const ref = useCanvasAnimation((ctx, frame, canvas) => {
    const { width, height } = canvas;
    if (width === 0 || height === 0) return;
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.min(cx, cy);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    // Clip to circle (the iris)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();
    // Background gradient
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius);
    g.addColorStop(0, "rgba(140,180,255,0.6)");
    g.addColorStop(0.4, "rgba(60,20,80,0.6)");
    g.addColorStop(1, "rgba(0,0,0,0.95)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    // Initialize particles
    if (particlesRef.current.length === 0) {
      const total = 90;
      particlesRef.current = Array.from({ length: total }, (_, i) => {
        const r = (i / total) * radius;
        return {
          baseR: r * (0.6 + Math.random() * 0.4),
          theta: Math.random() * Math.PI * 2,
          speed: (Math.random() * 0.02 + 0.005) * (Math.random() < 0.5 ? -1 : 1),
          size: Math.random() * 1.8 + 0.6,
          hue: 190 + Math.random() * 120,
        };
      });
    }
    angleRef.current += 0.0025;
    // Draw spiral stars
    particlesRef.current.forEach((p) => {
      p.theta += p.speed;
      const rr = p.baseR + Math.sin(angleRef.current + p.theta) * 2;
      const x = cx + Math.cos(p.theta) * rr;
      const y = cy + Math.sin(p.theta) * rr;
      const grd = ctx.createRadialGradient(x, y, 0, x, y, p.size * 3);
      grd.addColorStop(0, `hsla(${p.hue}, 90%, 75%, 0.9)`);
      grd.addColorStop(1, `hsla(${p.hue}, 90%, 75%, 0)`);
      ctx.fillStyle = grd;
      ctx.beginPath();
      ctx.arc(x, y, p.size * 3, 0, Math.PI * 2);
      ctx.fill();
    });
    // Subtle nebula sweep
    ctx.globalCompositeOperation = "lighter";
    const sweep = ctx.createLinearGradient(0, 0, width, height);
    sweep.addColorStop(0, "rgba(170, 220, 255, 0.06)");
    sweep.addColorStop(1, "rgba(200, 140, 255, 0.04)");
    ctx.fillStyle = sweep;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }, 40, 40);
  return <canvas ref={ref} className={className} aria-label="galaxy iris" />;
}

export default function Scene() {
  return (
    <div className="root">
      {/* Background room */}
      <div className="room">
        <div className="wall left" />
        <div className="wall back">
          <div className="pipe h" />
          <div className="pipe v" />
          <div className="vent" />

          {/* Left rack with CRTs */}
          <div className="rack">
            <div className="crt">
              <Oscilloscope className="fill" />
              <div className="scanlines" />
            </div>
            <div className="crt">
              <Oscilloscope className="fill" />
              <div className="scanlines" />
            </div>
            <div className="crt">
              <Oscilloscope className="fill" />
              <div className="scanlines" />
            </div>
            <div className="crt">
              <Oscilloscope className="fill" />
              <div className="scanlines" />
            </div>
          </div>

          {/* Right projector panels with enlarged eye imagery */}
          <div className="panels">
            <div className="panel">
              <GalaxyEye className="fill" />
              <div className="caption">OCULAR SPECTRAL MAP ? L</div>
            </div>
            <div className="panel">
              <GalaxyEye className="fill" />
              <div className="caption">OCULAR SPECTRAL MAP ? R</div>
            </div>
            <div className="panel">
              <Oscilloscope className="fill" />
              <div className="caption">INTERFEROMETER ? PATH INTEGRALS</div>
            </div>
            <div className="panel">
              <Oscilloscope className="fill" />
              <div className="caption">LASER BACKSCATTER ? PHASE DELTA</div>
            </div>
          </div>
        </div>
        <div className="wall right" />
      </div>

      {/* Scientists silhouettes */}
      <div className="scientists">
        <div className="scientist" style={{ left: "12%", animationDelay: "0s" }} />
        <div className="scientist" style={{ left: "26%", animationDelay: "3s" }} />
        <div className="scientist" style={{ left: "64%", animationDelay: "6s" }} />
        <div className="scientist" style={{ left: "78%", animationDelay: "9s" }} />
      </div>

      {/* Bench and subject */}
      <div className="bench" />
      <div className="subject">
        <div className="girl" aria-label="small girl in blue pajamas clutching yellow bear">
          <div className="head">
            <div className="hair" />
            <div className="eye left">
              <GalaxyEye className="fill" />
            </div>
            <div className="eye right">
              <GalaxyEye className="fill" />
            </div>
          </div>
          <div className="pajamas">
            <div className="bear" />
          </div>
          <div className="arms">
            <div className="arm left" />
            <div className="arm right" />
          </div>
        </div>
      </div>

      {/* Overlays */}
      <DustParticles />
      <GrainOverlay />
      <div className="vignette" />
      <div className="hud">
        REC ? CH-07 ? ?=532nm ? ??: 0.42 ? TEMP 18.2?C ? HUM 38%
      </div>
    </div>
  );
}

