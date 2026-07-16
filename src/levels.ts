// Level definitions for Neon Swing VR
export interface PendulumDef {
  x: number;
  z: number;
  length: number;
  color: number;
}

export interface TargetDef {
  x: number;
  y: number;
  z: number;
}

export interface LevelDef {
  name: string;
  pendulums: PendulumDef[];
  targets: TargetDef[];
  par: number;
}

export const ANCHOR_Y = 3.5;

export const LEVELS: LevelDef[] = [
  {
    name: 'First Swing',
    pendulums: [{ x: 0, z: 0, length: 2.0, color: 0x00ffff }],
    targets: [{ x: 1.0, y: 1.77, z: 0 }],
    par: 1,
  },
  {
    name: 'Both Ways',
    pendulums: [{ x: 0, z: 0, length: 2.0, color: 0x00ffff }],
    targets: [{ x: -1.0, y: 1.77, z: 0 }, { x: 1.0, y: 1.77, z: 0 }],
    par: 2,
  },
  {
    name: 'High Reach',
    pendulums: [{ x: 0, z: 0, length: 2.0, color: 0x00ffff }],
    targets: [{ x: 1.4, y: 2.1, z: 0 }],
    par: 1,
  },
  {
    name: 'Twins',
    pendulums: [
      { x: -1.5, z: 0, length: 2.0, color: 0x00ffff },
      { x: 1.5, z: 0, length: 2.0, color: 0xff00ff },
    ],
    targets: [{ x: -2.5, y: 1.77, z: 0 }, { x: 2.5, y: 1.77, z: 0 }],
    par: 2,
  },
  {
    name: 'Depth',
    pendulums: [{ x: 0, z: 0, length: 2.5, color: 0x00ffff }],
    targets: [{ x: 0, y: 1.5, z: -1.2 }, { x: 0, y: 1.5, z: 1.2 }],
    par: 2,
  },
  {
    name: 'Diagonal',
    pendulums: [{ x: 0, z: 0, length: 2.0, color: 0x00ffff }],
    targets: [{ x: 0.7, y: 1.77, z: 0.7 }, { x: -0.7, y: 1.77, z: -0.7 }],
    par: 2,
  },
  {
    name: 'Trio',
    pendulums: [
      { x: -2.0, z: 0, length: 2.0, color: 0x00ffff },
      { x: 0, z: 0, length: 2.0, color: 0xff00ff },
      { x: 2.0, z: 0, length: 2.0, color: 0xffff00 },
    ],
    targets: [
      { x: -3.0, y: 1.77, z: 0 },
      { x: 0, y: 1.77, z: -1.0 },
      { x: 3.0, y: 1.77, z: 0 },
    ],
    par: 3,
  },
  {
    name: 'Long and Short',
    pendulums: [
      { x: -1.0, z: 0, length: 1.2, color: 0x00ffff },
      { x: 1.0, z: 0, length: 2.5, color: 0xff00ff },
    ],
    targets: [
      { x: -1.6, y: 2.56, z: 0 },
      { x: 2.2, y: 1.73, z: 0 },
    ],
    par: 2,
  },
  {
    name: 'Cross',
    pendulums: [{ x: 0, z: 0, length: 2.0, color: 0x00ffff }],
    targets: [
      { x: 1.0, y: 1.77, z: 0 },
      { x: -1.0, y: 1.77, z: 0 },
      { x: 0, y: 1.77, z: 1.0 },
      { x: 0, y: 1.77, z: -1.0 },
    ],
    par: 4,
  },
  {
    name: 'Height Ladder',
    pendulums: [{ x: 0, z: 0, length: 2.5, color: 0x00ffff }],
    targets: [
      { x: 0.6, y: 1.33, z: 0 },
      { x: 1.2, y: 1.73, z: 0 },
      { x: 1.7, y: 2.25, z: 0 },
    ],
    par: 3,
  },
  {
    name: 'Diamond',
    pendulums: [
      { x: 0, z: -1.5, length: 2.0, color: 0x00ffff },
      { x: 0, z: 1.5, length: 2.0, color: 0xff00ff },
      { x: -1.5, z: 0, length: 2.0, color: 0xffff00 },
      { x: 1.5, z: 0, length: 2.0, color: 0x00ff88 },
    ],
    targets: [
      { x: 1.0, y: 1.77, z: -1.5 },
      { x: -1.0, y: 1.77, z: 1.5 },
      { x: -1.5, y: 1.77, z: -1.0 },
      { x: 1.5, y: 1.77, z: 1.0 },
    ],
    par: 4,
  },
  {
    name: 'Precision',
    pendulums: [{ x: 0, z: 0, length: 2.0, color: 0x00ffff }],
    targets: [
      { x: 0.5, y: 1.87, z: 0.5 },
      { x: -0.8, y: 1.77, z: -0.3 },
      { x: 1.1, y: 2.0, z: -0.6 },
    ],
    par: 3,
  },
  {
    name: 'Cluster',
    pendulums: [
      { x: -1.0, z: 0, length: 2.0, color: 0x00ffff },
      { x: 1.0, z: 0, length: 2.0, color: 0xff00ff },
    ],
    targets: [
      { x: -2.0, y: 1.77, z: 0 },
      { x: -0.3, y: 1.77, z: 0.7 },
      { x: 0, y: 1.9, z: -0.5 },
      { x: 0.3, y: 1.77, z: 0.7 },
      { x: 2.0, y: 1.77, z: 0 },
    ],
    par: 5,
  },
  {
    name: 'Sweep',
    pendulums: [
      { x: -2.0, z: 0, length: 1.5, color: 0x00ffff },
      { x: 0, z: 0, length: 2.0, color: 0xff00ff },
      { x: 2.0, z: 0, length: 2.5, color: 0xffff00 },
    ],
    targets: [
      { x: -2.7, y: 2.2, z: 0 },
      { x: -1.3, y: 2.2, z: 0 },
      { x: -0.7, y: 1.77, z: -0.7 },
      { x: 0.7, y: 1.77, z: 0.7 },
      { x: 2.8, y: 1.73, z: 0.8 },
      { x: 3.2, y: 1.73, z: -0.8 },
    ],
    par: 6,
  },
  {
    name: 'Grand Finale',
    pendulums: [
      { x: -2.5, z: -1.0, length: 2.0, color: 0x00ffff },
      { x: -1.0, z: 1.0, length: 1.5, color: 0xff00ff },
      { x: 0, z: -0.5, length: 2.5, color: 0xffff00 },
      { x: 1.0, z: 1.0, length: 1.8, color: 0x00ff88 },
      { x: 2.5, z: -1.0, length: 2.0, color: 0xff4444 },
    ],
    targets: [
      { x: -3.3, y: 1.77, z: -1.0 },
      { x: -1.7, y: 1.77, z: -1.0 },
      { x: -1.0, y: 2.3, z: 1.7 },
      { x: 0, y: 1.3, z: -1.7 },
      { x: 0, y: 1.77, z: 0.5 },
      { x: 1.0, y: 1.95, z: 1.7 },
      { x: 2.5, y: 1.77, z: -2.0 },
      { x: 3.3, y: 1.77, z: -1.0 },
    ],
    par: 8,
  },
];
