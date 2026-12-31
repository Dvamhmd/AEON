(() => {
  'use strict';
  const PG = (window.PixelGunner = window.PixelGunner || {});

  const CHAR_DELAY_MS = 24;
  const BEDROOM_INTRO_LINES = [
    { speaker: 'radio', name: 'RADIO BERITA MALAM', text: '...Krszz... Laporan orang hilang di Jogja kembali melonjak pekan ini...' },
    { speaker: 'radio', name: 'RADIO BERITA MALAM', text: '...Warga diimbau tetap berada di dalam rumah setelah larut malam...' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Lagi... Makin banyak saja yang lepas kendali.' },
    { speaker: 'mc', name: 'Player', text: 'Kerjaan makin menumpuk malam ini.' },
    { speaker: 'mc', name: 'Player', text: 'Monster atau kejahatan malam... semuanya sama saja.' },
    { speaker: 'mc', name: 'Player', text: 'Saatnya ambil jaket dan keluar lewat pintu. Kota ini harus dibersihkan.' },
  ];
  const BEDROOM_RADIO_NEWS_VARIANTS = [
    [
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Laporan orang hilang di Jogja kembali melonjak pekan ini.' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Warga diimbau tetap berada di dalam rumah setelah larut malam.' },
    ],
    [
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Aksi begal kembali dilaporkan di beberapa ruas jalan sepi dan sekitar perumahan.' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Pengendara diminta tidak melintas sendirian di atas pukul sepuluh malam.' },
    ],
    [
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Mengaku sudah jatuh cinta sejak lama...' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Seorang pria menikahi sawit.' },
    ],
    [
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Beberapa warga melaporkan suara geraman dan sosok tak dikenal di sekitar lahan kosong.' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Sumber gangguan masih diselidiki. Masyarakat diimbau tidak mendekati lokasi.' },
    ],
    [
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Sejumlah perumahan dan warung malam mulai tutup lebih awal sejak pukul sembilan.' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Pengurus lingkungan mengingatkan warga agar mengunci pintu dan pagar sebelum tidur.' },
    ],
    [
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Kebakaran hutan semakin marak terjadi di Indonesia.' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Dan penyelidik masih belum menemukan tersangka aslinya.' },
      { speaker: 'radio', name: 'RADIO BERITA MALAM', text: 'Apakah ada sesuatu yang dirahasiakan?' },
    ],
  ];
  const BEDROOM_RADIO_LINES = BEDROOM_RADIO_NEWS_VARIANTS[0];
  const RIDER_DIALOGUE_LINES = [
    { speaker: 'pm', name: 'PENGENDARA MOTOR', text: 'T-Terima kasih...' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Pergilah... Jangan berkeliaran terlalu malam.' },
    { speaker: 'mc', name: 'Player', text: 'Kota pelajar ini milik begal di malam hari....' },
    { speaker: 'pm', name: 'PENGENDARA MOTOR', text: 'Iya... aku kapok. Tapi sebelum aku pergi...' },
    { speaker: 'pm', name: 'PENGENDARA MOTOR', text: 'Siapa kamu sebenarnya?' },
    { speaker: 'mc', name: 'Player', text: 'Entahlah...' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'pm', name: 'PENGENDARA MOTOR', text: '....' },
    { speaker: 'pm', name: 'PENGENDARA MOTOR', text: 'Terima kasih, orang asing. Hati-hati juga di sini.' },
  ];
  const BAKSO_DIALOGUE_LINES = [
    { speaker: 'bakso', name: 'TUKANG BAKSO', text: 'Malem, Mas... masih aja keluar jam segini.' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Belum tutup, Pak?' },
    { speaker: 'bakso', name: 'TUKANG BAKSO', text: 'Nanggung, Mas. Paling bentar lagi beres-beres.' },
    { speaker: 'bakso', name: 'TUKANG BAKSO', text: 'Perumahan sekarang jam sembilan aja udah sepi... pada takut berita orang hilang itu.' },
    { speaker: 'bakso', name: 'TUKANG BAKSO', text: 'Padahal ya, Mas, kalau dipikir-pikir... di depan perumahan juga sering ada begal.' },
    { speaker: 'mc', name: 'Player', text: 'Iya. Makanya Bapak juga jangan kemaleman.' },
    { speaker: 'bakso', name: 'TUKANG BAKSO', text: 'Haha, iya Mas. Nyari rezeki aja. Mas sendiri mau ke jalan besar?' },
    { speaker: 'mc', name: 'Player', text: 'Ada urusan sebentar.' },
    { speaker: 'bakso', name: 'TUKANG BAKSO', text: 'Hati-hati ya, Mas. Kalau pulang nanti masih buka, mampir aja.' },
  ];
  const SATPAM_DIALOGUE_LINES = [
    { speaker: 'satpam', name: 'SATPAM', text: 'Malem, Mas... wah, jam segini masih keluar. Nyari angin apa nyari masalah?' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Nyari udara segar, Pak.' },
    { speaker: 'satpam', name: 'SATPAM', text: 'Udara segar jam segini isinya antara nyamuk sama begal, Mas.' },
    { speaker: 'satpam', name: 'SATPAM', text: 'Saya aja kalau bukan karena shift, udah di rumah. Ini kopi udah sachet ketiga, mata masih minta cuti.' },
    { speaker: 'mc', name: 'Player', text: 'Ada yang mencurigakan di sekitar kompleks?' },
    { speaker: 'satpam', name: 'SATPAM', text: 'Aman, Mas. Tadi ada yang mondar-mandir mencurigakan... ternyata kucing bawa sendal.' },
    { speaker: 'satpam', name: 'SATPAM', text: 'Cuma di jalan besar depan sana rada rawan, lagi rame kabar orang hilang sama begal. Pulang nanti jangan berhenti sembarangan ya.' },
    { speaker: 'mc', name: 'Player', text: 'Siap, Pak. Bapak juga jangan ketiduran.' },
    { speaker: 'satpam', name: 'SATPAM', text: 'Enak aja... ini mata saya cuma merem dikit, telinga masih patroli. Hati-hati, Mas.' },
  ];
  const MONTIR_DIALOGUE_LINES = [
    { speaker: 'montir', name: 'MONTIR', text: 'Malem, Mas. Maaf agak berisik... bautnya bandel.' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Masih lembur, Pak? Udah larut.' },
    { speaker: 'montir', name: 'MONTIR', text: 'Nanggung, Mas. Besok pagi motornya mau dipakai kerja.' },
    { speaker: 'montir', name: 'MONTIR', text: 'Katanya hidup di Jogja murah, ya... padahal harga kebutuhan sekarang nggak beda jauh sama kota besar. Upahnya aja yang masih ketinggalan.' },
    { speaker: 'montir', name: 'MONTIR', text: 'Susah juga ya... kekurangan sering dibilang sederhana, padahal kami cuma bertahan. Tapi ya sudah, dijalanin aja.' },
    { speaker: 'mc', name: 'Player', text: 'Capek ya, Pak?' },
    { speaker: 'montir', name: 'MONTIR', text: 'Lumayan, Mas. Tapi di rumah ada istri sama anak yang nunggu. Biar saya aja yang lembur... yang penting mereka tenang dan tetap bisa sekolah.' },
    { speaker: 'mc', name: 'Player', text: 'Sehat-sehat ya, Pak.' },
    { speaker: 'montir', name: 'MONTIR', text: 'Makasih, Mas. Hati-hati di jalan, malam makin nggak tenang.' },
  ];
  const USTAD_DIALOGUE_LINES = [
    { speaker: 'ustad', name: 'PAK USTAD', text: 'Astaghfirullah... malam begini masih berkeliaran, Nak. Pulang sana, nggak baik.' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Assalamualaikum, Pak. Bapak sendiri lagi keliling?' },
    { speaker: 'ustad', name: 'PAK USTAD', text: 'Waalaikumsalam. Iya, keliling baca doa tolak bala biar perumahan ini terlindungi.' },
    { speaker: 'ustad', name: 'PAK USTAD', text: 'Akhir-akhir ini banyak malapetaka, Orang hilang, kejadian aneh di jalan besar... itu semua gara-gara jin fasik' },
    { speaker: 'mc', name: 'Player', text: 'Bukannya karena begal atau sama penanganan dari aparat yang kurang, Pak?' },
    { speaker: 'ustad', name: 'PAK USTAD', text: 'Ah, anak muda zaman sekarang... semuanya mau dinalar pakai akal sempit. Begal itu cuma bungkusnya. Aslinya ya gangguan makhluk halus.' },
    { speaker: 'ustad', name: 'PAK USTAD', text: 'Makanya tadi di tiap sudut gang sudah saya tabur garam sama bacakan ayat kursi. Kalau dengar suara langkah sendiri malam-malam, jangan nengok... itu qorin orang hilang lagi nyari tumpangan.' },
    { speaker: 'mc', name: 'Player', text: '...Iya, Pak.' },
    { speaker: 'ustad', name: 'PAK USTAD', text: 'Sudah, buruan masuk rumah. Kunci pintu, pasang doa, jangan kebanyakan mikir aneh-aneh. Zaman ini yang paling bahaya justru yang nggak percaya hal gaib.' },
  ];

  const KOS_GIRL_DIALOGUE_LINES = [
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Sudah aman. Bisa berdiri?' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'T-tadi itu... apa, Mas?' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'Aku nggak gila, kan? Aku nabrak sesuatu... terus tiba-tiba... makhluk itu...' },
    { speaker: 'mc', name: 'Player', text: 'Kamu nggak gila. Kamu cuma kebetulan nabrak dia.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'Makanya selama ini... berita orang hilang itu...' },
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Jangan cerita ke siapa-siapa.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'Kenapa? Orang-orang harus tahu—' },
    { speaker: 'mc', name: 'Player', text: 'Nggak ada yang bakal percaya. Mereka cuma lihat lorong kosong.' },
    { speaker: 'mc', name: 'Player', text: 'Paling parah... kamu yang malah dibilang aneh. Atau didatangi orang yang nggak seharusnya.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'T-terus... Mas sendiri siapa? Barusan Mas menghilang... terus muncul pakai pisau merah itu...' },
    { speaker: 'mc', name: 'Player', text: 'Anggap saja kebetulan lewat.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: '....' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'Makasih banyak, Mas. Kalau tadi nggak ada Mas...' },
    { speaker: 'mc', name: 'Player', text: 'Sekarang langsung pulang. Malam begini nggak aman.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'I-iya, Mas... kosku sudah di sini, tinggal masuk pintu depan itu.' },
    { speaker: 'mc', name: 'Player', text: 'Bagus. Kunci rapat-rapat. Kalau nanti ada suara aneh di luar, jangan dibuka.' },
    { speaker: 'mc', name: 'Player', text: 'Kalau besok ada yang tanya soal malam ini... bilang saja kamu hampir kena begal.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: 'Begal...? Tapi—' },
    { speaker: 'mc', name: 'Player', text: 'Itu satu-satunya cerita yang bakal mereka percaya.' },
    { speaker: 'kosgirl', name: 'PEREMPUAN', text: '...Iya, Mas. Sekali lagi makasih.' },
    { speaker: 'mc', name: 'Player', text: '....' },
  ];

  const POSTER_HILANG_LINES = [
    { speaker: 'mc', name: 'Player', text: '....' },
    { speaker: 'mc', name: 'Player', text: 'Makin banyak saja yang hilang belakangan ini.' },
    { speaker: 'mc', name: 'Player', text: 'Dan tak ada satu pun yang tahu sebab aslinya.' },
  ];

  const portraitCache = {};

  let rootEl = null;
  let portraitCanvas = null;
  let nameEl = null;
  let textEl = null;
  let nextEl = null;

  let active = false;
  let lines = [];
  let lineIndex = 0;
  let fullText = '';
  let shownChars = 0;
  let typingTimer = null;
  let onCompleteCb = null;
  let isKnightPortrait = false;
  let isMaskPortrait = false;

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function getPortraitSpec(speaker) {
    if (speaker === 'radio') {
      return {
        key: 'radio',
        src: null,
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (speaker === 'bakso') {
      return {
        key: 'bakso',
        src: 'assets/ui/portrait-bakso.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (speaker === 'satpam') {
      return {
        key: 'satpam',
        src: 'assets/ui/portrait-satpam.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (speaker === 'montir') {
      return {
        key: 'montir',
        src: 'assets/ui/portrait-montir.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (speaker === 'ustad') {
      return {
        key: 'ustad',
        src: 'assets/ui/portrait-ustad.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (speaker === 'kosgirl') {
      return {
        key: 'kosgirl',
        src: 'assets/ui/portrait-kosgirl.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (speaker === 'pm') {
      return {
        key: 'pm',
        src: 'assets/ui/portrait-rider.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: false,
      };
    }
    if (isKnightPortrait) {
      return {
        key: 'mc_knight',
        src: 'assets/ui/portrait-mc-knight.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: true,
      };
    }
    if (isMaskPortrait) {
      return {
        key: 'mc_mask',
        src: 'assets/ui/portrait-mc-mask.png',
        sx: 0,
        sy: 0,
        sw: 408,
        sh: 396,
        flipX: true,
      };
    }
    return {
      key: 'mc_human',
      src: 'assets/ui/portrait-mc-human.png',
      sx: 0,
      sy: 0,
      sw: 408,
      sh: 396,
      flipX: true,
    };
  }

  function drawPortraitToCanvas(img, spec) {
    if (!portraitCanvas) return;
    const ctx = portraitCanvas.getContext('2d');
    if (!ctx) return;
    const cw = portraitCanvas.width;
    const ch = portraitCanvas.height;
    ctx.clearRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const scale = Math.min(cw / spec.sw, ch / spec.sh);
    const dw = Math.round(spec.sw * scale);
    const dh = Math.round(spec.sh * scale);
    const dx = Math.round((cw - dw) * 0.5);
    const dy = ch - dh;
    ctx.save();
    if (spec.flipX) {
      ctx.translate(dx + dw, dy);
      ctx.scale(-1, 1);
      ctx.drawImage(img, spec.sx, spec.sy, spec.sw, spec.sh, 0, 0, dw, dh);
    } else {
      ctx.drawImage(img, spec.sx, spec.sy, spec.sw, spec.sh, dx, dy, dw, dh);
    }
    ctx.restore();
  }

  function renderPortrait(speaker) {
    if (!portraitCanvas) return;
    const spec = getPortraitSpec(speaker);
    if (!spec.src) {
      const ctx = portraitCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);
      return;
    }
    const cached = portraitCache[spec.key];
    if (cached) {
      drawPortraitToCanvas(cached, spec);
      return;
    }
    const expectedKey = spec.key;
    loadImage(spec.src)
      .then((img) => {
        portraitCache[expectedKey] = img;
        if (!active) return;
        const cur = lines[lineIndex];
        if (cur && getPortraitSpec(cur.speaker).key === expectedKey) {
          drawPortraitToCanvas(img, spec);
        }
      })
      .catch(() => {});
  }

  function bindDom() {
    if (rootEl) return Boolean(rootEl);
    rootEl = document.getElementById('npc-dialogue');
    if (!rootEl) return false;
    portraitCanvas = document.getElementById('npc-dialogue-portrait');
    nameEl = document.getElementById('npc-dialogue-name');
    textEl = document.getElementById('npc-dialogue-text');
    nextEl = document.getElementById('npc-dialogue-next');
    rootEl.addEventListener('pointerdown', (event) => {
      if (!active) return;
      event.preventDefault();
      event.stopPropagation();
      advance();
    });
    return true;
  }

  function stopTyping() {
    if (typingTimer !== null) {
      window.clearTimeout(typingTimer);
      typingTimer = null;
    }
  }

  function setTypingComplete() {
    stopTyping();
    shownChars = fullText.length;
    if (textEl) textEl.textContent = fullText;
    if (nextEl) nextEl.classList.add('is-ready');
  }

  function tickTypewriter() {
    if (!active) return;
    shownChars += 1;
    if (textEl) textEl.textContent = fullText.slice(0, shownChars);
    if (shownChars >= fullText.length) {
      setTypingComplete();
      return;
    }
    const ch = fullText[shownChars - 1];
    const delay = ch === '.' || ch === '?' || ch === '!' ? CHAR_DELAY_MS * 3 : CHAR_DELAY_MS;
    typingTimer = window.setTimeout(tickTypewriter, delay);
  }

  function showCurrentLine() {
    const line = lines[lineIndex];
    if (!line || !rootEl) return;
    rootEl.dataset.speaker = line.speaker || 'pm';
    if (nameEl) nameEl.textContent = line.name || '';
    fullText = String(line.text || '');
    shownChars = 0;
    if (textEl) textEl.textContent = '';
    if (nextEl) nextEl.classList.remove('is-ready');
    renderPortrait(line.speaker || 'pm');
    stopTyping();
    if (fullText.length === 0) {
      setTypingComplete();
    } else {
      typingTimer = window.setTimeout(tickTypewriter, CHAR_DELAY_MS);
    }
  }

  function close() {
    stopTyping();
    if (PG.audio && PG.audio.stopRadioSfx) PG.audio.stopRadioSfx();
    active = false;
    lines = [];
    lineIndex = 0;
    fullText = '';
    shownChars = 0;
    if (PG.state) {
      PG.state.keyJump = false;
      PG.state.jumpLockUntil = Date.now() + 1000;
      PG.state.dialogueInputLockUntil = Date.now() + 1000;
    }
    if (PG.input && PG.input.clearAllInputs) {
      PG.input.clearAllInputs();
    }
    const cb = onCompleteCb;
    onCompleteCb = null;
    if (rootEl) rootEl.hidden = true;
    if (typeof cb === 'function') cb();
  }

  function open(dialogueLines, options = {}) {
    if (!bindDom()) return false;
    if (!Array.isArray(dialogueLines) || dialogueLines.length === 0) return false;
    stopTyping();
    active = true;
    lines = dialogueLines;
    lineIndex = 0;
    isKnightPortrait = Boolean(options.isKnight);
    isMaskPortrait = Boolean(
      options.isMask !== undefined
        ? options.isMask
        : PG.state && PG.state.wearingMask,
    );
    onCompleteCb = typeof options.onComplete === 'function' ? options.onComplete : null;
    rootEl.hidden = false;
    showCurrentLine();
    return true;
  }

  function advance() {
    if (!active) return;
    if (shownChars < fullText.length) {
      setTypingComplete();
      return;
    }
    lineIndex += 1;
    if (lineIndex >= lines.length) {
      close();
      return;
    }
    showCurrentLine();
  }

  function reset() {
    stopTyping();
    if (PG.audio && PG.audio.stopRadioSfx) PG.audio.stopRadioSfx();
    active = false;
    lines = [];
    lineIndex = 0;
    fullText = '';
    shownChars = 0;
    if (PG.state) {
      PG.state.jumpLockUntil = 0;
      PG.state.dialogueInputLockUntil = 0;
    }
    onCompleteCb = null;
    if (rootEl) rootEl.hidden = true;
  }

  PG.dialogue = {
    BEDROOM_INTRO_LINES,
    BEDROOM_RADIO_LINES,
    BEDROOM_RADIO_NEWS_VARIANTS,
    RIDER_DIALOGUE_LINES,
    BAKSO_DIALOGUE_LINES,
    SATPAM_DIALOGUE_LINES,
    MONTIR_DIALOGUE_LINES,
    USTAD_DIALOGUE_LINES,
    KOS_GIRL_DIALOGUE_LINES,
    POSTER_HILANG_LINES,
    open,
    advance,
    close,
    reset,
    isActive: () => active,
  };
})();
