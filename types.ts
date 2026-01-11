
export interface GiftTheme {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  background: string;
  giftCategory: 'Classic' | 'Love' | 'Festive' | 'Luxury' | 'Birthday';
  fluidSpeed: number;
  viscosity: number;
  particleSize: number;
  gravity: number;
  motionIntensity: number;
  sparkleEnabled: boolean;
  description: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  glow: string;
  angle: number;
  spin: number;
  type: number; 
  life?: number; // For sparkles
}

export enum GiftStyle {
  CLASSIC = 'Classic',
  LUXURY = 'Luxury',
  NEON = 'Neon',
  WINTER = 'Winter',
  FESTIVE = 'Festive'
}
