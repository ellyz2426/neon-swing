// Holodeck environment for Neon Swing VR
import {
  Group,
  BoxGeometry,
  MeshBasicMaterial,
  Mesh,
  LineBasicMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  LineSegments,
  AmbientLight,
  FogExp2,
  Color,
} from '@iwsdk/core';

export class Environment {
  private world: any;

  constructor(world: any) {
    this.world = world;
  }

  build() {
    const scene = this.world.scene;
    scene.background = new Color(0x020812);
    scene.fog = new FogExp2(0x020812, 0.06);

    // Ambient light
    const ambient = new AmbientLight(0x334466, 0.4);
    scene.add(ambient);

    // Grid floor
    this.buildGrid(scene, 'floor');
    // Grid ceiling
    this.buildGrid(scene, 'ceiling');
    // Walls
    this.buildWalls(scene);
  }

  private buildGrid(scene: any, type: 'floor' | 'ceiling') {
    const size = 20;
    const divisions = 40;
    const step = size / divisions;
    const half = size / 2;
    const y = type === 'floor' ? 0 : 4.0;
    const color = type === 'floor' ? 0x00aaff : 0x004488;

    const verts: number[] = [];
    for (let i = 0; i <= divisions; i++) {
      const p = -half + i * step;
      verts.push(p, y, -half, p, y, half);
      verts.push(-half, y, p, half, y, p);
    }

    const geo = new BufferGeometry();
    geo.setAttribute('position', new Float32BufferAttribute(verts, 3));
    const mat = new LineBasicMaterial({ color, transparent: true, opacity: 0.3 });
    const grid = new LineSegments(geo, mat);
    scene.add(grid);
  }

  private buildWalls(scene: any) {
    const wallColor = 0x001133;
    const lineColor = 0x003366;
    const wallMat = new MeshBasicMaterial({
      color: wallColor,
      transparent: true,
      opacity: 0.15,
    });

    const positions = [
      { x: 0, y: 2, z: -6, rx: 0, ry: 0, w: 12, h: 4 },
      { x: 0, y: 2, z: 6, rx: 0, ry: Math.PI, w: 12, h: 4 },
      { x: -6, y: 2, z: 0, rx: 0, ry: Math.PI / 2, w: 12, h: 4 },
      { x: 6, y: 2, z: 0, rx: 0, ry: -Math.PI / 2, w: 12, h: 4 },
    ];

    for (const p of positions) {
      const geo = new BoxGeometry(p.w, p.h, 0.02);
      const wall = new Mesh(geo, wallMat);
      wall.position.set(p.x, p.y, p.z);
      wall.rotation.y = p.ry;
      scene.add(wall);
    }

    // Neon edge lines along walls
    const edgeVerts: number[] = [];
    const s = 6;
    // Bottom edges
    edgeVerts.push(-s, 0.01, -s, s, 0.01, -s);
    edgeVerts.push(-s, 0.01, s, s, 0.01, s);
    edgeVerts.push(-s, 0.01, -s, -s, 0.01, s);
    edgeVerts.push(s, 0.01, -s, s, 0.01, s);
    // Top edges
    edgeVerts.push(-s, 4, -s, s, 4, -s);
    edgeVerts.push(-s, 4, s, s, 4, s);
    edgeVerts.push(-s, 4, -s, -s, 4, s);
    edgeVerts.push(s, 4, -s, s, 4, s);
    // Vertical edges
    edgeVerts.push(-s, 0, -s, -s, 4, -s);
    edgeVerts.push(s, 0, -s, s, 4, -s);
    edgeVerts.push(-s, 0, s, -s, 4, s);
    edgeVerts.push(s, 0, s, s, 4, s);

    const edgeGeo = new BufferGeometry();
    edgeGeo.setAttribute('position', new Float32BufferAttribute(edgeVerts, 3));
    const edgeMat = new LineBasicMaterial({ color: lineColor, transparent: true, opacity: 0.6 });
    scene.add(new LineSegments(edgeGeo, edgeMat));

    // Corner pillars
    const pillarMat = new MeshBasicMaterial({ color: 0x00aaff, transparent: true, opacity: 0.15 });
    const pillarGeo = new BoxGeometry(0.08, 4, 0.08);
    for (const cx of [-s, s]) {
      for (const cz of [-s, s]) {
        const pillar = new Mesh(pillarGeo, pillarMat);
        pillar.position.set(cx, 2, cz);
        scene.add(pillar);
      }
    }
  }
}
