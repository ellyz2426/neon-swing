import { World } from '@iwsdk/core';
import { GameSystem } from './game';
import { UISystem } from './ui';
import { AudioManager } from './audio';
import { Environment } from './environment';

async function main() {
  const container = document.getElementById('scene-container') as HTMLDivElement;

  const world = await World.create(container, {
    xr: { offer: 'once' },
    input: { canvasPointerEvents: true },
    features: {
      physics: false,
      locomotion: false,
      grabbing: false,
    },
    render: {
      near: 0.01,
      far: 200,
      camera: { position: [0, 1.7, 3], lookAt: [0, 2.0, 0] },
    },
  });

  const audio = new AudioManager();
  const env = new Environment(world);
  env.build();

  world.registerSystem(GameSystem);
  world.registerSystem(UISystem);

  const game = world.getSystem(GameSystem)!;
  game.setRefs({ audio, env, world });

  const ui = world.getSystem(UISystem)!;
  ui.setRefs({ game, audio });
}

main();
