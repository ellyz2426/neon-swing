// Core game system - pendulum physics, interaction, scoring
import {
  createSystem,
  InputComponent,
  Vector3,
  Vector2,
  Raycaster,
  Quaternion,
  Group,
  Mesh,
  SphereGeometry,
  CylinderGeometry,
  BoxGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
  Color,
  PointLight,
} from '@iwsdk/core';
import { LEVELS, LevelDef, ANCHOR_Y } from './levels';
import { AudioManager } from './audio';
import { Environment } from './environment';

export type GameState = 'menu' | 'levelselect' | 'playing' | 'paused' | 'complete';
export type GameMode = 'puzzle' | 'timetrial' | 'zen' | 'challenge';

interface PendulumData {
  anchorPos: Vector3;
  length: number;
  angle: number;
  angularVelocity: number;
  swingDir: number;
  color: number;
  grabbed: boolean;
  aimDir: number;
  aimAmp: number;
  bobMesh: Mesh;
  rodMesh: Mesh;
  anchorMesh: Mesh;
  bobLight: PointLight;
  swinging: boolean;
  origMat: MeshStandardMaterial;
}

interface TargetData {
  position: Vector3;
  mesh: Mesh;
  light: PointLight;
  hit: boolean;
  pulsePhase: number;
}

const GRAVITY = 9.81;
const DAMPING = 0.02;
const HIT_RADIUS = 0.35;
const MAX_AMP = Math.PI / 3;
const AIM_DIR_SPEED = 2.5;
const AIM_AMP_SPEED = 1.8;
const DEFAULT_AMP = Math.PI / 6;
const SAVE_KEY = 'neon-swing-save';

interface SaveData {
  levelStars: number[];
  levelBestSwings: number[];
  totalSwings: number;
  totalTargets: number;
  achievements: string[];
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  unlocked: boolean;
  check: (gs: GameSystem) => boolean;
}

export class GameSystem extends createSystem({}) {
  audio!: AudioManager;
  env!: Environment;

  state: GameState = 'menu';
  mode: GameMode = 'puzzle';
  currentLevel = 0;
  swingsUsed = 0;
  targetsHit = 0;
  totalTargets = 0;
  levelTime = 0;
  starsEarned = 0;

  pendulums: PendulumData[] = [];
  targets: TargetData[] = [];
  selectedPendulum = -1;
  targetsHitThisSwing = 0;

  private gameGroup = new Group();
  private raycaster = new Raycaster();
  private grabCooldown = 0;
  private whooshCooldown = 0;
  private prevState: GameState = 'menu';
  private musicStarted = false;

  saveData: SaveData = {
    levelStars: new Array(15).fill(0),
    levelBestSwings: new Array(15).fill(999),
    totalSwings: 0,
    totalTargets: 0,
    achievements: [],
  };

