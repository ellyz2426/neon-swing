// UI System - PanelUI wiring for all 8 panels
import {
  createSystem,
  PanelUI,
  PanelDocument,
  UIKitDocument,
  UIKit,
  eq,
  Follower,
  ScreenSpace,
  Group,
} from '@iwsdk/core';
import { GameSystem, GameState } from './game';
import { AudioManager } from './audio';
import { LEVELS } from './levels';

export class UISystem extends createSystem({
  menu: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/menu.json')] },
  hud: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/hud.json')] },
  gameover: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/gameover.json')] },
  levelselect: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/levelselect.json')] },
  settings: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/settings.json')] },
  pause: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/pause.json')] },
  achievements: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/achvlist.json')] },
  tutorial: { required: [PanelUI, PanelDocument], where: [eq(PanelUI, 'config', './ui/tutorial.json')] },
}) {
  private game!: GameSystem;
  private audio!: AudioManager;

  // Panel docs and entities
  private panels: Record<string, { doc: UIKitDocument; entity: any; visible: boolean }> = {};
  private prevState: GameState = 'menu';
  private settingsOpen = false;
  private achievementsOpen = false;
  private tutorialOpen = false;

  setRefs(refs: { game: GameSystem; audio: AudioManager }) {
    this.game = refs.game;
    this.audio = refs.audio;
  }

  init() {
    const panelConfigs = [
      { key: 'menu', config: './ui/menu.json', maxW: 0.7, maxH: 0.65, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: true },
      { key: 'hud', config: './ui/hud.json', maxW: 0.65, maxH: 0.1, worldPos: [0, 1.9, -1.5] as [number, number, number], startVisible: false },
      { key: 'gameover', config: './ui/gameover.json', maxW: 0.65, maxH: 0.55, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: false },
      { key: 'levelselect', config: './ui/levelselect.json', maxW: 0.85, maxH: 0.7, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: false },
      { key: 'settings', config: './ui/settings.json', maxW: 0.55, maxH: 0.5, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: false },
      { key: 'pause', config: './ui/pause.json', maxW: 0.5, maxH: 0.45, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: false },
      { key: 'achievements', config: './ui/achvlist.json', maxW: 0.7, maxH: 0.7, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: false },
      { key: 'tutorial', config: './ui/tutorial.json', maxW: 0.6, maxH: 0.55, worldPos: [0, 1.6, -2] as [number, number, number], startVisible: false },
    ];

    for (const cfg of panelConfigs) {
      const group = new Group();
      group.position.set(cfg.worldPos[0], cfg.worldPos[1], cfg.worldPos[2]);
      group.visible = cfg.startVisible;
      this.world.scene.add(group);

      const entity = this.world.createTransformEntity(group);
      entity.addComponent(PanelUI, { config: cfg.config, maxWidth: cfg.maxW, maxHeight: cfg.maxH });

      const key = cfg.key;
      const queries = this.queries as Record<string, typeof this.queries.menu>;
      queries[key].subscribe('qualify', (ent: any) => {
        const doc = PanelDocument.data.document[ent.index] as UIKitDocument;
        if (!doc) return;
        this.panels[key] = { doc, entity: ent, visible: cfg.startVisible };
        this.wirePanel(key, doc);
      });
    }
  }

  private wirePanel(key: string, doc: UIKitDocument) {
    switch (key) {
      case 'menu':
        this.wireMenu(doc);
        break;
      case 'gameover':
        this.wireGameover(doc);
        break;
      case 'levelselect':
        this.wireLevelSelect(doc);
        break;
      case 'settings':
        this.wireSettings(doc);
        break;
      case 'pause':
        this.wirePause(doc);
        break;
      case 'achievements':
        this.wireAchievements(doc);
        break;
      case 'tutorial':
        this.wireTutorial(doc);
        break;
    }
  }

  private wireMenu(doc: UIKitDocument) {
    const btnPuzzle = doc.getElementById('btn-puzzle') as UIKit.Text | undefined;
    const btnTime = doc.getElementById('btn-time') as UIKit.Text | undefined;
    const btnZen = doc.getElementById('btn-zen') as UIKit.Text | undefined;
    const btnChallenge = doc.getElementById('btn-challenge') as UIKit.Text | undefined;
    const btnSettings = doc.getElementById('btn-settings') as UIKit.Text | undefined;
    const btnAchievements = doc.getElementById('btn-achievements') as UIKit.Text | undefined;
    const btnTutorial = doc.getElementById('btn-tutorial') as UIKit.Text | undefined;

    btnPuzzle?.addEventListener('click', () => {
      this.game.mode = 'puzzle';
      this.game.goToLevelSelect();
    });
    btnTime?.addEventListener('click', () => {
      this.game.mode = 'timetrial';
      this.game.goToLevelSelect();
    });
    btnZen?.addEventListener('click', () => {
      this.game.mode = 'zen';
      this.game.startLevel(0);
    });
    btnChallenge?.addEventListener('click', () => {
      this.game.mode = 'challenge';
      this.game.startLevel(Math.floor(Math.random() * LEVELS.length));
    });
    btnSettings?.addEventListener('click', () => {
      this.settingsOpen = true;
      this.showPanel('settings', true);
      this.showPanel('menu', false);
    });
    btnAchievements?.addEventListener('click', () => {
      this.achievementsOpen = true;
      this.showPanel('achievements', true);
      this.showPanel('menu', false);
    });
    btnTutorial?.addEventListener('click', () => {
      this.tutorialOpen = true;
      this.showPanel('tutorial', true);
      this.showPanel('menu', false);
    });
  }

  private wireGameover(doc: UIKitDocument) {
    const btnNext = doc.getElementById('btn-next') as UIKit.Text | undefined;
    const btnRetry = doc.getElementById('btn-retry') as UIKit.Text | undefined;
    const btnMenu = doc.getElementById('btn-menu') as UIKit.Text | undefined;

    btnNext?.addEventListener('click', () => this.game.nextLevel());
    btnRetry?.addEventListener('click', () => this.game.restartLevel());
    btnMenu?.addEventListener('click', () => this.game.goToMenu());
  }

  private wireLevelSelect(doc: UIKitDocument) {
    for (let i = 0; i < LEVELS.length; i++) {
      const btn = doc.getElementById(`lvl-${i}`) as UIKit.Text | undefined;
      const idx = i;
      btn?.addEventListener('click', () => this.game.startLevel(idx));
    }
    const btnBack = doc.getElementById('btn-back') as UIKit.Text | undefined;
    btnBack?.addEventListener('click', () => this.game.goToMenu());
  }

  private wireSettings(doc: UIKitDocument) {
    const btnSfxUp = doc.getElementById('sfx-up') as UIKit.Text | undefined;
    const btnSfxDown = doc.getElementById('sfx-down') as UIKit.Text | undefined;
    const btnMusUp = doc.getElementById('mus-up') as UIKit.Text | undefined;
    const btnMusDown = doc.getElementById('mus-down') as UIKit.Text | undefined;
    const btnBack = doc.getElementById('btn-back') as UIKit.Text | undefined;

    btnSfxUp?.addEventListener('click', () => {
      this.audio.setSfxVolume(Math.min(1, this.audio.sfxVolume + 0.1));
    });
    btnSfxDown?.addEventListener('click', () => {
      this.audio.setSfxVolume(Math.max(0, this.audio.sfxVolume - 0.1));
    });
    btnMusUp?.addEventListener('click', () => {
      this.audio.setMusicVolume(Math.min(1, this.audio.musicVolume + 0.1));
    });
    btnMusDown?.addEventListener('click', () => {
      this.audio.setMusicVolume(Math.max(0, this.audio.musicVolume - 0.1));
    });
    btnBack?.addEventListener('click', () => {
      this.settingsOpen = false;
      this.showPanel('settings', false);
      this.showPanel('menu', true);
    });
  }

  private wirePause(doc: UIKitDocument) {
    const btnResume = doc.getElementById('btn-resume') as UIKit.Text | undefined;
    const btnRestart = doc.getElementById('btn-restart') as UIKit.Text | undefined;
    const btnQuit = doc.getElementById('btn-quit') as UIKit.Text | undefined;

    btnResume?.addEventListener('click', () => this.game.resumeGame());
    btnRestart?.addEventListener('click', () => this.game.restartLevel());
    btnQuit?.addEventListener('click', () => this.game.goToMenu());
  }

  private wireAchievements(_doc: UIKitDocument) {
    const btnBack = _doc.getElementById('btn-back') as UIKit.Text | undefined;
    btnBack?.addEventListener('click', () => {
      this.achievementsOpen = false;
      this.showPanel('achievements', false);
      this.showPanel('menu', true);
    });
  }

  private wireTutorial(doc: UIKitDocument) {
    const btnClose = doc.getElementById('btn-close') as UIKit.Text | undefined;
    btnClose?.addEventListener('click', () => {
      this.tutorialOpen = false;
      this.showPanel('tutorial', false);
      this.showPanel('menu', true);
    });
  }

  private showPanel(key: string, show: boolean) {
    const panel = this.panels[key];
    if (!panel || panel.visible === show) return;
    panel.visible = show;
    if (panel.entity?.object3D) panel.entity.object3D.visible = show;

    // ScreenSpace HUD handling
    if (key === 'hud') {
      if (show) {
        panel.entity.addComponent(ScreenSpace, {});
        panel.entity.addComponent(Follower, { target: this.world.player.head });
        const ov = panel.entity.getVectorView(Follower, 'offsetPosition');
        if (ov) { ov[0] = 0; ov[1] = 0.28; ov[2] = -0.8; }
      } else {
        if (panel.entity.hasComponent(ScreenSpace)) panel.entity.removeComponent(ScreenSpace);
        if (panel.entity.hasComponent(Follower)) panel.entity.removeComponent(Follower);
      }
    }
  }

  update(_delta: number, _time: number) {
    const state = this.game.state;

    // State transitions
    if (state !== this.prevState) {
      switch (state) {
        case 'menu':
          this.showPanel('menu', true);
          this.showPanel('hud', false);
          this.showPanel('gameover', false);
          this.showPanel('levelselect', false);
          this.showPanel('pause', false);
          break;
        case 'levelselect':
          this.showPanel('menu', false);
          this.showPanel('levelselect', true);
          this.showPanel('hud', false);
          this.showPanel('gameover', false);
          this.showPanel('pause', false);
          this.updateLevelSelectUI();
          break;
        case 'playing':
          this.showPanel('menu', false);
          this.showPanel('levelselect', false);
          this.showPanel('gameover', false);
          this.showPanel('pause', false);
          this.showPanel('hud', true);
          break;
        case 'paused':
          this.showPanel('pause', true);
          this.showPanel('hud', false);
          break;
        case 'complete':
          this.showPanel('hud', false);
          this.showPanel('gameover', true);
          this.updateGameoverUI();
          break;
      }
      this.prevState = state;
    }

    // Live HUD updates
    if (state === 'playing' && this.panels.hud?.doc) {
      const doc = this.panels.hud.doc;
      const level = doc.getElementById('level-name') as UIKit.Text | undefined;
      const swings = doc.getElementById('swings') as UIKit.Text | undefined;
      const targets = doc.getElementById('targets') as UIKit.Text | undefined;
      const timer = doc.getElementById('timer') as UIKit.Text | undefined;

      const lvlName = this.game.getLevelName(this.game.currentLevel);
      level?.setProperties({ text: `${this.game.currentLevel + 1}. ${lvlName}` });
      swings?.setProperties({ text: `Swings: ${this.game.swingsUsed} / Par ${this.game.getLevelPar(this.game.currentLevel)}` });
      targets?.setProperties({ text: `Targets: ${this.game.targetsHit}/${this.game.totalTargets}` });

      const mins = Math.floor(this.game.levelTime / 60);
      const secs = Math.floor(this.game.levelTime % 60);
      timer?.setProperties({ text: `${mins}:${secs.toString().padStart(2, '0')}` });
    }

    // Settings volume display
    if (this.settingsOpen && this.panels.settings?.doc) {
      const doc = this.panels.settings.doc;
      const sfxVal = doc.getElementById('sfx-val') as UIKit.Text | undefined;
      const musVal = doc.getElementById('mus-val') as UIKit.Text | undefined;
      sfxVal?.setProperties({ text: `${Math.round(this.audio.sfxVolume * 100)}%` });
      musVal?.setProperties({ text: `${Math.round(this.audio.musicVolume * 100)}%` });
    }

    // Achievements display
    if (this.achievementsOpen && this.panels.achievements?.doc) {
      this.updateAchievementsUI();
    }
  }

  private updateLevelSelectUI() {
    const doc = this.panels.levelselect?.doc;
    if (!doc) return;
    for (let i = 0; i < LEVELS.length; i++) {
      const btn = doc.getElementById(`lvl-${i}`) as UIKit.Text | undefined;
      const stars = this.game.saveData.levelStars[i];
      const starStr = stars > 0 ? ' ' + '*'.repeat(stars) : '';
      btn?.setProperties({ text: `${i + 1}. ${LEVELS[i].name}${starStr}` });
    }
  }

  private updateGameoverUI() {
    const doc = this.panels.gameover?.doc;
    if (!doc) return;

    const titleEl = doc.getElementById('title') as UIKit.Text | undefined;
    const starsEl = doc.getElementById('stars') as UIKit.Text | undefined;
    const swingsEl = doc.getElementById('swings-used') as UIKit.Text | undefined;
    const parEl = doc.getElementById('par-info') as UIKit.Text | undefined;
    const timeEl = doc.getElementById('time-info') as UIKit.Text | undefined;

    titleEl?.setProperties({ text: 'Level Complete!' });
    starsEl?.setProperties({ text: '*'.repeat(this.game.starsEarned) + '-'.repeat(3 - this.game.starsEarned) });
    swingsEl?.setProperties({ text: `Swings: ${this.game.swingsUsed}` });
    parEl?.setProperties({ text: `Par: ${this.game.getLevelPar(this.game.currentLevel)}` });

    const mins = Math.floor(this.game.levelTime / 60);
    const secs = Math.floor(this.game.levelTime % 60);
    timeEl?.setProperties({ text: `Time: ${mins}:${secs.toString().padStart(2, '0')}` });
  }

  private updateAchievementsUI() {
    const doc = this.panels.achievements?.doc;
    if (!doc) return;
    for (let i = 0; i < this.game.achievements.length; i++) {
      const ach = this.game.achievements[i];
      const el = doc.getElementById(`ach-${i}`) as UIKit.Text | undefined;
      const status = ach.unlocked ? '[*]' : '[ ]';
      el?.setProperties({ text: `${status} ${ach.name} - ${ach.desc}` });
    }
  }
}
