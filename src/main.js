(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});

  // Konfigurasi Phaser 3 layar penuh pixel art
  const config = {
    type: Phaser.AUTO,
    parent: 'game-stage',
    width: window.innerWidth || 640,
    height: window.innerHeight || 480,
    transparent: true,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    powerPreference: 'high-performance',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 0 },
        debug: false,
      },
    },
    scene: [PG.PixelGunnerScene],
  };

  PG.game = new Phaser.Game(config);
  PG.hud.syncHud();
})();