  achievements: Achievement[] = [
    { id: 'first_swing', name: 'First Swing', desc: 'Release your first pendulum', unlocked: false, check: (gs) => gs.saveData.totalSwings >= 1 },
    { id: 'first_target', name: 'Bullseye', desc: 'Hit your first target', unlocked: false, check: (gs) => gs.saveData.totalTargets >= 1 },
    { id: 'first_level', name: 'Beginner', desc: 'Complete your first level', unlocked: false, check: (gs) => gs.saveData.levelStars.some(s => s > 0) },
    { id: 'three_stars', name: 'Perfect', desc: 'Get 3 stars on any level', unlocked: false, check: (gs) => gs.saveData.levelStars.some(s => s === 3) },
    { id: 'all_three', name: 'Perfectionist', desc: 'Get 3 stars on all 15 levels', unlocked: false, check: (gs) => gs.saveData.levelStars.every(s => s === 3) },
    { id: 'speed_10', name: 'Quick Solver', desc: 'Complete a level in under 10s', unlocked: false, check: (gs) => gs.levelTime < 10 && gs.state === 'complete' },
    { id: 'no_waste', name: 'Efficient', desc: 'Complete a level at exactly par', unlocked: false, check: () => false },
    { id: 'under_par', name: 'Under Par', desc: 'Complete a level below par', unlocked: false, check: () => false },
    { id: 'hit_10', name: 'Sniper', desc: 'Hit 10 targets total', unlocked: false, check: (gs) => gs.saveData.totalTargets >= 10 },
    { id: 'hit_50', name: 'Sharpshooter', desc: 'Hit 50 targets total', unlocked: false, check: (gs) => gs.saveData.totalTargets >= 50 },
    { id: 'hit_100', name: 'Marksman', desc: 'Hit 100 targets total', unlocked: false, check: (gs) => gs.saveData.totalTargets >= 100 },
    { id: 'economy_5', name: 'Economist', desc: 'Get 3 stars on 5 levels', unlocked: false, check: (gs) => gs.saveData.levelStars.filter(s => s === 3).length >= 5 },
    { id: 'halfway', name: 'Halfway', desc: 'Complete 8 levels', unlocked: false, check: (gs) => gs.saveData.levelStars.filter(s => s > 0).length >= 8 },
    { id: 'graduate', name: 'Graduate', desc: 'Complete all 15 levels', unlocked: false, check: (gs) => gs.saveData.levelStars.every(s => s > 0) },
    { id: 'combo_2', name: 'Double Hit', desc: 'Hit 2 targets with one swing', unlocked: false, check: (gs) => gs.targetsHitThisSwing >= 2 },
    { id: 'combo_3', name: 'Triple Hit', desc: 'Hit 3 targets with one swing', unlocked: false, check: (gs) => gs.targetsHitThisSwing >= 3 },
    { id: 'swing_50', name: 'Swinger', desc: 'Use 50 total swings', unlocked: false, check: (gs) => gs.saveData.totalSwings >= 50 },
    { id: 'swing_100', name: 'Veteran', desc: 'Use 100 total swings', unlocked: false, check: (gs) => gs.saveData.totalSwings >= 100 },
    { id: 'level_5', name: 'Progressing', desc: 'Complete level 5', unlocked: false, check: (gs) => gs.saveData.levelStars.slice(0, 5).every(s => s > 0) },
    { id: 'level_10', name: 'Advanced', desc: 'Complete level 10', unlocked: false, check: (gs) => gs.saveData.levelStars.slice(0, 10).every(s => s > 0) },
  ];

  setRefs(refs: { audio: AudioManager; env: Environment; world: any }) {
    this.audio = refs.audio;
    this.env = refs.env;
    this.world.scene.add(this.gameGroup);
    this.loadSave();
  }

  startLevel(index: number) {
    this.clearLevel();
    this.currentLevel = index;
    const level = LEVELS[index];
    if (!level) return;

    this.swingsUsed = 0;
    this.targetsHit = 0;
    this.totalTargets = level.targets.length;
    this.levelTime = 0;
    this.selectedPendulum = -1;
    this.targetsHitThisSwing = 0;
    this.state = 'playing';

    // Create pendulums
    for (const pd of level.pendulums) {
      this.createPendulum(pd);
    }

    // Create targets
    for (const td of level.targets) {
      this.createTarget(td);
    }

    if (!this.musicStarted) {
      this.audio.startMusic();
      this.musicStarted = true;
    }
  }

  clearLevel() {
    for (const p of this.pendulums) {
      this.gameGroup.remove(p.bobMesh);
      this.gameGroup.remove(p.rodMesh);
      this.gameGroup.remove(p.anchorMesh);
      this.gameGroup.remove(p.bobLight);
    }
    for (const t of this.targets) {
      this.gameGroup.remove(t.mesh);
      this.gameGroup.remove(t.light);
    }
    this.pendulums = [];
    this.targets = [];
  }

