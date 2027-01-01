(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});
  PG.sprites = PG.sprites || {};

  // Masker wajah hitam terpisah (22x13 PNG transparan, diekstrak dari frame 7 animasi masker agar identik, hadap default kiri)
  const HUMAN_MASK_W = 22;
  const HUMAN_MASK_H = 13;
  const HUMAN_MASK_SCALE_MULT = 1;
  const HUMAN_MASK_ORIGIN_Y = 0;
  const HUMAN_MASK_OFFSET_X = 0.5;
  const HUMAN_MASK_OFFSET_Y = -0.5;
  const HUMAN_MASK_DATA_URI = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABYAAAANCAYAAACtpZ5jAAABE0lEQVR42q2T/W6CMBTFfYctc3/uA2sLOpXRQikFDCa+/xOd5dZ1lg2BLSM5uQlpf/fcjy4W//At7x8xeuDhbonvmgP1ugnsujPKskaeGxe1rjCULNSoWzpQ10e07cnJ2hZVRWqcjKFk5ZcoaVFU0xV1p7MDN00XgJuejOmLEkyCvWOtLaw9frptB4EkcqxUH3yzx+SWLlyhVzD9D6EU01QiEVuMDs/DCUSDo4thghBKklIjid/AVmIc6sGXjShdSzzQRw/NshxCbLFm8fRWhHCatpRFMLiLa6pkv8/AIo7np2jWjv+AHw4SaaqglEGWFdjt3iF4gijisx/OIHjFNmAsdj2kkjnf4PVl/Tfg1NP+rdMP4p/wKoWqybcAAAAASUVORK5CYII=';

  // Per-texture, per-frame anchor [frontX, topY] relatif terhadap origin sprite (fw*0.5, fh*oy)
  // frontX positif mengarah ke depan karakter; topY adalah tepi atas masker (tepat di bawah mata)
  const HUMAN_MASK_ANCHORS = {
    "human_idle": [
      [
        13.5,
        -72
      ]
    ],
    "player_walk": [
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -72
      ]
    ],
    "human_run": [
      [
        14,
        -71
      ],
      [
        23,
        -67
      ],
      [
        20,
        -70
      ],
      [
        23,
        -73
      ],
      [
        17,
        -72
      ],
      [
        20,
        -69
      ],
      [
        15,
        -70
      ],
      [
        14,
        -71
      ]
    ],
    "human_pistol": [
      [
        12,
        -71
      ],
      [
        13,
        -71
      ],
      [
        10,
        -71
      ],
      [
        8,
        -71
      ],
      [
        8,
        -72
      ],
      [
        8,
        -71
      ],
      [
        11,
        -71
      ],
      [
        12,
        -71
      ]
    ],
    "human_pistol_walk": [
      [
        13,
        -72
      ],
      [
        14,
        -72
      ],
      [
        13,
        -71
      ],
      [
        13,
        -72
      ],
      [
        14,
        -72
      ],
      [
        13,
        -71
      ],
      [
        14,
        -71
      ],
      [
        15,
        -72
      ]
    ],
    "human_pistol_carry": [
      [
        14,
        -72
      ],
      [
        14,
        -72
      ],
      [
        14,
        -72
      ],
      [
        14,
        -72
      ]
    ],
    "human_knife": [
      [
        16,
        -73
      ],
      [
        15,
        -73
      ],
      [
        15,
        -73
      ],
      [
        15,
        -73
      ],
      [
        16,
        -72
      ],
      [
        21,
        -70
      ],
      [
        14,
        -69
      ],
      [
        16,
        -73
      ]
    ],
    "human_knife_walk": [
      [
        12,
        -72
      ],
      [
        13,
        -71
      ],
      [
        13,
        -72
      ],
      [
        6,
        -72
      ],
      [
        13,
        -72
      ]
    ],
    "human_knife_carry": [
      [
        14,
        -72
      ],
      [
        14,
        -72
      ],
      [
        14,
        -72
      ],
      [
        14,
        -72
      ]
    ],
    "human_knife_plain": [
      [
        16,
        -73
      ],
      [
        15,
        -73
      ],
      [
        15,
        -73
      ],
      [
        15,
        -73
      ],
      [
        16,
        -72
      ],
      [
        21,
        -70
      ],
      [
        14,
        -69
      ],
      [
        16,
        -73
      ]
    ],
    "human_knife_plain_walk": [
      [
        12,
        -72
      ],
      [
        13,
        -71
      ],
      [
        13,
        -72
      ],
      [
        6,
        -72
      ],
      [
        13,
        -72
      ]
    ],
    "human_knife_plain_carry": [
      [
        14,
        -72
      ],
      [
        14,
        -72
      ],
      [
        14,
        -72
      ],
      [
        14,
        -72
      ]
    ],
    "human_punch": [
      [
        12,
        -71
      ],
      [
        14,
        -69
      ],
      [
        17,
        -70
      ],
      [
        20,
        -69
      ],
      [
        15,
        -70
      ],
      [
        15,
        -70
      ],
      [
        10,
        -71
      ],
      [
        12,
        -71
      ]
    ],
    "human_punch_walk": [
      [
        14,
        -72
      ],
      [
        13,
        -71
      ],
      [
        14,
        -71
      ],
      [
        13,
        -70
      ],
      [
        15,
        -71
      ],
      [
        11,
        -64
      ],
      [
        14,
        -71
      ],
      [
        13,
        -72
      ]
    ],
    "human_dodge_back": [
      [13, -73],
      [15, -69],
      [17, -67],
      [18, -66],
      [19, -67],
      [18, -68],
      [14, -69],
      [13, -73]
    ],
    "human_block": [
      [
        12.5,
        -73.5
      ],
      [
        10.5,
        -71.5
      ],
      [
        9.5,
        -70.5
      ],
      [
        6.5,
        -69.5
      ],
      [
        13.5,
        -72.5
      ],
      [
        13.5,
        -73.5
      ]
    ],
    "human_dash": [
      [
        28,
        -66
      ],
      [
        35,
        -67
      ],
      [
        36,
        -67
      ],
      [
        36,
        -70
      ],
      [
        22,
        -68
      ],
      [
        18,
        -74
      ]
    ],
    "human_dash_stab": [
      [17, -65],
      [35, -66],
      [34, -69],
      [23, -68],
      [24, -68],
      [19, -67],
      [17, -69],
      [19, -72]
    ],
    "human_death": [
      [
        20,
        -74
      ],
      [
        3,
        -75
      ],
      [
        -5,
        -69
      ],
      [
        -6,
        -52
      ],
      [
        -7,
        -48
      ],
      [
        -8,
        -39
      ],
      null,
      null
    ],
    "human_throw": [
      [
        15,
        -72
      ],
      [
        21,
        -75
      ],
      [
        1,
        -65
      ],
      [
        3,
        -73
      ],
      [
        0,
        -72
      ],
      [
        -2,
        -71
      ]
    ],
    "human_pickup": [
      [
        14,
        -70
      ],
      [
        17,
        -65
      ],
      [
        20,
        -56
      ],
      [
        21,
        -48
      ],
      [
        19,
        -52
      ],
      [
        16,
        -66
      ],
      [
        14,
        -70
      ],
      [
        14,
        -71
      ]
    ],
    "human_fall": [
      [
        11,
        -61
      ],
      [
        15,
        -65
      ],
      [
        16,
        -60
      ],
      [
        18,
        -58
      ],
      [
        20,
        -44
      ],
      [
        20,
        -51
      ],
      [
        17,
        -66
      ],
      [
        15,
        -72
      ]
    ],
    "human_jump": [
      [
        14,
        -72
      ],
      [
        21,
        -59
      ],
      [
        22,
        -65
      ],
      [
        22,
        -70
      ],
      [
        22,
        -59
      ],
      [
        22,
        -65
      ],
      [
        16,
        -58
      ],
      [
        14,
        -71
      ]
    ],
    "human_jump_up": [
      [
        15,
        -71
      ],
      [
        18,
        -61
      ],
      [
        17,
        -82
      ],
      [
        14,
        -82
      ],
      [
        15,
        -84
      ],
      [
        15,
        -79
      ],
      [
        14,
        -50
      ],
      [
        15,
        -72
      ]
    ],
    "human_transform_idle": [
      [
        14,
        -73
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ],
      [
        14,
        -74
      ]
    ],
    "human_transform_walk": [
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -73
      ],
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -72
      ],
      [
        15,
        -73
      ],
      [
        15,
        -72
      ]
    ],
    "human_transform_run": [
      [
        20,
        -71
      ],
      [
        23,
        -75
      ],
      [
        17,
        -72
      ],
      [
        20,
        -68
      ],
      [
        20,
        -71
      ],
      [
        23,
        -75
      ],
      [
        17,
        -72
      ],
      [
        20,
        -68
      ],
      [
        20,
        -69
      ],
      [
        23,
        -72
      ]
    ],
    "human_pistol_run_stow": [
      [13, -71],
      [14, -71],
      [17, -70],
      [18, -71]
    ],
    "human_knife_run_stow": [
      [18, -70],
      [17, -72],
      [13, -70],
      [19, -72]
    ],
    "human_plain_knife_run_stow": [
      [18, -70],
      [17, -72],
      [13, -70],
      [19, -72]
    ],
    "human_knife_combo2": [
      [31, -59],
      [15, -93],
      [11, -97],
      [19, -72]
    ],
    "human_knife_plain_combo2": [
      [31, -59],
      [15, -93],
      [11, -97],
      [19, -72]
    ],
    "human_knife_combo3": [
      [21, -70],
      [34, -65],
      [16, -66],
      [15, -70]
    ],
    "human_knife_plain_combo3": [
      [21, -70],
      [34, -65],
      [16, -66],
      [15, -70]
    ]
  };

  // Sprite sheet guard/block manusia dengan masker terintegrasi di belakang kepalan tangan (6 frame 70x100, hadap kanan)
  const HUMAN_BLOCK_MASK_SHEET_DATA_URI = 'data:image/png;base64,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';

  Object.assign(PG.sprites, {
    HUMAN_MASK_W,
    HUMAN_MASK_H,
    HUMAN_MASK_SCALE_MULT,
    HUMAN_MASK_ORIGIN_Y,
    HUMAN_MASK_OFFSET_X,
    HUMAN_MASK_OFFSET_Y,
    HUMAN_MASK_DATA_URI,
    HUMAN_MASK_ANCHORS,
    HUMAN_BLOCK_MASK_SHEET_DATA_URI,
  });
})();
