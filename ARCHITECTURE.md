# Pixel Gunner — Project Architecture & File Map

Game aksi pixel-art berbasis **Phaser 3.90** tanpa bundler/build step.
Seluruh script menggunakan classic `<script defer>` yang terhubung lewat namespace global `window.PixelGunner` (`PG`) agar **100% kompatibel dibuka langsung via `file://` maupun `http://`**, dengan line ending seragam **`LF` (`\n`)**.

## Struktur Folder

```text
pixel-dodge-game/
├── index.html                    # Shell HTML, HUD, menu jeda, & urutan <script defer>
├── style.css                     # Styling layar penuh, HUD, dan responsivitas
├── AGENTS.md                     # Kebijakan eksekusi wajib & peta cepat untuk agent
├── ARCHITECTURE.md               # Dokumentasi lengkap struktur file & optimasi
├── background.jpg                # Gambar latar belakang arena
├── icon-unarmed.png              # Icon HUD senjata: Manusia (kosong)
├── icon-knife.png                # Icon HUD senjata: Manusia (pisau)
├── icon-pistol.png               # Icon HUD senjata: Manusia (pistol)
├── icon-knight-unarmed.png       # Icon HUD senjata: Knight (gauntlet merah)
├── icon-knight-sword.png         # Icon HUD senjata: Knight (pedang)
├── assets/
│   └── sprites/                  # Sprite sheet base64 terisolasi (mencegah diff membengkak)
│       ├── human-sprites.js      # PG.sprites: HUMAN_IDLE, WALK, RUN, PISTOL, KNIFE, PUNCH, BLOCK
│       ├── knight-sprites.js     # PG.sprites: KNIGHT, RUN, FIGHT, SWORD, BLOCK (perisai heksagonal)
│       └── monster-sprites.js    # PG.sprites: MONSTER_SHEET & konstanta skala
└── src/
    ├── config.js                 # PG.constants, PG.dom, PG.state (appState), PG.activeScene
    ├── pixel-art.js              # Matriks pixel prosedural & helper kanvas/tekstur (PG.pixelArt)
    ├── audio.js                  # Web Audio SFX + noise buffer cache (PG.audio)
    ├── hud.js                    # WEAPON_ICONS, dirty-checked syncHud(), toggleTransform(), switchWeapon()
    ├── input.js                  # Listener keyboard (WASD/Panah/J/K/L/Shift/1-3/Q/E/CapsLock/Esc/P), blur & tombol UI
    ├── main.js                   # Konfigurasi & bootstrap Phaser.Game (load terakhir)
    └── scene/
        ├── sprite-setup.js       # PG.sceneMixins.spriteSetup: resize, tekstur prosedural, latar kota
        ├── visual-sync.js        # PG.sceneMixins.visualSync: pemilihan sprite aktif, flip, recoil tangkis, glow shield, showNotice()
        ├── combat.js             # PG.sceneMixins.combat: kombo, senjata, petir transformasi merah, pooled ring pukulan
        ├── monster.js            # PG.sceneMixins.monster: spawnMonster(), damagePlayer() (intercept tangkis), damageMonster(), updateMonster()
        └── main-scene.js         # Kelas PixelGunnerScene: constructor, create() (sprite & animasi), startNewGame(), pause/resume, update()
```

## Panduan Cepat: Ubah Apa → Buka File Mana?

| Tugas / Fitur | File yang Perlu Diubah |
|---|---|
| HP, damage, kecepatan, cooldown, toleransi lane | `src/config.js` |
| Efek suara (SFX) | `src/audio.js` |
| Icon HUD, label senjata, ganti senjata / tombol transform | `src/hud.js` (icon PNG di root) |
| Kontrol tombol keyboard / UI tombol pause/fullscreen | `src/input.js` (+ panduan di `index.html`) |
| Ganti / tambah sprite sheet manusia | `assets/sprites/human-sprites.js` + `src/scene/main-scene.js` |
| Ganti / tambah sprite sheet Knight (termasuk perisai) | `assets/sprites/knight-sprites.js` + `src/scene/main-scene.js` |
| Ganti / tambah sprite sheet monster | `assets/sprites/monster-sprites.js` + `src/scene/main-scene.js` |
| Arah hadap (`isLeftDefaultSheet`), glow shield, recoil tangkis, posisi bayangan/napas | `src/scene/visual-sync.js` |
| Serangan, kombo, efek petir transformasi, peluru, cincin pukulan | `src/scene/combat.js` |
| AI monster, bar HP monster, logic tangkis saat diserang (`damagePlayer`) | `src/scene/monster.js` |
| Loop utama `update()`, bintang latar, pause/resume, reset game | `src/scene/main-scene.js` |
| Ukuran/tampilan latar kota, resize viewport | `src/scene/sprite-setup.js` |
| CSS HUD, warna tema, layout menu jeda | `style.css` |

## Urutan Load Script (`index.html`)

1. Phaser 3.90 CDN
2. `src/config.js`
3. `assets/sprites/human-sprites.js`, `knight-sprites.js`, `monster-sprites.js`
4. `src/pixel-art.js`, `src/audio.js`, `src/hud.js`
5. `src/scene/sprite-setup.js`, `visual-sync.js`, `combat.js`, `monster.js`
6. `src/scene/main-scene.js` (menggabungkan mixin ke `PixelGunnerScene.prototype`)
7. `src/input.js`
8. `src/main.js`

## Optimasi Performa yang Sudah Diterapkan

- **Menghapus `backdrop-filter: blur(4px)`** pada `.hud-bar` dan `.weapon-indicator` di `style.css` agar browser tidak melakukan readback & blur GPU atas kanvas game setiap frame.
- **Dirty-checked stars** di `src/scene/main-scene.js`: `star.rect.setFillStyle(...)` hanya dipanggil saat status terang/redup berubah, bukan 60x/detik per bintang.
- **Dirty-checked HUD** di `src/hud.js`: `shotsEl`, `hpEl`, `killsEl`, dan class tier HP hanya ditulis ke DOM saat nilainya benar-benar berubah.
- **Transform-only scaling** pada `playerShadow` dan `monsterHpFill` (`setScale(x, 1)` + cache warna fill HP) untuk menghindari rebuild geometri `Rectangle` di WebGL/Canvas setiap frame.
- **Reusable noise buffer** di `src/audio.js`: satu `AudioBuffer` white-noise 0.35s di-cache & di-slice via `start(now, 0, duration)` tanpa alokasi/GC per serangan.
- **Reusable `punchRingGfx`** di `src/scene/combat.js`: satu objek `Graphics` dipakai ulang untuk cincin benturan pukulan (tidak lagi `add`/`destroy` tiap pukul).
- **Resolusi teks efek diturunkan `3 → 2`** pada `spawnDamageNumber` & `showNotice` agar ukuran tekstur kanvas berkurang >2x tetap tajam.
- **WebGL `powerPreference: 'high-performance'`** pada `src/main.js`.

## Verifikasi Cepat

```powershell
Get-ChildItem -Recurse -Include *.js -Path assets,src | ForEach-Object { node --check $_.FullName }
```
