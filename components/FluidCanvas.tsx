
import React, { useRef, useEffect, useCallback } from 'react';
import { Particle, GiftTheme } from '../types';
import { renderGiftToCanvas } from './GiftIcons';

interface FluidCanvasProps {
  theme: GiftTheme;
}

const FluidCanvas: React.FC<FluidCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const cacheRef = useRef<Map<string, HTMLCanvasElement>>(new Map());
  const mouseRef = useRef({ 
    x: -1000, y: -1000, active: false, 
    px: -1000, py: -1000, vx: 0, vy: 0 
  });
  const gridRef = useRef<number[][][]>([]); 

  const MAX_PARTICLES = window.innerWidth < 768 ? 120 : 250;
  const GRID_SIZE = 60;

  // Generate a high-performance image cache for all gift variations
  const updateCache = useCallback(() => {
    const colors = [theme.primaryColor, theme.secondaryColor];
    const types = [0, 1, 2, 3, 4];
    const newCache = new Map<string, HTMLCanvasElement>();

    types.forEach(type => {
      colors.forEach(color => {
        const offscreen = document.createElement('canvas');
        const size = 120; // High res base size for the cache
        offscreen.width = size;
        offscreen.height = size;
        const ctx = offscreen.getContext('2d');
        if (ctx) {
          // Render a static version of the gift at the center of the offscreen canvas
          renderGiftToCanvas(
            ctx, 
            size / 2, 
            size / 2, 
            60, // base rendering size
            color, 
            theme.glowColor, 
            0, 
            type, 
            1,
            true // Include glow only in the cached image to save performance during animation
          );
          newCache.set(`${type}-${color}`, offscreen);
        }
      });
    });
    cacheRef.current = newCache;
  }, [theme]);

  const initSystem = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    updateCache();

    const particles: Particle[] = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push({
        x: -1000, // Park them far away initially
        y: -1000,
        vx: 0,
        vy: 0,
        size: Math.random() * theme.particleSize + 15,
        color: theme.primaryColor,
        glow: theme.glowColor,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.04,
        type: 0 
      });
    }
    particlesRef.current = particles;

    const cols = Math.ceil(canvas.width / GRID_SIZE) + 1;
    const rows = Math.ceil(canvas.height / GRID_SIZE) + 1;
    const grid = [];
    for (let i = 0; i < cols; i++) {
      const row = [];
      for (let j = 0; j < rows; j++) {
        row.push([0, 0]);
      }
      grid.push(row);
    }
    gridRef.current = grid;
  }, [theme, MAX_PARTICLES, updateCache]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initSystem();
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    let animationFrameId: number;
    let particleIndex = 0;

    const loop = () => {
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      // Dark fade for trails
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      
      if (mouse.active) {
        mouse.vx = (mouse.x - mouse.px);
        mouse.vy = (mouse.y - mouse.py);
        
        const gx = Math.min(Math.max(Math.floor(mouse.x / GRID_SIZE), 0), gridRef.current.length - 1);
        const gy = Math.min(Math.max(Math.floor(mouse.y / GRID_SIZE), 0), gridRef.current[0].length - 1);

        if (gridRef.current[gx] && gridRef.current[gx][gy]) {
          gridRef.current[gx][gy][0] += mouse.vx * theme.motionIntensity * 0.35;
          gridRef.current[gx][gy][1] += mouse.vy * theme.motionIntensity * 0.35;
        }

        const moveDist = Math.hypot(mouse.vx, mouse.vy);
        // Only spawn when there is clear movement
        if (moveDist > 1.5) {
          const spawnCount = moveDist > 10 ? 3 : 1; 
          for (let i = 0; i < spawnCount; i++) {
            const p = particlesRef.current[particleIndex];
            p.x = mouse.x;
            p.y = mouse.y;
            p.vx = mouse.vx * 0.3 + (Math.random() - 0.5) * 4;
            p.vy = mouse.vy * 0.3 + (Math.random() - 0.5) * 4;
            p.angle = Math.random() * Math.PI * 2;
            p.color = Math.random() > 0.4 ? theme.primaryColor : theme.secondaryColor;
            
            if (theme.giftCategory === 'Birthday') p.type = Math.random() > 0.5 ? 0 : 3;
            else if (theme.giftCategory === 'Love') p.type = 2;
            else if (theme.giftCategory === 'Festive') p.type = 1;
            else if (theme.giftCategory === 'Luxury') p.type = 4;
            else p.type = Math.floor(Math.random() * 5);
            
            particleIndex = (particleIndex + 1) % MAX_PARTICLES;
          }
        }
      }

      // Drawing from Cache is significantly faster than path rendering
      particlesRef.current.forEach(p => {
        // Simple culling for performance
        if (p.x < -100 || p.x > canvas.width + 100 || p.y < -100 || p.y > canvas.height + 100) {
            if (Math.abs(p.vx) < 0.1 && Math.abs(p.vy) < 0.1) return;
        }

        const gx = Math.min(Math.max(Math.floor(p.x / GRID_SIZE), 0), gridRef.current.length - 1);
        const gy = Math.min(Math.max(Math.floor(p.y / GRID_SIZE), 0), gridRef.current[0].length - 1);

        if (gridRef.current[gx] && gridRef.current[gx][gy]) {
          p.vx += gridRef.current[gx][gy][0] * 0.012;
          p.vy += gridRef.current[gx][gy][1] * 0.012;
        }

        p.vx *= theme.viscosity;
        p.vy *= theme.viscosity;
        p.vy += theme.gravity;

        p.x += p.vx * theme.fluidSpeed;
        p.y += p.vy * theme.fluidSpeed;
        
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        p.angle += p.spin + speed * 0.02;

        const img = cacheRef.current.get(`${p.type}-${p.color}`);
        if (img) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          const drawSize = p.size * 2; // Compensate for the cache base size
          ctx.drawImage(img, -drawSize/2, -drawSize/2, drawSize, drawSize);
          ctx.restore();
        }
      });

      // Decay grid
      for (let i = 0; i < gridRef.current.length; i++) {
        for (let j = 0; j < gridRef.current[i].length; j++) {
          gridRef.current[i][j][0] *= 0.94;
          gridRef.current[i][j][1] *= 0.94;
        }
      }

      mouse.px = mouse.x;
      mouse.py = mouse.y;

      animationFrameId = requestAnimationFrame(loop);
    };

    loop();

    return () => {
      window.removeEventListener('resize', updateSize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, initSystem, MAX_PARTICLES]);

  const handlePointer = (e: React.PointerEvent) => {
    mouseRef.current.x = e.clientX;
    mouseRef.current.y = e.clientY;
    mouseRef.current.active = true;
  };

  const handlePointerUp = () => {
    mouseRef.current.active = false;
  };

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-none touch-none"
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    />
  );
};

export default FluidCanvas;