  private createPendulum(def: { x: number; z: number; length: number; color: number }) {
    const anchor = new Vector3(def.x, ANCHOR_Y, def.z);

    // Anchor visual
    const anchorGeo = new BoxGeometry(0.1, 0.1, 0.1);
    const anchorMat = new MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.6 });
    const anchorMesh = new Mesh(anchorGeo, anchorMat);
    anchorMesh.position.copy(anchor);
    this.gameGroup.add(anchorMesh);

    // Rod
    const rodGeo = new CylinderGeometry(0.015, 0.015, 1, 6);
    const rodMat = new MeshBasicMaterial({ color: def.color, transparent: true, opacity: 0.5 });
    const rodMesh = new Mesh(rodGeo, rodMat);
    this.gameGroup.add(rodMesh);

    // Bob
    const bobGeo = new SphereGeometry(0.12, 16, 12);
    const bobMat = new MeshStandardMaterial({
      color: def.color,
      emissive: new Color(def.color),
      emissiveIntensity: 0.6,
      metalness: 0.3,
      roughness: 0.4,
    });
    const bobMesh = new Mesh(bobGeo, bobMat);
    this.gameGroup.add(bobMesh);

    // Bob light
    const bobLight = new PointLight(def.color, 0.8, 3);
    this.gameGroup.add(bobLight);

    const p: PendulumData = {
      anchorPos: anchor,
      length: def.length,
      angle: 0,
      angularVelocity: 0,
      swingDir: 0,
      color: def.color,
      grabbed: false,
      aimDir: 0,
      aimAmp: DEFAULT_AMP,
      bobMesh,
      rodMesh,
      anchorMesh,
      bobLight,
      swinging: false,
      origMat: bobMat,
    };

    this.updatePendulumVisuals(p);
    this.pendulums.push(p);
  }

  private createTarget(def: { x: number; y: number; z: number }) {
    const pos = new Vector3(def.x, def.y, def.z);

    const geo = new SphereGeometry(0.1, 16, 12);
    const mat = new MeshStandardMaterial({
      color: 0xff8800,
      emissive: new Color(0xff6600),
      emissiveIntensity: 0.8,
      metalness: 0.2,
      roughness: 0.5,
    });
    const mesh = new Mesh(geo, mat);
    mesh.position.copy(pos);
    this.gameGroup.add(mesh);

    const light = new PointLight(0xff8800, 0.5, 2);
    light.position.copy(pos);
    this.gameGroup.add(light);

    this.targets.push({ position: pos, mesh, light, hit: false, pulsePhase: Math.random() * Math.PI * 2 });
  }

  private getBobPosition(p: PendulumData): Vector3 {
    const sinA = Math.sin(p.angle);
    const cosA = Math.cos(p.angle);
    const cosD = Math.cos(p.swingDir);
    const sinD = Math.sin(p.swingDir);
    return new Vector3(
      p.anchorPos.x + p.length * sinA * cosD,
      p.anchorPos.y - p.length * cosA,
      p.anchorPos.z + p.length * sinA * sinD,
    );
  }

  private updatePendulumVisuals(p: PendulumData) {
    const bobPos = this.getBobPosition(p);
    p.bobMesh.position.copy(bobPos);
    p.bobLight.position.copy(bobPos);

    // Rod: position at midpoint, orient from anchor to bob
    const mid = new Vector3().addVectors(p.anchorPos, bobPos).multiplyScalar(0.5);
    p.rodMesh.position.copy(mid);
    const dir = new Vector3().subVectors(bobPos, p.anchorPos);
    const len = dir.length();
    p.rodMesh.scale.y = len;
    dir.normalize();
    const up = new Vector3(0, 1, 0);
    const quat = new Quaternion().setFromUnitVectors(up, dir);
    p.rodMesh.quaternion.copy(quat);
  }

  private handleInput(delta: number) {
    this.grabCooldown = Math.max(0, this.grabCooldown - delta);
    if (this.grabCooldown > 0) return;

    // VR controller
    const right = this.input.xr.gamepads.right;
    const left = this.input.xr.gamepads.left;

    let grabPressed = false;
    let aimH = 0;
    let aimV = 0;

    // XR input
    if (right) {
      if (right.getButtonDown(InputComponent.Trigger)) grabPressed = true;
      const axes = right.getAxesValues(InputComponent.Thumbstick);
      if (axes) { aimH += axes.x; aimV += axes.y; }
    }
    if (left) {
      if (left.getButtonDown(InputComponent.Trigger)) grabPressed = true;
      const axes = left.getAxesValues(InputComponent.Thumbstick);
      if (axes) { aimH += axes.x; aimV += axes.y; }
    }

    // Keyboard
    if (this.input.keyboard.getKeyDown('Space') || this.input.keyboard.getKeyDown('Enter')) {
      grabPressed = true;
    }
    if (this.input.keyboard.getKeyPressed('KeyA') || this.input.keyboard.getKeyPressed('ArrowLeft')) aimH -= 1;
    if (this.input.keyboard.getKeyPressed('KeyD') || this.input.keyboard.getKeyPressed('ArrowRight')) aimH += 1;
    if (this.input.keyboard.getKeyPressed('KeyW') || this.input.keyboard.getKeyPressed('ArrowUp')) aimV += 1;
    if (this.input.keyboard.getKeyPressed('KeyS') || this.input.keyboard.getKeyPressed('ArrowDown')) aimV -= 1;

    // Pause
    if (this.input.keyboard.getKeyDown('Escape') || this.input.keyboard.getKeyDown('KeyP')) {
      this.state = 'paused';
      return;
    }

    // Grab/release logic
    if (grabPressed) {
      if (this.selectedPendulum >= 0) {
        // Release
        const p = this.pendulums[this.selectedPendulum];
        if (p && p.grabbed) {
          p.grabbed = false;
          p.angle = p.aimAmp;
          p.angularVelocity = 0;
          p.swingDir = p.aimDir;
          p.swinging = true;
          this.swingsUsed++;
          this.saveData.totalSwings++;
          this.targetsHitThisSwing = 0;
          this.audio.playRelease();
          this.selectedPendulum = -1;
          this.grabCooldown = 0.3;
        }
      } else {
        // Try to grab - raycast to find pendulum
        this.raycaster.setFromCamera(new Vector2(0, 0), this.camera);
        const bobMeshes = this.pendulums.map(p => p.bobMesh);
        const hits = this.raycaster.intersectObjects(bobMeshes);
        if (hits.length > 0) {
          const hitMesh = hits[0].object;
          const idx = this.pendulums.findIndex(p => p.bobMesh === hitMesh);
          if (idx >= 0) {
            const p = this.pendulums[idx];
            p.grabbed = true;
            p.swinging = false;
            p.angularVelocity = 0;
            p.aimDir = p.swingDir;
            p.aimAmp = DEFAULT_AMP;
            this.selectedPendulum = idx;
            this.audio.playGrab();
            this.grabCooldown = 0.3;
          }
        }
      }
    }

    // Aiming while grabbed
    if (this.selectedPendulum >= 0) {
      const p = this.pendulums[this.selectedPendulum];
      if (p && p.grabbed) {
        p.aimDir += aimH * AIM_DIR_SPEED * delta;
        p.aimAmp += aimV * AIM_AMP_SPEED * delta;
        p.aimAmp = Math.max(0.1, Math.min(MAX_AMP, p.aimAmp));
        // Update visual position while aiming
        p.angle = p.aimAmp;
        p.swingDir = p.aimDir;
        this.updatePendulumVisuals(p);
      }
    }
  }

  private hitTarget(t: TargetData) {
    t.hit = true;
    this.targetsHit++;
    this.targetsHitThisSwing++;
    this.saveData.totalTargets++;
    this.audio.playHit();

    // Visual: make target flash and shrink
    const mat = t.mesh.material as MeshStandardMaterial;
    mat.emissiveIntensity = 2.0;
    mat.color.set(0x00ff88);
    mat.emissive.set(0x00ff88);
    t.light.color.set(0x00ff88);
    t.light.intensity = 2.0;
    t.mesh.scale.setScalar(1.5);

    // Fade out
    setTimeout(() => {
      t.mesh.visible = false;
      t.light.intensity = 0;
    }, 300);
  }

  private completeLevel() {
    this.state = 'complete';

    const level = LEVELS[this.currentLevel];
    const par = level.par;

    // Calculate stars
    if (this.swingsUsed <= par) {
      this.starsEarned = 3;
    } else if (this.swingsUsed <= par + 1) {
      this.starsEarned = 2;
    } else {
      this.starsEarned = 1;
    }

    // Update save data
    if (this.starsEarned > this.saveData.levelStars[this.currentLevel]) {
      this.saveData.levelStars[this.currentLevel] = this.starsEarned;
    }
    if (this.swingsUsed < this.saveData.levelBestSwings[this.currentLevel]) {
      this.saveData.levelBestSwings[this.currentLevel] = this.swingsUsed;
    }

    // Check efficiency achievements
    if (this.swingsUsed === par) {
      this.achievements[6].check = () => true; // no_waste
    }
    if (this.swingsUsed < par) {
      this.achievements[7].check = () => true; // under_par
    }

    this.checkAchievements();
    this.saveSave();
    this.audio.playLevelComplete();
  }

  resumeGame() {
    if (this.state === 'paused') {
      this.state = 'playing';
    }
  }

  restartLevel() {
    this.startLevel(this.currentLevel);
  }

  nextLevel() {
    if (this.currentLevel < LEVELS.length - 1) {
      this.startLevel(this.currentLevel + 1);
    } else {
      this.state = 'menu';
      this.clearLevel();
    }
  }

  goToMenu() {
    this.state = 'menu';
    this.clearLevel();
  }

  goToLevelSelect() {
    this.state = 'levelselect';
    this.clearLevel();
  }

  update(delta: number, time: number) {
    if (this.state === 'playing') {
      this.levelTime += delta;
      this.handleInput(delta);
      this.whooshCooldown = Math.max(0, this.whooshCooldown - delta);

      // Update pendulum physics
      for (const p of this.pendulums) {
        if (p.grabbed) continue;
        if (!p.swinging) continue;

        const angAccel = -(GRAVITY / p.length) * Math.sin(p.angle) - DAMPING * p.angularVelocity;
        p.angularVelocity += angAccel * delta;
        p.angle += p.angularVelocity * delta;

        this.updatePendulumVisuals(p);

        // Whoosh sound at high speed
        const speed = Math.abs(p.angularVelocity * p.length);
        if (speed > 1.0 && this.whooshCooldown <= 0) {
          this.audio.playWhoosh(speed / 5);
          this.whooshCooldown = 0.15;
        }

        // Hit detection
        const bobPos = this.getBobPosition(p);
        for (const t of this.targets) {
          if (t.hit) continue;
          if (bobPos.distanceTo(t.position) < HIT_RADIUS) {
            this.hitTarget(t);
          }
        }

        // Come to rest
        if (Math.abs(p.angle) < 0.005 && Math.abs(p.angularVelocity) < 0.01) {
          p.swinging = false;
          p.angle = 0;
          p.angularVelocity = 0;
          this.updatePendulumVisuals(p);
        }
      }

      // Animate unhit targets (pulse)
      for (const t of this.targets) {
        if (t.hit) continue;
        t.pulsePhase += delta * 3;
        const pulse = 0.9 + 0.1 * Math.sin(t.pulsePhase);
        t.mesh.scale.setScalar(pulse);
        t.light.intensity = 0.3 + 0.3 * Math.sin(t.pulsePhase);
      }

      // Highlight selected pendulum
      for (let i = 0; i < this.pendulums.length; i++) {
        const p = this.pendulums[i];
        if (i === this.selectedPendulum && p.grabbed) {
          p.origMat.emissiveIntensity = 1.2 + 0.3 * Math.sin(time * 6);
          p.bobLight.intensity = 1.5;
        } else {
          p.origMat.emissiveIntensity = 0.6;
          p.bobLight.intensity = 0.8;
        }
      }

      // Check level complete
      if (this.targets.length > 0 && this.targets.every(t => t.hit)) {
        this.completeLevel();
      }

      // Check achievements
      this.checkAchievements();
    }

    this.prevState = this.state;
  }

  private checkAchievements() {
    for (const ach of this.achievements) {
      if (!ach.unlocked && !this.saveData.achievements.includes(ach.id)) {
        if (ach.check(this)) {
          ach.unlocked = true;
          this.saveData.achievements.push(ach.id);
          this.saveSave();
        }
      }
    }
  }

  private loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        this.saveData = { ...this.saveData, ...data };
        for (const ach of this.achievements) {
          ach.unlocked = this.saveData.achievements.includes(ach.id);
        }
      }
    } catch (_e) { /* ignore */ }
  }

  private saveSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.saveData));
    } catch (_e) { /* ignore */ }
  }

  getLevelCount() { return LEVELS.length; }
  getLevelName(i: number) { return LEVELS[i]?.name || ''; }
  getLevelPar(i: number) { return LEVELS[i]?.par || 0; }
}
