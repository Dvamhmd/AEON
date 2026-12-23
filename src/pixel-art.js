(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});

  // Palet karakter 30x34 detail: laki-laki berjaket hitam + pistol realistis
  const CHAR_PALETTE = {
    o: '#090b12', // Outline gelap
    H: '#16141a', // Rambut hitam-coklat gelap (bayangan)
    h: '#27232e', // Rambut midtone lembut
    r: '#443e52', // Kilau rambut halus
    s: '#f2c29b', // Kulit utama
    l: '#ffd9b5', // Highlight kulit
    d: '#cf926b', // Bayangan kulit
    w: '#f4f7ff', // Putih mata
    e: '#121624', // Pupil & alis
    b: '#11141e', // Baju/jaket hitam utama
    m: '#1f2536', // Lipatan baju hitam
    B: '#364059', // Highlight bahu/tepi baju hitam
    z: '#0a0c12', // Bayangan lengan dalam
    c: '#e2e8f7', // Kerah dalam putih/perak
    g: '#a7b4d1', // Resleting & gesper perak
    p: '#28385c', // Celana jeans biru gelap
    P: '#3d5487', // Highlight celana jeans
    q: '#1b253d', // Bayangan celana (kaki belakang)
    k: '#181c26', // Sepatu gelap
    K: '#3a445c', // Highlight sepatu
    u: '#e4eaf5', // Sol sepatu putih
    x: '#2d3545', // Rangka & laras baja gelap pistol
    X: '#64748b', // Slide gunmetal pistol
    S: '#cbd5e1', // Kilau slide & bidikan depan/belakang
    T: '#1a1f29', // Gagang pistol gelap
    t: '#475569', // Pelindung pelatuk (trigger guard)
  };

  // Frame karakter 30x34 menghadap kanan (flipX otomatis saat ke kiri)
  const PLAYER_FRAMES = [
    // Frame 0: idle0 (siaga memegang pistol 9mm)
    [
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobbbggbbbooTxo.........',
      '......oobbbggbbbo.oo..........',
      '......oobmmggmmboo............',
      '......opPPPppPPPpo............',
      '......opPppooppPpo............',
      '......oppPo..oPppo............',
      '......oPPpo..opPPo............',
      '......opppo..opppo............',
      '......opPpo..opPpo............',
      '......opppo..opppo............',
      '......okkko..okkko............',
      '.....okKKko..okKKko...........',
      '.....okkkKko.okkkKko..........',
      '.....ouuuuoo.ouuuuoo..........',
      '......ooooo...ooooo...........',
    ],
    // Frame 1: idle1 (berkedip)
    [
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsllslssllsso...........',
      '....oHdsseesssseeso...........',
      '....oddssssssdsssso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobbbggbbbooTxo.........',
      '......oobbbggbbbo.oo..........',
      '......oobmmggmmboo............',
      '......opPPPppPPPpo............',
      '......opPppooppPpo............',
      '......oppPo..oPppo............',
      '......oPPpo..opPPo............',
      '......opppo..opppo............',
      '......opPpo..opPpo............',
      '......opppo..opppo............',
      '......okkko..okkko............',
      '.....okKKko..okKKko...........',
      '.....okkkKko.okkkKko..........',
      '.....ouuuuoo.ouuuuoo..........',
      '......ooooo...ooooo...........',
    ],
    // Frame 2: walk0 (langkah kanan depan + pegang pistol taktis dua tangan)
    [
      '..............................',
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobbbggbbbooTxo.........',
      '......oobmmggmmbo.oo..........',
      '......oqqqppPPPpo.............',
      '.....oqqqqoopPPppo............',
      '....oqqqo....oPPppo...........',
      '...oqqqo......oPPppo..........',
      '...oqqo........opppo..........',
      '...oqqo........opPpo..........',
      '...oqqo........opppo..........',
      '..okKKo........okkko..........',
      '..okKKko......okKKko..........',
      '..ouuuuo......okkkKko.........',
      '...oooo.......ouuuuoo.........',
      '...............ooooo..........',
    ],
    // Frame 3: walk1 (passing + pegang pistol taktis dua tangan)
    [
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobmmggmmbooTxo.........',
      '......oqPPppPPppo.oo..........',
      '......oqPpoopPPpo.............',
      '......oqqpo.opPpo.............',
      '......oqppo.opppo.............',
      '......oqppo.opPpo.............',
      '......oqppo.opppo.............',
      '......oqppo.opPpo.............',
      '......oqppo.okKKo.............',
      '......okkko.okkkKko...........',
      '.....okKKko.ouuuuoo...........',
      '.....okKKko..ooooo............',
      '.....okkkKko..................',
      '.....ouuuuoo..................',
      '......ooooo...................',
    ],
    // Frame 4: walk2 (langkah kiri depan + pegang pistol taktis dua tangan)
    [
      '..............................',
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobbbggbbbooTxo.........',
      '......oobmmggmmbo.oo..........',
      '......oPPppqqqqo..............',
      '.....oPPPpoooqqqqo............',
      '....oPPpo.....oqqqo...........',
      '...oPPpo.......oqqqo..........',
      '...oppo.........oqqo..........',
      '..opPpo.........oqqo..........',
      '..oppo..........oqqo..........',
      '..okkko........okKKo..........',
      '.okKKko.......okKKko..........',
      '.okkkKko......ouuuuo..........',
      '.ouuuuoo.......oooo...........',
      '..ooooo.......................',
    ],
    // Frame 5: walk3 (passing berlawanan + pegang pistol taktis dua tangan)
    [
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobmmggmmbooTxo.........',
      '......oPPppqqPPpo.oo..........',
      '......oPPpooqPPpo.............',
      '......opPpo.oqppo.............',
      '......opppo.oqppo.............',
      '......opPpo.oqppo.............',
      '......opppo.oqppo.............',
      '......opPpo.oqppo.............',
      '......okKKo.oqppo.............',
      '.....okkkKko.okkko............',
      '.....ouuuuoo.okKKko...........',
      '......ooooo..okKKko...........',
      '.............okkkKko..........',
      '.............ouuuuoo..........',
      '..............ooooo...........',
    ],
    // Frame 6: jump (melompat dengan pegangan pistol taktis dua tangan)
    [
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...........',
      '...oBbbmmbbggbbmmbbo.x.....S..',
      '...oBbmzbbbgbbbmmbboxSSxXSXXo.',
      '...obBzzbbBmmBmmbssslxxtxxxo..',
      '...obBmmBBmmmmmmbsssdT.to.....',
      '...oozzzzzzzzzzzbooTTooo......',
      '......oobbbggbbbooTxo.........',
      '......oobmmggmmbo.oo..........',
      '.....oqqqppPPPpo..............',
      '....oqqqqoopPPPpo.............',
      '....oqqqo...opPPpo............',
      '...oqqqo....okKKko............',
      '...okKKo....okkkKko...........',
      '..okkkKko...ouuuuoo...........',
      '..ouuuuoo....ooooo............',
      '...ooooo......................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
      '..............................',
    ],
    // Frame 7: shoot (kuda-kuda menembak dua tangan ala polisi)
    [
      '.......oooo.oooo..............',
      '.....ooHHhhohhhHHoo...........',
      '....oHHhrrhhrrrhHHHo..........',
      '....oHHhrrhhHhhhHHHo..........',
      '....oHHhhlHHHHhHHhHo..........',
      '....oHHsllhHllhhHso...........',
      '....oHdsseeslsseeso...........',
      '....oHdsswessssweso...........',
      '....oddsswessdsweso...........',
      '....oddsssssddsssso...........',
      '.....ooddsssssdddo............',
      '......oooodddddoo.............',
      '.....ooBBbcccbbBoo............',
      '....oBBbmbbcgbbbBbo...x.....S.',
      '...oBbbmmbbggbbmmBbo.xSSxXSXXo',
      '...oBbmBmmBmmBmmBsssslxxtxxxo.',
      '...obBmzzzzzzzzzbssssdT.to....',
      '...obbmoobbbggbbboooTTooo.....',
      '....oo.obbbbggbbbooTxo........',
      '......oobbbbggbbbo.oo.........',
      '......oobmmggmmboo............',
      '......oobmmggmmboo............',
      '......opPPPppPPPpo............',
      '......opPppooppPpo............',
      '......oppPo..oPppo............',
      '......oPPpo..opPPo............',
      '......opppo..opppo............',
      '......opPpo..opPpo............',
      '......opppo..opppo............',
      '......okkko..okkko............',
      '.....okKKko..okKKko...........',
      '.....okkkKko.okkkKko..........',
      '.....ouuuuoo.ouuuuoo..........',
      '......ooooo...ooooo...........',
    ],
  ];

  // Frame 8: idle_breathe (hembusan nafas - tubuh atas turun 1px, kaki tetap menapak)
  PLAYER_FRAMES.push(['.'.repeat(PLAYER_FRAMES[0][0].length), ...PLAYER_FRAMES[0].slice(0, 21), ...PLAYER_FRAMES[0].slice(22)]);

  // Frame karakter dengan pisau taktis (diturunkan dari pose dasar + pose tebas)
  function buildKnifeFrames(pistolFrames) {
    const patchStandardPose = (frame, startRow) => {
      const next = frame.slice();
      next[startRow] = `${next[startRow].slice(0, 18)}.......oo...`;
      next[startRow + 1] = `${next[startRow + 1].slice(0, 20)}....oxSo..`;
      next[startRow + 2] = `${next[startRow + 2].slice(0, 20)}...oxSo...`;
      next[startRow + 3] = `${next[startRow + 3].slice(0, 17)}ssslxtXSo....`;
      next[startRow + 4] = `${next[startRow + 4].slice(0, 17)}sssdTxo......`;
      next[startRow + 5] = `${next[startRow + 5].slice(0, 18)}.oTo........`;
      next[startRow + 6] = `${next[startRow + 6].slice(0, 17)}...o.........`;
      next[startRow + 7] = `${next[startRow + 7].slice(0, 17)}.............`;
      return next;
    };

    const result = [];
    pistolFrames.forEach((frame, index) => {
      if (index === 2 || index === 4 || index === 8) {
        result.push(patchStandardPose(frame, 14));
        return;
      }
      if (index === 7) {
        const baseTorso = pistolFrames[0];

        // Frame 7: awalan tebasan (lengan & tangan ditarik ke atas-belakang bahu)
        const windup = baseTorso.slice();
        windup[8] = 'oo..oddsswessdsweso...........';
        windup[9] = 'oSo.oddsssssddsssso...........';
        windup[10] = 'oxSo.ooddsssssdddo............';
        windup[11] = '.oxto.oooodddddoo.............';
        windup[12] = '.oTlssoBBbcccbbBoo............';
        windup[13] = '..oBssBbmbbcgbbbBbo...........';
        windup[14] = '...oBbbmmbbggbbmmbbo..........';
        windup[15] = '...oBbmzbbbgbbbmmbbo..........';
        windup[16] = '...obBmmmbbggbbmmbo...........';
        windup[17] = '...obBmmmbbggbbmmbo...........';
        windup[18] = '...oobbbbbbggbbbboo...........';
        windup[19] = '......oobbbggbbbo.............';
        windup[20] = '......oobbbggbbbo.............';
        result.push(windup);

        // Frame 8: ayunan atas-depan (lengan terayun melintasi dada ke depan-atas)
        const swingHigh = baseTorso.slice();
        swingHigh[9] = '....oddsssssddsssso......oo...';
        swingHigh[10] = '.....ooddsssssdddo......oxSo..';
        swingHigh[11] = '......oooodddddoo......oxSo...';
        swingHigh[12] = '.....ooBBbcccbbBoo....oxtXo...';
        swingHigh[13] = '....oBBbmmmmmBmmBsssslTo......';
        swingHigh[14] = '...oBbbmBBzzzzzzzsssdTo.......';
        swingHigh[15] = '...oBbmzbbbggbbmmboooo........';
        swingHigh[16] = '...obBmmmbbggbbmmbo...........';
        swingHigh[17] = '...obBmmmbbggbbmmbo...........';
        swingHigh[18] = '...oobbbbbbggbbbboo...........';
        swingHigh[19] = '......oobbbggbbbo.............';
        swingHigh[20] = '......oobbbggbbbo.............';
        result.push(swingHigh);

        // Frame 9: tebasan penuh ke depan (lengan & bilah pisau terjulur lurus)
        const strike = frame.slice();
        strike[13] = `${strike[13].slice(0, 19)}...........`;
        strike[14] = `${strike[14].slice(0, 20)}.oxo......`;
        strike[15] = `${strike[15].slice(0, 17)}ssssltxxxxxo.`;
        strike[16] = `${strike[16].slice(0, 17)}ssssdTSSSSSSo`;
        strike[17] = `${strike[17].slice(0, 20)}ooxoooooo.`;
        strike[18] = `${strike[18].slice(0, 18)}....o.......`;
        strike[19] = `${strike[19].slice(0, 18)}............`;
        result.push(strike);

        // Frame 10: ayunan lanjutan ke bawah-depan (lengan & pergelangan turun natural)
        const follow = baseTorso.slice();
        follow[14] = '...oBbbmmbbggbbmmbbo..........';
        follow[15] = '...oBbmzbbbgbbbmmbbo..........';
        follow[16] = '...obBmmBBmmmmmmbbo...........';
        follow[17] = '...obBmmzzBmmmmmBssso.........';
        follow[18] = '...oozzzzzzzBmmBsssdtxo.......';
        follow[19] = '......oobbbggbbbbooTtxSSo.....';
        follow[20] = '......oobbbggbbbo...oxSSo.....';
        follow[21] = '......oobmmggmmboo...oxSo.....';
        follow[22] = '......opPPPppPPPpo....oo......';
        result.push(follow);
        return;
      }
      result.push(patchStandardPose(frame, 13));
    });
    return result;
  }

  const KNIFE_FRAMES = buildKnifeFrames(PLAYER_FRAMES);

  const SLASH_PALETTE = {
    w: '#ffffff',
    s: '#e2e8f0',
    c: '#93c5fd',
    b: '#38bdf8',
  };

  // Efek ayunan tebasan pisau 3 frame (22x24) untuk gerak sabit yang dinamis
  const SLASH_FRAMES = [
    [
      '....bb................',
      '......bcc.............',
      '.......ccssw..........',
      '.........cssww........',
      '..........ccssww......',
      '...........csssww.....',
      '............ccssww....',
      '.............csssww...',
      '.............ccsswww..',
      '..............csssww..',
      '..............ccsswww.',
      '...............csswww.',
      '...............csswww.',
      '..............ccsswww.',
      '..............csssww..',
      '.............ccsswww..',
      '.............csssww...',
      '............ccssww....',
      '...........csssww.....',
      '..........ccssww......',
      '.........cssww........',
      '.......ccssw..........',
      '......bcc.............',
      '....bb................',
    ],
    [
      '......................',
      '.........bc...........',
      '..........csww........',
      '............csww......',
      '.............cswww....',
      '..............sswww...',
      '....bb.........sswww..',
      '................sswww.',
      '......cc.........swwww',
      '.................swwww',
      '........ss.......swwww',
      '.................swwww',
      '.................swwww',
      '........ss.......swwww',
      '.................swwww',
      '......cc.........swwww',
      '................sswww.',
      '....bb.........sswww..',
      '..............sswww...',
      '.............cswww....',
      '............csww......',
      '..........csww........',
      '.........bc...........',
      '......................',
    ],
    [
      '......................',
      '......................',
      '............b.........',
      '..............c.......',
      '...............sw.....',
      '................sw....',
      '.................cw...',
      '..................sw..',
      '..................sw..',
      '...................sw.',
      '...................cw.',
      '....................sw',
      '....................sw',
      '...................cw.',
      '...................sw.',
      '..................sw..',
      '..................sw..',
      '.................cw...',
      '................sw....',
      '...............sw.....',
      '..............c.......',
      '............b.........',
      '......................',
      '......................',
    ],
  ];

  const BULLET_PALETTE = {
    k: '#140c16',
    w: '#ffffff',
    y: '#fff4a3',
    Y: '#ffb703',
    R: '#fb5607',
    r: '#d90429',
  };

  // Peluru pistol ringkas 5x3 dengan ujung terang & ekor api
  const BULLET_FRAMES = [
    [
      '.kkk.',
      'RYwwk',
      '.kkk.',
    ],
  ];

  // Kilatan api laras pistol (muzzle flash) 16x12 (2 variasi api)
  const MUZZLE_FRAMES = [
    [
      '....r........r..',
      '...rR..r...rRr..',
      '.rRRy..Rr.rRYr..',
      'kRYyyYRYyYYyYRR.',
      'kwwyyyywwwwyyyYR',
      'kwwwwwwwwwwwyyYR',
      'kwwyyyywwwwyyyYR',
      'kRYyyYRYyYYyYRR.',
      '.rRRy..Rr.rRYr..',
      '...rR..r...rRr..',
      '....r........r..',
      '................',
    ],
    [
      '..r.....r.......',
      '..Rr..rRr...r...',
      '..RYrrYYRr.rRr..',
      'kRYYyYYyyYYRyRr.',
      'kwwyyyywwwyyYYRR',
      'kwwwwwwwwwyyyYYR',
      'kwwyyyywwwyyYYRR',
      'kRYYyYYyyYYRyRr.',
      '..RYrrYYRr.rRr..',
      '..Rr..rRr...r...',
      '..r.....r.......',
      '................',
    ],
  ];

  const BUILDING_PATTERN = [
    { w: 34, h: 52, win: [[6, 10], [18, 10], [12, 24]] },
    { w: 28, h: 74, win: [[8, 10], [16, 18], [8, 32], [16, 44]] },
    { w: 38, h: 42, win: [[8, 10], [22, 16]] },
    { w: 30, h: 86, win: [[7, 12], [17, 12], [7, 28], [17, 42], [7, 56]] },
    { w: 42, h: 56, win: [[8, 12], [20, 12], [28, 24], [14, 34]] },
    { w: 26, h: 68, win: [[6, 10], [14, 22], [6, 38]] },
    { w: 36, h: 48, win: [[8, 12], [22, 14], [14, 28]] },
    { w: 32, h: 92, win: [[8, 10], [18, 18], [8, 34], [18, 48], [8, 62]] },
    { w: 38, h: 60, win: [[8, 12], [24, 12], [14, 28], [24, 38]] },
    { w: 34, h: 72, win: [[8, 12], [20, 22], [8, 38], [20, 48]] },
  ];


  function createSpriteSheetFromMatrices(scene, key, frames, palette, frameWidth, frameHeight) {
    if (scene.textures.exists(key)) return;

    const sheetCanvas = document.createElement('canvas');
    sheetCanvas.width = frameWidth * frames.length;
    sheetCanvas.height = frameHeight;
    const ctx = sheetCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    frames.forEach((matrix, frameIndex) => {
      const offsetX = frameIndex * frameWidth;
      for (let row = 0; row < matrix.length; row += 1) {
        const line = matrix[row];
        for (let col = 0; col < line.length; col += 1) {
          const ch = line[col];
          if (ch === '.') continue;
          const color = palette[ch];
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(offsetX + col, row, 1, 1);
        }
      }
    });

    scene.textures.addSpriteSheet(key, sheetCanvas, {
      frameWidth,
      frameHeight,
    });
  }

  function createPixelTexture(scene, key, size = 2, color = '#ffffff') {
    if (scene.textures.exists(key)) return;
    const tex = scene.textures.createCanvas(key, size, size);
    const ctx = tex.getContext();
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, size, size);
    tex.refresh();
  }


  PG.pixelArt = {
    CHAR_PALETTE,
    PLAYER_FRAMES,
    KNIFE_FRAMES,
    SLASH_PALETTE,
    SLASH_FRAMES,
    BULLET_PALETTE,
    BULLET_FRAMES,
    MUZZLE_FRAMES,
    BUILDING_PATTERN,
    createSpriteSheetFromMatrices,
    createPixelTexture,
  };
})();
