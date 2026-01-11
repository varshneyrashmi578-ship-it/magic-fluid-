
import React from 'react';

/**
 * Renders a high-quality 3D-style gift box matching the reference image.
 * Includes refined isometric shading and an elegant 4-loop bow.
 * Types:
 * 0: Classic (Red/Gold aesthetic)
 * 1: Snow/Winter
 * 2: Love/Heart
 * 3: Surprise/Polka
 * 4: Luxury
 */
export const renderGiftToCanvas = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  glow: string,
  angle: number,
  type: number,
  opacity: number = 1,
  includeGlow: boolean = false
) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = opacity;

  const boxSize = size * 0.7;
  const half = boxSize / 2;
  const depth = boxSize * 0.35; // Perspective depth
  const ribbonWidth = boxSize * 0.22;

  // Ribbon Color based on the image (Light Gold/Beige)
  const ribbonColor = (type === 4 || type === 0) ? '#f3cf8e' : '#ffffff';
  const ribbonShadowColor = (type === 4 || type === 0) ? '#d4ac6a' : '#e0e0e0';

  if (includeGlow) {
    ctx.shadowBlur = size * 0.3;
    ctx.shadowColor = glow;
  }

  // --- 1. DRAW 3D SIDE FACE (Right Side - Darkest) ---
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; // Darkest shadow for the side
  ctx.beginPath();
  ctx.moveTo(half, -half);
  ctx.lineTo(half + depth, -half - depth);
  ctx.lineTo(half + depth, half - depth);
  ctx.lineTo(half, half);
  ctx.closePath();
  ctx.fill();
  
  ctx.fillStyle = color;
  ctx.globalAlpha = opacity * 0.65; 
  ctx.fill();
  ctx.globalAlpha = opacity;

  // Side Ribbon
  ctx.fillStyle = ribbonShadowColor;
  ctx.beginPath();
  ctx.moveTo(half, -ribbonWidth / 2);
  ctx.lineTo(half + depth, -ribbonWidth / 2 - depth);
  ctx.lineTo(half + depth, ribbonWidth / 2 - depth);
  ctx.lineTo(half, ribbonWidth / 2);
  ctx.fill();

  // --- 2. DRAW 3D TOP FACE (Lightest) ---
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; // Brightest highlight for the top
  ctx.beginPath();
  ctx.moveTo(-half, -half);
  ctx.lineTo(-half + depth, -half - depth);
  ctx.lineTo(half + depth, -half - depth);
  ctx.lineTo(half, -half);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = color;
  ctx.globalAlpha = opacity * 1.15 > 1 ? 1 : opacity * 1.15; 
  ctx.fill();
  ctx.globalAlpha = opacity;

  // Top Ribbons (Intersecting)
  ctx.fillStyle = ribbonColor;
  // Vertical part of top ribbon
  ctx.beginPath();
  ctx.moveTo(-ribbonWidth / 2, -half);
  ctx.lineTo(-ribbonWidth / 2 + depth, -half - depth);
  ctx.lineTo(ribbonWidth / 2 + depth, -half - depth);
  ctx.lineTo(ribbonWidth / 2, -half);
  ctx.fill();

  // --- 3. DRAW FRONT FACE (Base Color) ---
  ctx.fillStyle = color;
  ctx.fillRect(-half, -half, boxSize, boxSize);

  // Front Ribbon - Vertical
  ctx.fillStyle = ribbonColor;
  ctx.fillRect(-ribbonWidth / 2, -half, ribbonWidth, boxSize);
  // Front Ribbon - Horizontal
  ctx.fillRect(-half, -ribbonWidth / 2, boxSize, ribbonWidth);

  // --- 4. THE BOW (Refined 4-loop model like the image) ---
  ctx.save();
  // Position bow slightly offset to center on top face
  ctx.translate(depth / 2, -half - depth / 2);
  
  // Ribbon loops - 4 loops in a cross pattern
  ctx.fillStyle = ribbonColor;
  
  // Helper to draw a single elegant loop
  const drawLoop = (rot: number) => {
    ctx.save();
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(ribbonWidth * 1.2, -ribbonWidth * 1.5, ribbonWidth * 2.5, 0, 0, 0);
    ctx.fill();
    // Loop highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  };

  // Top Left Loop
  drawLoop(-Math.PI * 0.8);
  // Top Right Loop
  drawLoop(-Math.PI * 0.2);
  // Bottom Left Loop
  drawLoop(Math.PI * 0.8);
  // Bottom Right Loop
  drawLoop(Math.PI * 0.2);
  
  // Center Knot (Small round oval)
  const knotGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, ribbonWidth * 0.4);
  knotGrad.addColorStop(0, '#ffffff');
  knotGrad.addColorStop(1, ribbonColor);
  ctx.fillStyle = knotGrad;
  ctx.beginPath();
  ctx.arc(0, 0, ribbonWidth * 0.3, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();

  // --- 5. Hard Edge Highlights ---
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.lineWidth = 0.5;
  ctx.strokeRect(-half, -half, boxSize, boxSize);

  ctx.restore();
};
