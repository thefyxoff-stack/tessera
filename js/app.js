/* === TESSERA // CONTRÔLEUR : MENU CONTINU, PIP, DÉMO MÉLANGE & 4 ARCHITECTURE SALLES === */
(function(){
  const F = window.TESSERA_FLAGS;
  const A = window.TESSERA_AUDIO;
  const P = window.TESSERA_PUZZLE;
  const ART = window.TESSERA_ART;
  const app = document.getElementById('app');
  const sheetRoot = document.getElementById('sheet-root');
  const fxRoot = document.getElementById('fx-root') || document.body;

  const MONTHS_FR = ['JAN', 'FÉV', 'MAR', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEP', 'OCT', 'NOV', 'DÉC'];

  const REGIONS = [
    { id: 'all',       label: 'Toutes',    match: () => true },
    { id: 'Europe',    label: 'Europe',    match: f => f.region === 'Europe' || f.region === 'Institution' },
    { id: 'Afrique',   label: 'Afrique',   match: f => f.region === 'Afrique' },
    { id: 'Amériques', label: 'Amériques', match: f => f.region === 'Amériques' },
    { id: 'Asie+',     label: 'Asie+',     match: f => f.region === 'Asie' || f.region === 'Moyen-Orient' || f.region === 'Eurasie' || f.region === 'Océanie' }
  ];

  const MODES = [
    {
      id: 'daily', idx: '01', title: 'Série du jour',
      moodLabel: 'Édition presse, grande une',
      desc: 'Les mêmes 5 drapeaux pour tout le monde. Reviens demain, Pip garde ta série au chaud.',
      color: '#1E4ED8', tape: '#C9F25A',
      rounds: 5, previewCode: 'FR', previewMissing: [0, 4],
      pipStart: 'La une du jour. 5 drapeaux, pas de rattrapage.'
    },
    {
      id: 'classic', idx: '02', title: 'Classique',
      moodLabel: 'Atelier sage, tapis gradué',
      desc: '5 drapeaux au calme, zéro perte de temps. Enchaîne les pièces, le combo te rend des points.',
      color: '#E05A3A', tape: '#C9F25A',
      rounds: 5, previewCode: 'BR', previewMissing: [1, 3, 5],
      pipStart: 'Mode zen. Coupe propre, respire, pose tes coins.'
    },
    {
      id: 'sprint', idx: '03', title: 'Sprint 90s',
      moodLabel: 'Piste rétro, cockpit chrono',
      desc: '90 secondes, +6 s par drapeau trouvé, +9 s au flair. Le chrono recule si tu es bon.',
      color: '#FF4D29', tape: '#141414',
      rounds: 99, previewCode: 'JP', previewMissing: [2, 3],
      pipStart: 'Départ lancé ! 90 secondes avant le gong.'
    },
    {
      id: 'expert', idx: '04', title: 'Expert',
      moodLabel: 'Cabinet de nuit, boussole sortie',
      desc: 'Tout tourne à 90°, bac plein d’intrus, mais ton combo rend le double. Souffre avec style.',
      color: '#B392FF', tape: '#F3C969',
      rounds: 5, previewCode: 'SC', previewMissing: [0, 2, 5],
      pipStart: 'Bienvenue en nocturne. Tourne avec [R] ou clic droit.'
    }
  ];

  const HERO_SPECIMENS = [
    { code: 'JP', label: 'Japon', rot: '-6deg', miss: [1, 4], quip: 'Japon ! Facile, même mon cousin l’a eu.' },
    { code: 'MA', label: 'Maroc', rot: '2deg',  miss: [0, 5], quip: 'Maroc ! Cette étoile verte est sacrément droite.' },
    { code: 'NO', label: 'Norvège', rot: '6deg', miss: [2, 3], quip: 'Norvège ! Non, ce n’est pas l’Islande.' }
  ];

  const PIP_CHIRPS = [
    'Rou-rou. Choisis une salle, j’ai faim.',
    'Le bonnet cobalt porte bonheur. Testé sur moi.',
    'Indice gratuit : les coins vont dans les coins.',
    'Pologne ou Indonésie ? Ton pire cauchemar.',
    'C’est moi qui ai découpé au cutter. Un peu vite.',
    'Oui, je suis un pigeon qui fait de la géographie.',
    'Promis, je découpe vraiment avec mon bec.',
    'Clique pas trop fort, je viens de me coiffer.'
  ];
  const PIP_BOOP_ANGRY = [
    'Eh ! C’est un bec, pas un bouton d’ascenseur.',
    'D’accord, t’as gagné le respect du pigeon.',
    'Je vais noter ton nom dans mon carnet.',
    'Tu sais que y’a aussi un jeu autour de moi ?'
  ];
  const PIP_GOOD = ['Bien posé.', 'Net.', 'Exactement là.', 'Joli coup de bec.', 'Ça claque comme un IKEA réussi.', 'Propre !', 'Le cutter est fier de toi.', 'On dirait presque un pro.', 'Clip. Musique pour mes oreilles de pigeon.', 'Encore une comme ça et je te laisse mon bonnet.'];
  const PIP_BAD  = ['Pas ici, chef.', 'Raté, essaie à côté.', 'Regarde les encoches, pas juste le bleu.', 'L’autre coin ? Non, l’autre.', 'Mmm… presque. (Non.)', 'Cette pièce vient de porter plainte.', 'Le drapeau a dit non. Poliment, mais non.', 'Je fais semblant de ne pas avoir vu.'];
  const DEMO_SHUFFLE_QUIPS = [
    'Oups, j’ai renversé le bol. À toi !',
    'Encore un coup de ventilateur…',
    'Promis, celui-là est solvable.',
    'Mélangé à la main (et un peu au pied).'
  ];

  const CONFUSION_JOKES = {
    'MC|ID': 'Classique. Regarde quelle bande est en haut.',
    'ID|MC': 'Classique. Regarde quelle bande est en haut.',
    'PL|MC': 'Presque. L’ordre des bandes compte.',
    'MC|PL': 'À l’envers. Vérifie le haut et le bas.',
    'PL|ID': 'Le rouge en haut ou en bas, tout se joue là.',
    'ID|PL': 'Le rouge en haut ou en bas, tout se joue là.',
    'RO|TD': 'Sosies. Cherche un détail au centre.',
    'TD|RO': 'Sosies. Cherche un détail au centre.',
    'RO|MD': 'Mêmes bandes. Regarde le centre.',
    'MD|RO': 'Mêmes bandes. Regarde le centre.',
    'CU|PR': 'Même motif, couleurs à comparer.',
    'PR|CU': 'Même motif, couleurs à comparer.',
    'BG|RU': 'La bande du milieu trahit.',
    'RU|BG': 'La bande du milieu trahit.',
    'GA|SL': 'La bande centrale change tout.',
    'SL|GA': 'La bande centrale change tout.',
    'CO|EC': 'Regarde s’il y a un blason.',
    'EC|CO': 'Regarde s’il y a un blason.',
    'QA|BH': 'Compte les dents.',
    'BH|QA': 'Compte les dents.',
    'AU|NZ': 'Les étoiles ne racontent pas la même histoire.',
    'NZ|AU': 'Les étoiles ne racontent pas la même histoire.',
    'IE|CI': 'Regarde le côté du mât.',
    'CI|IE': 'Regarde le côté du mât.',
    'ML|GN': 'Le miroir infernal. Vérifie gauche et droite.',
    'GN|ML': 'Le miroir infernal. Vérifie gauche et droite.',
    'NL|LU': 'Une nuance de bleu se cache là.',
    'LU|NL': 'Une nuance de bleu se cache là.',
    'HT|LI': 'Cherche le petit détail central.',
    'LI|HT': 'Cherche le petit détail central.'
  };

  const LEVEL_NAMES = [
    { name: 'Échauffement', goal: 'Pose les coins, trouve le rythme.' },
    { name: 'Le bac grossit', goal: 'Plus de pièces, plus de menteuses.' },
    { name: 'Sosies en embuscade', goal: 'Regarde les détails, pas seulement les couleurs.' },
    { name: 'Pièces menteuses', goal: 'Trie les intrus sans perdre ton combo.' },
    { name: 'Boss final', goal: 'Dernier drapeau. Fais-le propre.' }
  ];
  function levelInfo(modeId, idx){
    if(modeId === 'sprint'){
      const lvl = Math.floor(idx / 2) + 1;
      return { name: `Niveau ${lvl}`, goal: lvl === 1 ? 'Trouve vite, gagne du temps.' : 'Le bac grossit, garde ton combo.' };
    }
    return LEVEL_NAMES[Math.min(idx, LEVEL_NAMES.length - 1)];
  }
  const FEVER_STEPS = [
    { combo: 3, points: 5, label: 'PIP BONUS' },
    { combo: 5, points: 5, label: 'EN FEU' },
    { combo: 8, points: 10, label: 'MASSICOT D’OR' },
    { combo: 12, points: 10, label: 'LÉGENDE DU BAC' }
  ];

  const START_POINTS = 500;
  const PENALTY = {
    wrongDrop: 4,     // mauvaise case (vraie pièce)
    decoyDrop: 8,     // fausse pièce / contrefaçon posée
    hintPiece: 15,    // placer une vraie pièce
    geoHint: 20,      // indice géo + 1re lettre
    colorReveal: 30,  // révéler les couleurs dans le bac
    wrongGuess: 20,   // mauvais pays (essais 1 et 2)
    roundFail: 40,    // pénalité finale au 3e raté (-80 total sur la manche)
    giveUp: 80,       // passer le drapeau (-80 d'un coup)
    roundTimeCap: 50, // plafond perte temps par drapeau
    roundGraceSec: 15,// secondes gratuites par drapeau
    roundSecStep: 3,  // -1 pt toutes les 3s après la grâce
    sprintGraceSec: 5 // secondes gratuites au départ du Sprint 90s
  };

  function getResultRank(modeId, wonCount, totalCount, maxScore, totalScore){
    if(wonCount === 0) return 'Touriste dans le brouillard';
    const pct = totalScore / Math.max(1, maxScore);
    if(modeId === 'sprint'){
      if(wonCount >= 8 && pct >= 0.72) return 'Pigeon supersonique';
      if(wonCount >= 5 && pct >= 0.55) return 'Courrier express';
      return 'Facteur essoufflé';
    }
    if(wonCount === totalCount && modeId === 'expert' && pct >= 0.80) return 'Légende de la boussole';
    if(pct >= 0.94) return 'Génie des encoches';
    if(pct >= 0.82) return 'As du massicot';
    if(pct >= 0.65) return 'Pigeon assermenté';
    if(pct >= 0.40) return 'Cartographe du dimanche';
    return 'Facteur en stage';
  }

  let chirpIdx = 0;
  function pick(arr){ return arr[(Math.random() * arr.length) | 0]; }
  function todayUTC(){ return new Date().toISOString().slice(0, 10); }
  function shortDateFr(iso){
    const parts = iso.split('-');
    return `${parseInt(parts[2], 10)} ${MONTHS_FR[(parseInt(parts[1], 10) || 1) - 1] || ''}`;
  }
  function hashStr(str){
    let h = 2166136261 >>> 0;
    for(let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(seed){
    let a = seed >>> 0;
    return function(){
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* Graine propre à l'appareil : créée une fois par navigateur, gardée en
     localStorage. Les modes libres tirent avec elle (+ mode + n° de partie),
     donc deux appareils n'ont pas les mêmes drapeaux. La Série du jour et le
     kiosque n'utilisent jamais cette graine : identiques pour tout le monde. */
  const DEVICE_KEY = 'tessera_device_v1';
  function deviceState(){
    let st = null;
    try { st = JSON.parse(localStorage.getItem(DEVICE_KEY) || 'null'); } catch(e){}
    if(!st || typeof st.seed !== 'string' || !st.seed){
      let seed = '';
      try {
        const buf = new Uint32Array(4);
        (window.crypto || {}).getRandomValues ? window.crypto.getRandomValues(buf) : buf.forEach((_, i) => { buf[i] = (Math.random() * 4294967295) >>> 0; });
        seed = [...buf].map(n => n.toString(36)).join('-');
      } catch(e){ seed = Date.now().toString(36) + '-' + ((Math.random() * 4294967295) >>> 0).toString(36); }
      st = { seed, games: 0, last: {} };
    }
    if(typeof st.games !== 'number' || !(st.games >= 0)) st.games = 0;
    if(!st.last || typeof st.last !== 'object' || Array.isArray(st.last)) st.last = {};
    return st;
  }
  function saveDeviceState(st){ try { localStorage.setItem(DEVICE_KEY, JSON.stringify(st)); } catch(e){} }
  function shuffledWith(arr, rng){
    const a = [...arr];
    for(let i = a.length - 1; i > 0; i--){
      const j = (rng() * (i + 1)) | 0;
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function fmtSec(sec){
    const s = Math.max(0, sec | 0);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }
  function scoreColor(score){
    if(score >= 95) return '#C9F25A';
    if(score >= 70) return '#5B84FF';
    if(score > 0)   return '#FF9E66';
    return '#FF5A36';
  }
  function namePattern(name){
    let revealed = false;
    return name.split('').map(ch => {
      if(/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(ch)){ if(!revealed){ revealed = true; return ch.toUpperCase(); } return '·'; }
      return ch === ' ' ? '  ' : ch;
    }).join('');
  }

  const VALID_CODES = new Set(F.ALL.map(f => f.code));
  const BADGE_KEYS = ['first', 'flair', 'combo', 'perfect', 'explorer', 'expert'];
  const safeInt = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0; };
  const isPlainObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function countBadges(){ return BADGE_KEYS.filter(k => !!STORE.badges[k]).length; }

  let STORE = {
    daily: {}, discovered: [], badges: {},
    stats: { played: 0, won: 0, streak: 0, bestStreak: 0, bestScore: 0, sprintBest: 0, bestCombo: 0, pipBoops: 0 }
  };
  try {
    const saved = JSON.parse(localStorage.getItem('tessera_store') || '{}');
    if(isPlainObj(saved)){
      if(isPlainObj(saved.daily)){
        for(const [k, v] of Object.entries(saved.daily)){
          if(/^\d{4}-\d{2}-\d{2}$/.test(k) && isPlainObj(v) && Array.isArray(v.results)){
            STORE.daily[k] = {
              total: safeInt(v.total),
              results: v.results.slice(0, 10).filter(isPlainObj).map(x => {
                const fl = F.ALL.find(f => f.code === x.code);
                return { code: fl ? fl.code : '', name: fl ? fl.name : String(x.name || '').slice(0, 40), score: Math.min(100, safeInt(x.score)), early: !!x.early };
              }).filter(x => x.code)
            };
          }
        }
      }
      if(Array.isArray(saved.discovered)){
        STORE.discovered = [...new Set(saved.discovered.filter(c => typeof c === 'string' && VALID_CODES.has(c)))];
      }
      if(isPlainObj(saved.badges)){
        for(const k of BADGE_KEYS) if(saved.badges[k] === true) STORE.badges[k] = true;
      }
      if(isPlainObj(saved.stats)){
        for(const k of Object.keys(STORE.stats)) STORE.stats[k] = safeInt(saved.stats[k]);
      }
    }
  } catch(e){}

  function saveStore(){ try { localStorage.setItem('tessera_store', JSON.stringify(STORE)); } catch(e){} }
  function unlockBadge(key){ if(BADGE_KEYS.includes(key)){ STORE.badges[key] = true; saveStore(); } }

  A.setPulseHandler(() => {
    const mb = document.getElementById('btn-mute');
    if(!mb) return;
    mb.classList.remove('ts-sound-ping'); void mb.offsetWidth; mb.classList.add('ts-sound-ping');
  });

  let view = 'home', activeRegion = 'all', session = null, clockId = null, judgeTimer = null, resTimer = null, resizeTimer = null, wiping = false;
  const mqMobile = window.matchMedia ? window.matchMedia('(max-width: 768px)') : { matches: false };
  const mqCoarse = window.matchMedia ? window.matchMedia('(pointer: coarse)') : { matches: false };
  const mqReduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const isMobile = () => mqMobile.matches;
  const isCoarse = () => mqCoarse.matches || ('ontouchstart' in window);
  function buzz(pattern){ if(isCoarse() && !mqReduced.matches && navigator.vibrate){ try { navigator.vibrate(pattern); } catch(e){} } }

  /* Hauteur utile figée : la barre Safari ne fait plus sauter le plateau.
     Recalcul seulement rotation, clavier, ou vrai changement de taille. */
  let frozenVh = 0, frozenVw = 0, kbOpen = false, lastTapPiece = { id: null, at: 0 };
  function viewportH(){ return Math.round((window.visualViewport && window.visualViewport.height) || window.innerHeight); }
  function viewportW(){ return Math.round((window.visualViewport && window.visualViewport.width) || window.innerWidth); }
  function freezeViewport(force){
    const h = viewportH(), w = viewportW();
    if(!force && frozenVh && Math.abs(w - frozenVw) < 2 && Math.abs(h - frozenVh) < 120 && !kbOpen) return;
    frozenVh = h; frozenVw = w;
    document.documentElement.style.setProperty('--ts-vh', h + 'px');
    if(view === 'play') requestAnimationFrame(fitMobileBoard);
  }
  freezeViewport(true);
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize', () => {
      const h = viewportH();
      if(kbOpen || Math.abs(viewportW() - frozenVw) >= 2 || Math.abs(h - frozenVh) >= 120) freezeViewport(true);
    });
  }
  window.addEventListener('orientationchange', () => setTimeout(() => freezeViewport(true), 80));
  document.addEventListener('focusin', e => {
    if(e.target && e.target.id === 'guess-input' && isMobile()){
      kbOpen = true; document.body.classList.add('ts-kb');
      setTimeout(() => { freezeViewport(true); fitMobileBoard(); }, 60);
      setTimeout(() => { freezeViewport(true); fitMobileBoard(); }, 320);
    }
  });
  document.addEventListener('focusout', e => {
    if(e.target && e.target.id === 'guess-input'){
      setTimeout(() => { kbOpen = false; document.body.classList.remove('ts-kb'); freezeViewport(true); fitMobileBoard(); }, 60);
    }
  });

  /* Reprise de partie mobile : état sauvegardé à chaque pose / action. */
  const RESUME_KEY = 'tessera_resume_v1';
  function saveResume(){
    try {
      if(!session || !session.round || view !== 'play'){ return; }
      const r = session.round;
      const data = {
        at: Date.now(), modeId: session.mode.id, dateKey: session.dateKey, region: activeRegion, drawKey: session.drawKey || null,
        flagCodes: session.flags.map(f => f.code), index: session.index,
        totalScore: session.totalScore, elapsedSec: session.elapsedSec, sprintLeft: session.sprintLeft,
        combo: session.combo, bestCombo: session.bestCombo,
        results: session.results.map(x => ({ code: x.flag.code, score: x.score, loss: x.loss, timeLoss: x.timeLoss, won: x.won, early: x.early, hints: x.hints, geoHint: x.geoHint, colorUsed: x.colorUsed, sec: x.sec })),
        round: {
          seed: r.seed, placed: r.puzzle.pieces.filter(x => x.placed).map(x => x.id),
          eliminated: r.puzzle.trayOrder.filter(x => x.eliminated).map(x => String(x.id)),
          rots: Object.fromEntries(r.puzzle.trayOrder.map(x => [String(x.id), x.rot])),
          tray: r.puzzle.trayOrder.map(x => String(x.id)),
          solved: r.solved, revealed: r.revealed, earlyGuess: r.earlyGuess, roundLoss: r.roundLoss,
          timeLoss: r.timeLoss, triesUsed: r.triesUsed, hintCount: r.hintCount, geoHintUsed: r.geoHintUsed,
          trayColorUsed: r.trayColorUsed, wrongDrops: r.wrongDrops, decoysCaught: r.decoysCaught,
          selectedId: r.selectedId, statusMsg: r.statusMsg, verdict: r.verdict, seal: r.seal, won: r.won,
          quip: r.quip, mood: r.mood, ageSec: Math.floor((Date.now() - r.startedAt) / 1000)
        }
      };
      localStorage.setItem(RESUME_KEY, JSON.stringify(data));
    } catch(e){}
  }
  function clearResume(){ try { localStorage.removeItem(RESUME_KEY); } catch(e){} }
  function readResume(){
    try {
      const d = JSON.parse(localStorage.getItem(RESUME_KEY) || 'null');
      if(!d || !d.modeId || Date.now() - d.at > 12 * 3600 * 1000) return null;
      return d;
    } catch(e){ return null; }
  }
  function fitMobileBoard(){
    if(!isMobile() || view !== 'play') return;
    const zone = document.querySelector('.ts-board-zone');
    const frame = $('board-frame');
    if(!zone || !frame) return;
    const zw = zone.clientWidth, zh = zone.clientHeight;
    if(zw < 80 || zh < 60) return;
    const chrome = frame.querySelector('.ts-masthead, .ts-checkers');
    /* Le titre du cadre ne doit jamais manger le plateau : même s'il se
       replie sur un cadre encore étroit, on ne réserve qu'une ligne. */
    const chromeH = chrome ? Math.min(chrome.offsetHeight, 18) + 6 : 0;
    const pad = 10;
    const byW = zw - 4;
    const byH = Math.max(120, (zh - chromeH - pad) * 1.5);
    const w = Math.floor(Math.min(byW, byH));
    document.documentElement.style.setProperty('--ts-board-w', w + 'px');
  }

  let demoOrder = [2, 0, 3, 1];
  let demoSelected = null;

  function shuffleDemoOrder(){
    const cur = demoOrder.join(',');
    for(let tries = 0; tries < 25; tries++){
      const arr = [0, 1, 2, 3];
      for(let i = 3; i > 0; i--){
        const j = (Math.random() * (i + 1)) | 0;
        const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      const key = arr.join(',');
      if(key !== cur && key !== '0,1,2,3'){
        demoOrder = arr;
        return;
      }
    }
    demoOrder = [demoOrder[1], demoOrder[2], demoOrder[3], demoOrder[0]];
  }

  function $(id){ return document.getElementById(id); }
  function safeDecoyLabel(piece){
    if(!piece) return 'un intrus';
    if(piece.isForged){
      if(piece.decoyStamp === 'DÉCALÉ') return 'une variante décalée';
      if(piece.decoyStamp === 'MIROIR') return 'une variante en miroir';
      if(piece.decoyStamp === 'INVERSÉ') return 'une variante aux couleurs inversées';
      return 'une variante sabotée';
    }
    return 'une pièce d’un autre drapeau';
  }
  function scrubPreRevealText(text, flag){
    const t = String(text || '');
    if(flag && flag.name && t.toLocaleLowerCase('fr').includes(flag.name.toLocaleLowerCase('fr'))) return '';
    return t;
  }
  function esc(str){ return String(str).replace(/[&<>"']/g, s => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[s])); }
  function logoHtml(){ return `${ART.logoMark()}<span class="ts-logo-text">TESSERA</span>`; }
  function marqueeHtml(items){
    const row = items.map(t => `<span>${t}</span><span class="ts-marquee-dot"></span>`).join('');
    return `<div class="ts-marquee" aria-hidden="true"><div class="ts-marquee-track">${row}${row}${row}${row}</div></div>`;
  }

  function transitionTo(fn, accent, back){
    if(wiping || mqReduced.matches){ fn(); if(window.scrollTo) window.scrollTo(0, 0); return; }
    wiping = true; A.playSwoosh();
    const w = document.createElement('div'); w.className = 'ts-wipe' + (back ? ' ts-wipe-back' : '');
    w.innerHTML = `<i style="background:${accent || '#1E4ED8'};--d:0"></i><i style="background:#C9F25A;--d:0.6"></i><i style="background:#14171D;--d:1.2"></i>`;
    fxRoot.appendChild(w);
    setTimeout(() => { fn(); if(window.scrollTo) window.scrollTo(0, 0); }, 210);
    setTimeout(() => { w.remove(); wiping = false; }, 540);
  }

  function spawnRing(x, y, color){
    const r = document.createElement('div'); r.className = 'ts-ring';
    r.style.left = Math.round(x) + 'px'; r.style.top = Math.round(y) + 'px';
    if(color) r.style.borderColor = color;
    fxRoot.appendChild(r); setTimeout(() => r.remove(), 520);
  }

  function spawnBurstAt(x, y, tint, count){
    const wrap = document.createElement('div'); wrap.className = 'ts-burst at-pt';
    wrap.style.setProperty('--bx', Math.round(x) + 'px'); wrap.style.setProperty('--by', Math.round(y) + 'px');
    const colors = ['#C9F25A', '#1E4ED8', '#FF5A36', '#FAF6EE', tint || '#C9F25A'];
    const n = count || 14;
    for(let i = 0; i < n; i++){
      const shard = document.createElement('i');
      const ang = Math.random() * Math.PI * 2;
      const dist = 42 + Math.random() * (n > 18 ? 140 : 72);
      shard.style.setProperty('--dx', Math.round(Math.cos(ang) * dist) + 'px');
      shard.style.setProperty('--dy', Math.round(Math.sin(ang) * dist - 26) + 'px');
      shard.style.setProperty('--rot', Math.round((Math.random() - 0.5) * 320) + 'deg');
      shard.style.background = colors[i % colors.length];
      wrap.appendChild(shard);
    }
    fxRoot.appendChild(wrap); setTimeout(() => wrap.remove(), 960);
  }

  function popToast(text, bad, anchorEl){
    const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth * 0.35, top: window.innerHeight * 0.35, width: 0, height: 0 };
    const t = document.createElement('div'); t.className = 'ts-pop-toast' + (bad ? ' bad' : '');
    t.textContent = text;
    t.style.left = Math.round(rect.left + rect.width / 2) + 'px';
    t.style.top = Math.round(rect.top + Math.min(rect.height * 0.45, 160)) + 'px';
    fxRoot.appendChild(t); setTimeout(() => t.remove(), 800);
  }

  function boopPip(btn, tint, cb){
    if(!btn) return;
    A.playBoing();
    STORE.stats.pipBoops = (STORE.stats.pipBoops || 0) + 1;
    const boops = STORE.stats.pipBoops;
    saveStore();
    const rect = btn.getBoundingClientRect();
    spawnBurstAt(rect.left + rect.width * 0.5, rect.top + rect.height * 0.35, tint || '#C9F25A', boops % 5 === 0 ? 18 : 9);
    btn.classList.remove('ts-boop'); void btn.offsetWidth; btn.classList.add('ts-boop');
    let line = PIP_CHIRPS[chirpIdx++ % PIP_CHIRPS.length];
    if(boops === 5){
      line = 'ROU-ROU ×5 ! Tu viens officiellement d’agacer le pigeon.';
      popToast('ROU-ROU ×5', false, btn);
    } else if(boops > 5 && boops % 3 === 0){
      line = PIP_BOOP_ANGRY[chirpIdx % PIP_BOOP_ANGRY.length];
    }
    if(cb) cb(line);
  }

  function setupScrollReveals(){
    const els = app.querySelectorAll('.ts-reveal-el');
    if(!els.length) return;
    if(typeof IntersectionObserver === 'undefined'){ els.forEach(e => e.classList.add('in-view')); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if(en.isIntersecting){ en.target.classList.add('in-view'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(e => io.observe(e));
  }

  window.addEventListener('resize', () => {
    freezeViewport(false);
    if(view !== 'play' || !session || !session.round) return;
    clearTimeout(resizeTimer); resizeTimer = setTimeout(() => { fitMobileBoard(); drawBoardAndTray(); }, 80);
  });
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if(document.hidden){ hiddenAt = Date.now(); saveResume(); }
    else if(hiddenAt){
      const delta = Date.now() - hiddenAt; hiddenAt = 0;
      if(session && session.round && !session.round.revealed) session.round.startedAt += delta;
      freezeViewport(true);
    }
  });
  window.addEventListener('pagehide', saveResume);

  window.addEventListener('keydown', e => {
    if(!e.key) return;
    if(e.key === 'Escape' && sheetRoot.innerHTML){ A.playPaperFlip(); closeSheet(); return; }
    if(view === 'play' && session && !session.round.revealed && e.key.toLowerCase() === 'r'){
      if(document.activeElement && document.activeElement.tagName === 'INPUT') return;
      rotateSelectedPiece();
    }
  });

  // --- 1. HOME / MENU DÉFILANT CONTINU ---
  function renderHome(){
    stopClock(); view = 'home';
    document.body.classList.remove('ts-playing', 'ts-kb'); kbOpen = false;
    document.body.removeAttribute('data-theme');
    const today = todayUTC();
    const todaySave = STORE.daily[today];
    const discPct = Math.round((STORE.discovered.length / F.ALL.length) * 100);
    const lettersSeen = (() => { try { return sessionStorage.getItem('tessera_letters') === '1'; } catch(e){ return false; } })();
    try { sessionStorage.setItem('tessera_letters', '1'); } catch(e){}
    const resume = isMobile() ? readResume() : null;
    const resumeMode = resume ? MODES.find(m => m.id === resume.modeId) : null;
    const letters = 'TESSERA'.split('').map((ch, i) => `<span class="ts-letter" style="--li:${i}">${ch}</span>`).join('');

    const regionTabs = REGIONS.map(rg => `<button type="button" class="ts-region-tab ${activeRegion === rg.id ? 'active' : ''}" data-region="${rg.id}">${rg.label}</button>`).join('');

    const specCards = HERO_SPECIMENS.map(sp => `
      <button type="button" class="ts-spec-btn" style="--r:${sp.rot}" data-spec="${sp.code}" title="Voir ${sp.label}">
        <canvas width="180" height="120" data-spec-cv="${sp.code}" data-miss="${sp.miss.join(',')}"></canvas>
        <span class="ts-spec-label">${sp.label}</span>
      </button>
    `).join('');

    const roomCards = MODES.map(m => {
      let footRight = '';
      if(m.id === 'daily'){
        const tiles = Array.from({ length: 5 }, (_, i) => {
          const r = todaySave && todaySave.results && todaySave.results[i];
          return `<i class="${r && r.score > 0 ? 'on' : ''}"></i>`;
        }).join('');
        footRight = `<span style="display:inline-flex;align-items:center;gap:8px"><span class="ts-mini-tiles">${tiles}</span><span>${todaySave ? todaySave.total + '/500' : '1×/jour'}</span></span>`;
      } else if(m.id === 'sprint') footRight = `<span>Record : ${STORE.stats.sprintBest || 0} pts</span>`;
      else if(m.id === 'expert') footRight = `<span>Combo ×2, 90°</span>`;
      else {
        const regLbl = activeRegion === 'all' ? `${F.ALL.length} drapeaux` : REGIONS.find(x => x.id === activeRegion).label;
        footRight = `<span>Libre, ${regLbl}</span>`;
      }
      return `
        <button class="ts-room-card" data-mode="${m.id}" data-room="${m.id}">
          <span class="ts-tape tr" style="--t:${m.tape}"></span>
          <div class="ts-room-top"><span class="ts-room-tag">Salle ${m.idx}</span><span class="ts-room-arrow">${ART.iconArrow()}</span></div>
          <div class="ts-room-body">
            <div>
              <h3 class="ts-room-title">${m.title}</h3>
              <span class="ts-room-mood">${m.moodLabel}</span>
              <p class="ts-room-desc">${m.desc}</p>
            </div>
            <div class="ts-room-thumb"><canvas width="180" height="120" data-preview="${m.previewCode}" data-miss="${m.previewMissing.join(',')}"></canvas></div>
          </div>
          <div class="ts-room-foot"><span>Entrer dans la salle</span>${footRight}</div>
        </button>
      `;
    }).join('');

    const recentCodes = STORE.discovered.slice(-8);
    const stampSlots = recentCodes.map(code => `<canvas width="104" height="70" data-atlas-code="${esc(code)}"></canvas>`).join('') +
      Array.from({ length: Math.max(0, 6 - recentCodes.length) }, () => `<span class="ts-stamp-empty">?</span>`).join('');

    const nowMs = Date.now();
    const miniKiosqueTickets = Array.from({ length: 6 }, (_, d) => {
      const iso = new Date(nowMs - d * 86400000).toISOString().slice(0, 10);
      const parts = iso.split('-');
      const dayNum = parseInt(parts[2], 10);
      const mon = MONTHS_FR[(parseInt(parts[1], 10) || 1) - 1] || '';
      const rec = STORE.daily[iso];
      return `<button type="button" class="ts-km-ticket ${d === 0 ? 'today' : ''} ${rec ? 'played' : ''}" data-mini-day="${iso}"><b>${dayNum} ${mon}</b><span>${rec ? rec.total + '/500' : (d === 0 ? 'Aujourd’hui' : 'À jouer')}</span></button>`;
    }).join('');

    app.innerHTML = `
      <div class="ts-home ts-fade-in">
        <header class="ts-topbar">
          <button class="ts-logo-btn" id="btn-top-logo">${logoHtml()}</button>
          <nav class="ts-nav-links" aria-label="Sections">
            <a class="ts-nav-a" href="#sec-principe">Principe</a>
            <a class="ts-nav-a" href="#sec-salles">Les 4 salles</a>
            <a class="ts-nav-a" href="#sec-carnet">Atlas</a>
          </nav>
          <div class="ts-top-right">
            ${window.TesseraPresence ? TesseraPresence.pillHtml() : ''}
            <button class="ts-key" id="btn-stats" style="--k:#C9F25A">${ART.iconStats()}<span class="ktxt">Carnet</span></button>
            <button class="ts-key" id="btn-archive" style="--k:#FF5A36;--ki:#FAF6EE">${ART.iconArchive()}<span class="ktxt">Kiosque</span></button>
            <span class="ts-date-stamp">${shortDateFr(today)}</span>
            <button class="ts-key sq" id="btn-mute" style="--k:#FFFFFF" aria-pressed="${A.isMuted()}" title="Son">${ART.iconSound(A.isMuted())}</button>
          </div>
        </header>

        <section class="ts-hero">
          <div class="ts-container">
            <div class="ts-hero-grid">
              <div class="ts-hero-copy">
                <span class="ts-hero-stamp-tag"><span>Plan n° ${F.ALL.length} / Découpé au cutter</span></span>
                <div class="ts-hero-title-wrap">
                  <h1 class="ts-hero-title ${lettersSeen ? 'ts-letters-seen' : ''}" aria-label="TESSERA">${letters}</h1>
                  ${ART.sparkDoodle('#FF5A36')}
                </div>
                <p class="ts-hero-sub">Remets les drapeaux <span class="ts-u-wrap">en&nbsp;morceaux${ART.underlineStroke('#FF5A36')}</span>, retrouve le&nbsp;pays.</p>
                <p class="ts-hero-desc">On a passé un drapeau au massicot. Pip (le pigeon en bonnet) a tout mélangé dans le bac. À toi de recoller le bazar. Si tu confonds la Pologne et l’Indonésie, on dira rien.</p>
                ${resume && resumeMode ? `<button type="button" class="ts-resume-banner" id="btn-resume"><span><small>Partie en cours</small>Reprendre ${esc(resumeMode.title)} · drapeau ${(resume.index || 0) + 1}</span><span>${resume.totalScore}/500 →</span></button>` : ''}
                <div class="ts-hero-actions">
                  <button class="ts-cta" id="btn-quick-daily">
                    <span>${todaySave ? 'Revoir ma série du jour' : 'Jouer la grille du jour'}</span>
                    <span class="ts-cta-dot">${ART.iconArrow()}</span>
                  </button>
                  <button type="button" class="ts-scroll-link" id="btn-scroll-salles"><span>Les 4 salles</span>${ART.iconDown()}</button>
                </div>
                <div class="ts-hero-note-row">
                  <span class="ts-hand-note" style="--nr:-2deg">${STORE.stats.streak > 0 ? `série de ${STORE.stats.streak} partie${STORE.stats.streak > 1 ? 's' : ''} parfaite${STORE.stats.streak > 1 ? 's' : ''}, Pip surveille` : STORE.stats.bestScore > 0 ? `record ${STORE.stats.bestScore}/500, tu peux le battre` : 'sans pub, sans cookie louche, 100% pigeon'}</span>
                </div>
              </div>

              <!-- Hero deck : Pip posé proprement sur un classeur interactif de drapeaux découpés -->
              <div class="ts-hero-stage-card">
                <div class="ts-hero-dock">
                  <div class="ts-hero-bubble" id="pip-deck-line">Rou-rou ! Clique un drapeau en dessous.</div>
                  <button type="button" class="ts-pip-dock-btn" id="btn-pip-deck" title="Clique Pip">${ART.pipPeek('idle')}</button>
                </div>
                <div class="ts-hero-deck">
                  <span class="ts-tape tl" style="--t:#C9F25A"></span>
                  <div class="ts-deck-meta">
                    <span>Extrait (${F.ALL.length} planches)</span>
                    <span>clique pour révéler</span>
                  </div>
                  <div class="ts-specimen-fan">${specCards}</div>
                  <div class="ts-hero-deck-foot">
                    <span class="ts-live-dot"><i></i><span>Édition ${shortDateFr(today)}</span></span>
                    <span style="color:var(--cobalt)">${todaySave ? todaySave.total + '/500 fait' : '5 drapeaux à recoller'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        ${marqueeHtml([`${F.ALL.length} drapeaux du monde`, 'Pays, îles et territoires', 'Monaco ≠ Indonésie', '4 ambiances différentes', 'Combo ×3 qui claque', 'Jouable sans compte'])}

        <section class="ts-band" id="sec-principe">
          <div class="ts-container">
            <div class="ts-band-head ts-reveal-el">
              <div>
                <span class="ts-sec-idx">01 / Le principe</span>
                <h2 class="ts-sec-title">Trois gestes,<br>tout l’atlas.</h2>
              </div>
              <p class="ts-sec-note">Tu poses les pièces, tu reconnais les bandes, tu encaisses tes points. Oui, c’est vraiment un passe-temps sérieux.</p>
            </div>

    <div class="ts-story-grid ts-reveal-el">
      <article class="ts-story-panel">
        <span class="ts-step-num" style="--sc:#FF5A36;color:#FAF6EE">01 / Vrac</span>
        ${ART.sketchStep1()}
        <h3>Mélangé avec amour (et malice)</h3>
        <p>Aucune pièce ne démarre à sa place. Le bac est en noir et blanc et contient plus de morceaux que la grille : à toi de trier.</p>
      </article>
      <article class="ts-story-panel">
        <span class="ts-step-num" style="--sc:#C9F25A">02 / Calage</span>
        ${ART.sketchStep2()}
        <h3>Glisse, clique, clac</h3>
        <p>Tu pars avec 500 points sur toute la partie : erreur de pièce, fausse pièce, indice, couleur ou chrono font baisser le compteur.</p>
      </article>
      <article class="ts-story-panel">
        <span class="ts-step-num" style="--sc:#1E4ED8;color:#FAF6EE">03 / Flair</span>
        ${ART.sketchStep3()}
        <h3>Le coup de bluff</h3>
        <p>Assemble d'abord 2 vraies pièces pour débloquer <em>Au flair</em> et deviner plus tôt afin de freiner la perte de temps.</p>
      </article>
    </div>

            <div class="ts-demo-box ts-reveal-el">
              <div class="ts-demo-board-col">
                <div class="ts-demo-board" id="demo-board"></div>
                <div class="ts-demo-caption">
                  ${ART.upArrowToBoard('#FF5A36')}
                  <span class="ts-hand-note coral" style="--nr:-2deg">essaie ici, c’est gratuit</span>
                </div>
              </div>
              <div class="ts-demo-copy">
                <h3>Échauffement express</h3>
                <p id="demo-status">Clique deux cases du drapeau ci-contre pour les inverser et remettre le <strong>Brésil</strong> à l’endroit.</p>
                <div class="ts-demo-meta">
                  <button type="button" class="ts-key" id="btn-demo-reset" style="--k:#FAF6EE">${ART.iconShuffle()}<span>Rebattre</span></button>
                  <button type="button" class="ts-key" id="btn-demo-play" style="--k:#C9F25A"><span>Lancer une vraie partie</span>${ART.iconArrow()}</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="ts-band" id="sec-salles">
          <div class="ts-container">
            <div class="ts-band-head ts-reveal-el">
              <div>
                <span class="ts-sec-idx">02 / Quatre salles distinctes</span>
                <h2 class="ts-sec-title">Choisis ta salle.</h2>
              </div>
              <p class="ts-sec-note">Même ergonomie nette inspirée du Sprint 90s, avec quatre ambiances différentes : papier journal, tapis d’atelier, piste chrono et cabinet de nuit.</p>
            </div>
            <div class="ts-regions ts-reveal-el" role="group" aria-label="Filtre de région">${regionTabs}</div>
            <div class="ts-rooms-grid ts-reveal-el">${roomCards}</div>
          </div>
        </section>

        <section class="ts-band" id="sec-carnet">
          <div class="ts-container">
            <div class="ts-spread-grid ts-reveal-el">
              <div class="ts-spread-card ts-binder-card">
                <span class="ts-tape tl" style="--t:#FF5A36"></span>
                <div class="ts-binder-body">
                  <span class="ts-sec-idx">03 / Collection</span>
                  <h2 class="ts-sec-title" style="font-size:clamp(32px,4.5vw,48px)">Ton carnet<br>de timbres.</h2>
                  <p style="margin:10px 0 14px;color:var(--muted);font-size:15px">Chaque pays retrouvé s’ajoute à ton atlas et débloque des tampons (Au flair, Combo ×3, Sans faute, Expert).</p>
                  <div class="ts-passport-progress" style="margin-bottom:14px">
                    <div class="ts-passport-row"><span>PROGRESSION ATLAS</span><b>${STORE.discovered.length}/${F.ALL.length} (${discPct}%)</b></div>
                    <div class="ts-passport-bar"><i style="width:${discPct}%"></i></div>
                  </div>
                  <div class="ts-stamp-wall">${stampSlots}</div>
                </div>
                <button type="button" class="ts-cta" id="btn-open-carnet" style="--cta-sh:#1E4ED8">
                  <span>Ouvrir le carnet (${countBadges()}/6 tampons)</span>
                  <span class="ts-cta-dot">${ART.iconArrow()}</span>
                </button>
              </div>

              <div class="ts-spread-card dark ts-kiosque-card">
                <div>
                  <span class="ts-sec-idx" style="color:var(--lime)">04 / Archives</span>
                  <h2 class="ts-sec-title" style="font-size:clamp(32px,4.5vw,48px)">Le kiosque<br>des 14 jours.</h2>
                  <p style="margin:10px 0 12px;color:rgba(244,239,230,0.78);font-size:15px">T’as raté la série d’hier ? Attrape n’importe quel ticket récent ci-dessous sans te faire spoiler.</p>
                  <div class="ts-kiosque-mini">${miniKiosqueTickets}</div>
                </div>
                <button type="button" class="ts-cta" id="btn-open-kiosque" style="--cta-bg:#C9F25A;--cta-ink:#14171D;--cta-dot:#14171D;--cta-sh:#FF5A36">
                  <span>Voir les 14 tickets</span>
                  <span class="ts-cta-dot" style="color:#C9F25A">${ART.iconArrow()}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        <div class="ts-footer-wrap">
          <div class="ts-footer-pip">
            <div class="ts-footer-bubble" id="pip-footer-line">t’es arrivé tout en bas</div>
            <button type="button" id="btn-pip-footer" title="Clique Pip">${ART.pipPeek('idle')}</button>
          </div>
          <footer class="ts-footer">
            <div class="ts-container">
              <div class="ts-footer-grid">
                <div class="ts-footer-brand">
                  <div class="ts-footer-logo-badge">${logoHtml()}</div>
                  <p class="ts-footer-pitch">Un petit carnet de ${F.ALL.length} drapeaux du monde (pays, îles et territoires) découpés au cutter, tenu par un pigeon légèrement susceptible.</p>
                </div>

                <div>
                  <h3 class="ts-footer-col-title">Les 4 salles</h3>
                  <div class="ts-footer-room-list">
                    ${MODES.map(m => `<button type="button" class="ts-footer-room-btn" data-jump="${m.id}" style="--sw:${m.color}"><span class="sw"><i></i><span>${m.idx} ${esc(m.title)}</span></span><span>Jouer</span></button>`).join('')}
                  </div>
                </div>

                <div>
                  <h3 class="ts-footer-col-title">Atelier</h3>
                  <div class="ts-footer-links">
                    <a href="#sec-principe">Le principe</a>
                    <button type="button" id="btn-foot-stats">Carnet & tampons</button>
                    <button type="button" id="btn-foot-archive">Kiosque 14 jours</button>
                    <button type="button" id="btn-foot-mute">Son : ${A.isMuted() ? 'coupé' : 'actif'}</button>
                  </div>
                </div>
              </div>

              <div class="ts-footer-bottom">
                <span>Tessera, ${F.ALL.length} drapeaux dessinés sur canvas. Pas de pub, pas de compte. Présence anonyme, aucun suivi.</span>
                <span>© Fyx, créé par <strong>Fyx</strong></span>
                <button type="button" class="ts-back-top" id="btn-back-top">${ART.iconDown()}<span>Remonter</span></button>
              </div>
            </div>
          </footer>
        </div>
      </div>
    `;

    // Rendu des 3 mini-drapeaux découpés du hero deck (cliquables -> révèle/re-découpe !)
    const specRevealed = {};
    function paintSpecimen(cv, revealed){
      const code = cv.getAttribute('data-spec-cv');
      const miss = cv.getAttribute('data-miss').split(',').map(Number);
      const flag = F.ALL.find(x => x.code === code) || F.ALL[0];
      if(revealed){
        cv.getContext('2d').drawImage(F.renderToCanvas(flag, cv.width, cv.height), 0, 0);
      } else {
        const pz = P.create(flag, { cols: 3, rows: 2, allowRotate: false, rng: mulberry32(hashStr('sp_' + code)) });
        pz.pieces.forEach((p, idx) => { p.placed = !miss.includes(idx); });
        pz.renderBoard(cv, { revealed: false, solved: false, theme: code === 'MA' ? 'classic' : code === 'NO' ? 'expert' : 'daily' });
      }
    }
    app.querySelectorAll('canvas[data-spec-cv]').forEach(cv => paintSpecimen(cv, false));

    app.querySelectorAll('.ts-letter').forEach(el => {
      el.onclick = () => { el.classList.remove('ts-letter-tap'); void el.offsetWidth; el.classList.add('ts-letter-tap'); A.playKeyTick(); };
    });
    const resumeBtn = $('btn-resume');
    if(resumeBtn) resumeBtn.onclick = () => { A.playClick(); transitionTo(() => restoreResume(readResume()), '#C9F25A'); };
    app.querySelectorAll('[data-spec]').forEach(btn => {
      btn.onclick = () => {
        btn.classList.remove('ts-spec-flip'); void btn.offsetWidth; btn.classList.add('ts-spec-flip');
        const code = btn.getAttribute('data-spec');
        const sp = HERO_SPECIMENS.find(x => x.code === code);
        const cv = btn.querySelector('canvas');
        specRevealed[code] = !specRevealed[code];
        if(cv) paintSpecimen(cv, specRevealed[code]);
        const bubble = $('pip-deck-line');
        if(specRevealed[code]){
          A.playSnap(0.8, 2);
          if(bubble && sp) bubble.textContent = sp.quip;
        } else {
          A.playShuffle();
          if(bubble && sp) bubble.textContent = `Re-découpé ! (${sp.label} reste en vrac.)`;
        }
      };
    });

    app.querySelectorAll('canvas[data-atlas-code]').forEach(cv => {
      const f = F.ALL.find(x => x.code === cv.getAttribute('data-atlas-code'));
      if(f) cv.getContext('2d').drawImage(F.renderToCanvas(f, cv.width, cv.height), 0, 0);
    });

    app.querySelectorAll('canvas[data-preview]').forEach(cv => {
      const code = cv.getAttribute('data-preview');
      const miss = cv.getAttribute('data-miss').split(',').map(Number);
      const flag = F.ALL.find(x => x.code === code) || F.ALL[0];
      const pz = P.create(flag, { cols: 3, rows: 2, allowRotate: false, rng: mulberry32(hashStr('prev_' + code)) });
      pz.pieces.forEach((p, idx) => { p.placed = !miss.includes(idx); });
      pz.renderBoard(cv, { revealed: false, solved: false, theme: code === 'BR' ? 'classic' : code === 'JP' ? 'sprint' : code === 'SC' ? 'expert' : 'daily' });
    });

    renderDemoBoard();

    // Carrousels mobile (principe + collection/archives) : tampons de
    // progression et indice swipe. Invisibles sur PC via CSS, le DOM
    // ajouté ne change rien au rendu desktop.
    app.querySelectorAll('.ts-story-grid, .ts-spread-grid').forEach(grid => {
      const cards = [...grid.children];
      if(cards.length < 2) return;
      const nav = document.createElement('div');
      nav.className = 'ts-car-nav';
      nav.setAttribute('aria-hidden', 'true');
      nav.innerHTML = `<span class="ts-car-hint">glisse</span>` +
        cards.map((_, i) => `<span class="ts-car-dot${i === 0 ? ' on' : ''}"></span>`).join('') +
        `<span class="ts-car-arrow">→</span>`;
      grid.after(nav);
      const dots = [...nav.querySelectorAll('.ts-car-dot')];
      let ticking = false;
      grid.addEventListener('scroll', () => {
        if(ticking) return; ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const mid = grid.scrollLeft + grid.clientWidth / 2;
          let best = 0, bestD = Infinity;
          cards.forEach((c, i) => {
            const d = Math.abs((c.offsetLeft + c.offsetWidth / 2) - mid);
            if(d < bestD){ bestD = d; best = i; }
          });
          dots.forEach((d, i) => d.classList.toggle('on', i === best));
          nav.classList.toggle('ts-car-end', best === cards.length - 1);
        });
      }, { passive: true });
    });

    const pipDeckBtn = $('btn-pip-deck');
    const pipDeckLine = $('pip-deck-line');
    pipDeckBtn.onclick = () => boopPip(pipDeckBtn, '#C9F25A', msg => { if(pipDeckLine) pipDeckLine.textContent = msg; });
    const pipFoot = $('btn-pip-footer');
    const pipFootLine = $('pip-footer-line');
    pipFoot.onclick = () => boopPip(pipFoot, '#FF5A36', msg => { if(pipFootLine) pipFootLine.textContent = msg; });

    $('btn-mute').onclick = () => { A.toggleMute(); renderHome(); };
    $('btn-foot-stats').onclick = () => { A.playPaperFlip(); openStatsSheet(); };
    $('btn-foot-archive').onclick = () => { A.playPaperFlip(); openArchiveSheet(); };
    $('btn-foot-mute').onclick = () => { A.toggleMute(); renderHome(); };
    $('btn-back-top').onclick = () => { A.playClick(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    app.querySelectorAll('[data-mini-day]').forEach(btn => {
      btn.onpointerenter = () => { if(!isCoarse()) A.playHover(); };
      btn.onclick = () => {
        const d = btn.getAttribute('data-mini-day');
        A.playClick();
        if(STORE.daily[d]) openDailyAlreadyPlayedOrReplay(d);
        else transitionTo(() => startMode('daily', d), '#1E4ED8');
      };
    });
    $('btn-top-logo').onclick = () => { A.playClick(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    $('btn-scroll-salles').onclick = () => { A.playClick(); const s = $('sec-salles'); if(s && s.scrollIntoView) s.scrollIntoView({ behavior: 'smooth' }); };
    $('btn-quick-daily').onclick = () => {
      A.playClick();
      if(STORE.daily[today]) openDailyAlreadyPlayedOrReplay(today);
      else transitionTo(() => startMode('daily', today), '#1E4ED8');
    };
    $('btn-stats').onclick = () => { A.playPaperFlip(); openStatsSheet(); };
    $('btn-open-carnet').onclick = () => { A.playPaperFlip(); openStatsSheet(); };
    $('btn-archive').onclick = () => { A.playPaperFlip(); openArchiveSheet(); };
    $('btn-open-kiosque').onclick = () => { A.playPaperFlip(); openArchiveSheet(); };

    // VRAI mélange aléatoire garanti différent sur le drapeau du Brésil !
    $('btn-demo-reset').onclick = () => {
      A.playShuffle();
      shuffleDemoOrder();
      demoSelected = null;
      renderDemoBoard();
      const st = $('demo-status');
      if(st) st.innerHTML = `<em>${pick(DEMO_SHUFFLE_QUIPS)}</em> Inverse deux cases pour remettre le <strong>Brésil</strong>.`;
      const b = $('demo-board');
      if(b){ b.classList.remove('ts-shuffled'); void b.offsetWidth; b.classList.add('ts-shuffled'); }
    };
    $('btn-demo-play').onclick = () => { A.playClick(); transitionTo(() => startMode('classic', today), '#E05A3A'); };

    app.querySelectorAll('[data-region]').forEach(b => {
      b.onpointerenter = () => { if(!isCoarse()) A.playHover(); };
      b.onclick = () => { activeRegion = b.getAttribute('data-region'); A.playClick(); renderHome(); };
    });
    app.querySelectorAll('.ts-room-card').forEach(btn => {
      const id = btn.getAttribute('data-mode'); const md = MODES.find(m => m.id === id);
      btn.onpointerenter = () => { if(!isCoarse()) A.playHover(); };
      btn.onclick = () => {
        A.playClick();
        if(id === 'daily' && STORE.daily[today]) openDailyAlreadyPlayedOrReplay(today);
        else transitionTo(() => startMode(id, today), md ? md.color : '#1E4ED8');
      };
    });
    app.querySelectorAll('[data-jump]').forEach(b => {
      b.onclick = () => {
        const id = b.getAttribute('data-jump'); const md = MODES.find(m => m.id === id);
        A.playClick();
        if(id === 'daily' && STORE.daily[today]) openDailyAlreadyPlayedOrReplay(today);
        else transitionTo(() => startMode(id, today), md ? md.color : '#1E4ED8');
      };
    });

    setupScrollReveals();
  }

  function renderDemoBoard(){
    const board = $('demo-board'); if(!board) return;
    const brFlag = F.ALL.find(x => x.code === 'BR') || F.ALL[0];
    const full = F.renderToCanvas(brFlag, 300, 200);
    board.innerHTML = '';
    const solved = demoOrder.every((val, idx) => val === idx);
    const st = $('demo-status');
    if(st){
      st.innerHTML = solved
        ? `<strong>Nickel !</strong> C’était bien le Brésil (le seul losange qui crie football). À toi sur ${F.ALL.length} drapeaux !`
        : `Clique deux cases du drapeau ci-contre pour les inverser et remettre le <strong>Brésil</strong> à l’endroit.`;
    }
    demoOrder.forEach((pieceIdx, slotIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'ts-demo-tile' + (demoSelected === slotIdx ? ' locked' : '');
      btn.setAttribute('aria-label', `Case ${slotIdx + 1} du drapeau du Brésil`);
      const cv = document.createElement('canvas'); cv.width = 150; cv.height = 100;
      const sr = Math.floor(pieceIdx / 2), sc = pieceIdx % 2;
      cv.getContext('2d').drawImage(full, sc * 150, sr * 100, 150, 100, 0, 0, 150, 100);
      btn.appendChild(cv);
      btn.onclick = () => {
        if(solved){ A.playClick(); return; }
        if(demoSelected === null){ demoSelected = slotIdx; A.playPick(); renderDemoBoard(); }
        else if(demoSelected === slotIdx){ demoSelected = null; renderDemoBoard(); }
        else {
          const tmp = demoOrder[demoSelected]; demoOrder[demoSelected] = demoOrder[slotIdx]; demoOrder[slotIdx] = tmp;
          demoSelected = null;
          if(demoOrder.every((v, i) => v === i)){
            buzz([14, 30, 14]); A.playPuzzleComplete();
            const r = board.getBoundingClientRect();
            spawnBurstAt(r.left + r.width / 2, r.top + r.height / 2, '#C9F25A', 18);
          } else A.playSnap(0.6, 1);
          renderDemoBoard();
        }
      };
      board.appendChild(btn);
    });
  }

  // --- 2. SESSION & CHRONO ---
  function pickFlagsForSession(modeId, dateKey){
    if(modeId === 'daily'){
      const rng = mulberry32(hashStr('tessera_daily_' + dateKey));
      const easy = F.ALL.filter(f => f.diff === 1), med = F.ALL.filter(f => f.diff === 2), hard = F.ALL.filter(f => f.diff === 3);
      const pickOne = (arr, used) => {
        const pool = arr.filter(f => !used.has(f.code));
        const item = pool[(rng() * pool.length) | 0] || F.ALL[0];
        used.add(item.code); return item;
      };
      const used = new Set();
      return { flags: [pickOne(easy, used), pickOne(med, used), pickOne(med, used), pickOne(hard, used), pickOne(hard, used)], drawKey: null };
    }
    /* Modes libres : tirage propre à l'appareil. Graine appareil + mode +
       région + numéro de partie (incrémenté à chaque partie libre), donc
       deux appareils diffèrent, et un même appareil ne rejoue pas la même
       série. Les drapeaux de la partie précédente du même mode sont repoussés
       hors du début de série quand le vivier le permet. */
    const dev = deviceState();
    dev.games += 1;
    const drawKey = `tessera_libre_${dev.seed}_${modeId}_${activeRegion}_${dev.games}`;
    const rng = mulberry32(hashStr(drawKey));
    const regDef = REGIONS.find(x => x.id === activeRegion) || REGIONS[0];
    let pool = F.ALL.filter(regDef.match);
    if(pool.length < 5) pool = [...F.ALL];
    if(modeId === 'expert'){
      const h = pool.filter(f => f.diff >= 2);
      if(h.length >= 5) pool = h;
    }
    const headCount = modeId === 'sprint' ? 6 : 5;
    const prev = new Set(Array.isArray(dev.last[modeId]) ? dev.last[modeId] : []);
    const avoidPrevHead = list => {
      if(!prev.size) return list;
      const fresh = list.filter(f => !prev.has(f.code));
      const again = list.filter(f => prev.has(f.code));
      return fresh.length >= Math.min(headCount, list.length) ? [...fresh, ...again] : list;
    };
    let flags;
    if(modeId === 'sprint'){
      const first = shuffledWith(pool.filter(f => f.diff <= 2), rng);
      const rare = shuffledWith(pool.filter(f => f.diff === 3), rng);
      flags = first.length >= 6
        ? avoidPrevHead([...first.slice(0, 6), ...shuffledWith([...first.slice(6), ...rare], rng)])
        : avoidPrevHead(shuffledWith(pool, rng));
    } else {
      flags = avoidPrevHead(shuffledWith(pool, rng)).slice(0, 5);
    }
    dev.last[modeId] = flags.slice(0, headCount).map(f => f.code);
    saveDeviceState(dev);
    return { flags, drawKey };
  }

  function deductPoints(amount, silent){
    if(!session || amount <= 0) return 0;
    const prev = session.totalScore;
    const next = Math.max(0, prev - amount);
    const actual = prev - next;
    session.totalScore = next;
    if(session.round) session.round.roundLoss += actual;
    if(actual > 0){
      const scEl = $('score-val'); if(scEl) scEl.textContent = String(session.totalScore);
      const stub = $('score-stub');
      if(stub && !silent){ stub.classList.remove('ts-score-tick'); void stub.offsetWidth; stub.classList.add('ts-score-tick'); }
      const seg = $('seg-wrap'); if(seg) seg.innerHTML = segmentsHtml(session.totalScore);
    }
    return actual;
  }

  function awardPoints(amount, label, anchorEl){
    if(!session || amount <= 0) return 0;
    const prev = session.totalScore;
    session.totalScore = Math.min(START_POINTS, prev + amount);
    const actual = session.totalScore - prev;
    if(session.round && actual > 0) session.round.roundLoss = Math.max(0, session.round.roundLoss - actual);
    const scEl = $('score-val'); if(scEl) scEl.textContent = String(session.totalScore);
    const stub = $('score-stub');
    if(stub){ stub.classList.remove('ts-score-tick'); void stub.offsetWidth; stub.classList.add('ts-score-tick'); }
    const seg = $('seg-wrap'); if(seg) seg.innerHTML = segmentsHtml(session.totalScore);
    if(actual > 0) popToast(`${label || 'BONUS'} +${actual}`, false, anchorEl || $('board-card'));
    return actual;
  }

  function addSprintTime(seconds, label, anchorEl){
    if(!session || session.mode.id !== 'sprint' || seconds <= 0) return;
    session.sprintLeft = Math.min(99, session.sprintLeft + seconds);
    const tel = $('hud-clock'); if(tel) tel.textContent = fmtSec(session.sprintLeft);
    const big = $('sprint-big-clock'); if(big) big.textContent = fmtSec(session.sprintLeft);
    popToast(`${label || 'TEMPS'} +${seconds}s`, false, anchorEl || $('board-card'));
  }

  function startMode(modeId, dateKey){
    stopClock();
    const mode = MODES.find(m => m.id === modeId) || MODES[0];
    const draw = pickFlagsForSession(modeId, dateKey || todayUTC());
    session = {
      mode, regionLabel: modeId === 'daily' ? 'Toutes' : (REGIONS.find(x => x.id === activeRegion) || REGIONS[0]).label,
      dateKey: dateKey || todayUTC(), flags: draw.flags, drawKey: draw.drawKey,
      index: 0, results: [], totalScore: START_POINTS, elapsedSec: 0, sprintLeft: modeId === 'sprint' ? 90 : 0,
      combo: 0, bestCombo: 0, round: null
    };
    clockId = setInterval(() => {
      if(!session || view !== 'play' || document.hidden) return;
      session.elapsedSec++;
      const r = session.round;
      if(session.mode.id === 'sprint'){
        session.sprintLeft = Math.max(0, session.sprintLeft - 1);
        const tel = $('hud-clock');
        if(tel){ tel.textContent = fmtSec(session.sprintLeft); tel.classList.toggle('urgent', session.sprintLeft <= 15); }
        const big = $('sprint-big-clock');
        if(big){ big.textContent = fmtSec(session.sprintLeft); big.classList.toggle('urgent', session.sprintLeft <= 15); }
        if(r && !r.revealed && !r.judging && session.elapsedSec > PENALTY.sprintGraceSec){
          r.timeLoss += 1; deductPoints(1, true);
        }
        if(session.sprintLeft <= 10 && session.sprintLeft > 0) A.playTick();
        if(session.sprintLeft <= 0){ stopClock(); transitionTo(finishSession, session.mode.color); }
      } else {
        const tel = $('hud-clock'); if(tel) tel.textContent = fmtSec(session.elapsedSec);
        if(r && !r.revealed && !r.judging){
          const roundSec = Math.floor((Date.now() - r.startedAt) / 1000);
          const rtel = $('round-time'); if(rtel) rtel.textContent = fmtSec(roundSec);
          const targetLoss = session.mode.id === 'classic' ? r.timeLoss : Math.min(PENALTY.roundTimeCap, Math.floor(Math.max(0, roundSec - PENALTY.roundGraceSec) / PENALTY.roundSecStep));
          const delta = targetLoss - r.timeLoss;
          if(delta > 0){ r.timeLoss += delta; deductPoints(delta, true); }
        }
      }
    }, 1000);
    loadRound(0);
  }

  function stopClock(){
    if(clockId){ clearInterval(clockId); clockId = null; }
    if(judgeTimer){ clearTimeout(judgeTimer); judgeTimer = null; }
    if(resTimer){ clearInterval(resTimer); resTimer = null; }
  }
  function getGridForRound(modeId, idx){
    if(modeId === 'sprint'){
      if(idx <= 1) return { cols: 3, rows: 2, rotate: false, decoys: 2 }; // 8 pièces (6 vraies)
      if(idx <= 3) return { cols: 3, rows: 3, rotate: false, decoys: 2 }; // 11 pièces (9 vraies)
      if(idx <= 5) return { cols: 4, rows: 3, rotate: false, decoys: 2 }; // 14 pièces (12 vraies)
      return { cols: 4, rows: 3, rotate: false, decoys: 4 };              // 16 pièces (12 vraies)
    }
    if(modeId === 'expert'){
      if(idx === 0) return { cols: 3, rows: 2, rotate: true, decoys: 2 }; // 8 pièces (6 vraies)
      if(idx === 1) return { cols: 3, rows: 2, rotate: true, decoys: 6 }; // 12 pièces (6 vraies)
      if(idx === 2) return { cols: 3, rows: 3, rotate: true, decoys: 4 }; // 13 pièces (9 vraies)
      if(idx === 3) return { cols: 4, rows: 3, rotate: true, decoys: 3 }; // 15 pièces (12 vraies)
      return { cols: 4, rows: 3, rotate: true, decoys: 5 };               // 17 pièces (12 vraies)
    }
    // Série du jour & Classique : 8 -> 10 -> 12 -> 14 -> 16 pièces au total (sans dire combien sont fausses)
    if(idx === 0) return { cols: 3, rows: 2, rotate: false, decoys: 2 };  // 8 pièces (6 vraies)
    if(idx === 1) return { cols: 3, rows: 2, rotate: false, decoys: 4 };  // 10 pièces (6 vraies)
    if(idx === 2) return { cols: 3, rows: 3, rotate: false, decoys: 3 };  // 12 pièces (9 vraies)
    if(idx === 3) return { cols: 3, rows: 3, rotate: false, decoys: 5 };  // 14 pièces (9 vraies)
    return { cols: 4, rows: 3, rotate: false, decoys: 4 };                // 16 pièces (12 vraies)
  }

  function getFlairMinPieces(modeId){ return modeId === 'sprint' ? 1 : 2; }

  const DECOY_START_QUIPS = [
    'Toutes les pièces ne vont pas sur ce drapeau.',
    'Y’a un peu de rab dans le bac. Fais gaffe.',
    'Certaines pièces mentent. Trie bien.',
    'Plus de pièces que de cases, normal.'
  ];

  function restoreResume(d){
    if(!d) { renderHome(); return; }
    const mode = MODES.find(m => m.id === d.modeId) || MODES[0];
    activeRegion = d.region || 'all';
    const flags = (d.flagCodes || []).map(c => F.ALL.find(f => f.code === c)).filter(Boolean);
    if(!flags.length){ clearResume(); renderHome(); return; }
    session = {
      mode, regionLabel: mode.id === 'daily' ? 'Toutes' : (REGIONS.find(x => x.id === activeRegion) || REGIONS[0]).label,
      dateKey: d.dateKey || todayUTC(), flags, drawKey: d.drawKey || null, index: d.index || 0,
      results: (d.results || []).map(x => ({ flag: F.ALL.find(f => f.code === x.code) || flags[0], score: x.score, loss: x.loss, timeLoss: x.timeLoss, won: x.won, early: x.early, hints: x.hints, geoHint: x.geoHint, colorUsed: x.colorUsed, sec: x.sec })),
      totalScore: d.totalScore, elapsedSec: d.elapsedSec || 0, sprintLeft: d.sprintLeft || 0,
      combo: d.combo || 0, bestCombo: d.bestCombo || 0, round: null, resumeRound: d.round
    };
    startClockOnly();
    loadRound(session.index);
  }
  function startClockOnly(){
    stopClock();
    clockId = setInterval(() => {
      if(!session || view !== 'play' || document.hidden) return;
      session.elapsedSec++;
      const r = session.round;
      if(session.mode.id === 'sprint'){
        session.sprintLeft = Math.max(0, session.sprintLeft - 1);
        const tel = $('hud-clock'); if(tel){ tel.textContent = fmtSec(session.sprintLeft); tel.classList.toggle('urgent', session.sprintLeft <= 15); }
        const big = $('sprint-big-clock'); if(big){ big.textContent = fmtSec(session.sprintLeft); big.classList.toggle('urgent', session.sprintLeft <= 15); }
        if(r && !r.revealed && !r.judging && session.elapsedSec > PENALTY.sprintGraceSec){ r.timeLoss += 1; deductPoints(1, true); }
        if(session.sprintLeft <= 10 && session.sprintLeft > 0) A.playTick();
        if(session.sprintLeft <= 0){ stopClock(); transitionTo(finishSession, session.mode.color); }
      } else {
        const tel = $('hud-clock'); if(tel) tel.textContent = fmtSec(session.elapsedSec);
        if(r && !r.revealed && !r.judging){
          const roundSec = Math.floor((Date.now() - r.startedAt) / 1000);
          const rtel = $('round-time'); if(rtel) rtel.textContent = fmtSec(roundSec);
          const targetLoss = Math.min(PENALTY.roundTimeCap, Math.floor(Math.max(0, roundSec - PENALTY.roundGraceSec) / PENALTY.roundSecStep));
          const delta = targetLoss - r.timeLoss;
          if(delta > 0){ r.timeLoss += delta; deductPoints(delta, true); }
        }
      }
    }, 1000);
  }

  function loadRound(idx){
    const flag = session.flags[idx % session.flags.length];
    const cfg = getGridForRound(session.mode.id, idx);
    const savedRound = session.resumeRound || null;
    const seed = savedRound && savedRound.seed ? savedRound.seed
      : (session.mode.id === 'daily' ? hashStr(`tessera_${session.dateKey}_${idx}`)
        : hashStr(`${session.drawKey || 'tessera_libre_sans_graine'}_manche_${idx}`));
    const rng = mulberry32(seed);
    session.index = idx;
    session.round = {
      seed, flag,
      puzzle: P.create(flag, { cols: cfg.cols, rows: cfg.rows, allowRotate: cfg.rotate, rng, decoyCount: cfg.decoys, decoyPool: F.ALL }),
      solved: false, revealed: false, earlyGuess: false,
      roundLoss: 0, timeLoss: 0, triesUsed: 0, hintCount: 0, geoHintUsed: false, trayColorUsed: false, wrongDrops: 0, decoysCaught: 0,
      selectedId: null, hoverCell: null, statusMsg: '', verdict: '', seal: '', won: false, judging: false,
      startedAt: Date.now(), durationSec: 0, mood: 'idle',
      feverClaimed: [], flairAnnounced: false,
      quip: idx === 0
        ? `${session.mode.pipStart} ${levelInfo(session.mode.id, idx).goal}`
        : `${levelInfo(session.mode.id, idx).name}. ${pick(DECOY_START_QUIPS)}`
    };
    if(savedRound){
      const r = session.round;
      (savedRound.placed || []).forEach(id => { const pc = r.puzzle.pieces.find(x => x.id === id); if(pc) pc.placed = true; });
      (savedRound.eliminated || []).forEach(id => { const pc = r.puzzle.trayOrder.find(x => String(x.id) === String(id)); if(pc) pc.eliminated = true; });
      Object.entries(savedRound.rots || {}).forEach(([id, rot]) => { const pc = r.puzzle.trayOrder.find(x => String(x.id) === String(id)); if(pc) pc.rot = rot; });
      if(Array.isArray(savedRound.tray) && savedRound.tray.length === r.puzzle.trayOrder.length){
        const byId = new Map(r.puzzle.trayOrder.map(x => [String(x.id), x]));
        const ordered = savedRound.tray.map(id => byId.get(String(id))).filter(Boolean);
        if(ordered.length === r.puzzle.trayOrder.length){
          r.puzzle.trayOrder.splice(0, r.puzzle.trayOrder.length, ...ordered);
        }
      }
      Object.assign(r, {
        solved: !!savedRound.solved, revealed: !!savedRound.revealed, earlyGuess: !!savedRound.earlyGuess,
        roundLoss: savedRound.roundLoss || 0, timeLoss: savedRound.timeLoss || 0, triesUsed: savedRound.triesUsed || 0,
        hintCount: savedRound.hintCount || 0, geoHintUsed: !!savedRound.geoHintUsed, trayColorUsed: !!savedRound.trayColorUsed,
        wrongDrops: savedRound.wrongDrops || 0, decoysCaught: savedRound.decoysCaught || 0,
        selectedId: savedRound.selectedId, statusMsg: savedRound.revealed ? (savedRound.statusMsg || '') : scrubPreRevealText(savedRound.statusMsg, flag), verdict: savedRound.verdict || '',
        seal: savedRound.seal || '', won: !!savedRound.won, quip: (savedRound.revealed ? savedRound.quip : scrubPreRevealText(savedRound.quip, flag)) || r.quip, mood: savedRound.mood || 'idle',
        startedAt: Date.now() - (savedRound.ageSec || 0) * 1000
      });
      session.resumeRound = null;
    }
    renderPlay();
    saveResume();
  }

  function segmentsHtml(totalScore){
    const pct = Math.max(0, Math.min(1, totalScore / START_POINTS));
    const filled = Math.ceil(pct * 10);
    const cls = pct <= 0.30 ? 'low' : pct <= 0.60 ? 'warn' : 'on';
    return `<div class="ts-segments" aria-label="Score ${totalScore} sur ${START_POINTS}">` +
      Array.from({ length: 10 }, (_, i) => `<span class="ts-seg ${i < filled ? cls : ''}"></span>`).join('') + `</div>`;
  }

  // --- Shared Play Building Blocks ---
  function buildAnswerBlock(r, m, placedCount, totalCount, canGuess){
    const minFlair = getFlairMinPieces(m.id);
    const needFlair = Math.max(0, minFlair - placedCount);
    if(r.revealed){
      return `
        <div class="ts-reveal">
          <div class="ts-reveal-tags">
            <span class="ts-tag-sticker" style="--t:${r.roundLoss === 0 ? '#C9F25A' : r.roundLoss <= 25 ? '#EFECE2' : '#FF9E66'}">${r.roundLoss === 0 ? '0 perdu' : `-${r.roundLoss} pts`}</span>
            ${r.timeLoss > 0 ? `<span class="ts-tag-sticker" style="--t:#EFECE2">Temps -${r.timeLoss}</span>` : ''}
            <span class="ts-tag-sticker" style="--t:#C9F25A">${esc(r.flag.region)}</span>
            <span class="ts-tag-sticker" style="--t:#EFECE2">${placedCount}/${totalCount} pièces</span>
            ${!r.solved && r.won ? `<span class="ts-tag-sticker" style="--t:#FF8F4D">Au flair</span>` : ''}
            ${r.geoHintUsed ? `<span class="ts-tag-sticker" style="--t:#B392FF">Indice géo</span>` : ''}
            ${r.trayColorUsed ? `<span class="ts-tag-sticker" style="--t:#FF9E66">Couleurs</span>` : ''}
          </div>
          <h3 class="ts-reveal-name">${esc(r.flag.name)}.</h3>
          <p class="ts-reveal-fact">${esc(r.flag.fact)}</p>
          <button class="ts-cta full" id="btn-next" style="--cta-bg:var(--pm-lime);--cta-ink:#14171D;--cta-dot:#14171D;--cta-sh:#14171D">
            <span>${m.id === 'sprint' ? 'Drapeau suivant' : (session.index + 1 < m.rounds ? 'Suivant' : 'Voir le score')}</span>
            <span class="ts-cta-dot" style="color:var(--pm-lime)">${ART.iconArrow()}</span>
          </button>
        </div>
      `;
    }
    return `
      ${r.geoHintUsed ? `
        <div class="ts-clue-box">
          <span style="display:inline-flex;align-items:center;gap:5px">${ART.iconCompass()}<span>${esc(r.flag.region)}</span></span>
          <span class="ts-clue-pattern">${esc(namePattern(r.flag.name))}</span>
        </div>` : ''}
      <div class="ts-answer-card ${canGuess ? '' : 'locked'}">
        <div class="ts-answer-top">
          <span class="ts-status" id="status-msg">${esc(r.statusMsg || (canGuess ? 'Tab pour compléter, 3 essais' : (needFlair > 0 ? `Pose ${needFlair} vraie${needFlair > 1 ? 's' : ''} pièce${needFlair > 1 ? 's' : ''} pour débloquer Au flair` : 'Finis ou tente Au flair')))}</span>
          <div class="ts-tries" aria-label="Essais restants">
            ${[0,1,2].map(i => `<span class="ts-try ${i < r.triesUsed ? 'used' : ''}"></span>`).join('')}
          </div>
        </div>
        <div class="ts-chips" id="chips-box"></div>
        <form class="ts-form" id="guess-form" autocomplete="off">
          <input class="ts-input" id="guess-input" type="text" autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" enterkeyhint="go" inputmode="text" placeholder="${canGuess ? 'Tape le pays…' : (needFlair > 0 ? `Pose ${needFlair} pièce${needFlair > 1 ? 's' : ''} d’abord` : 'Verrouillé (clique Au flair)')}" ${canGuess ? '' : 'disabled'} />
          <button class="ts-submit-btn" id="btn-submit" type="submit" ${canGuess ? '' : 'disabled'} aria-label="Valider">${ART.iconArrow()}</button>
        </form>
      </div>
    `;
  }

  function buildTrayBlock(r, placedCount, totalCount){
    if(r.revealed) return '';
    const activeTotal = r.puzzle.trayOrder.filter(p => !p.placed && !p.eliminated).length;
    const decoyCount = (r.puzzle.decoys || []).length;
    return `
      <div class="ts-tray-wrap ${r.trayColorUsed ? 'tray-color-on' : ''}">
        <div class="ts-tray-head">
          <span class="ts-tray-label" id="tray-count">${r.solved ? 'COMPLET' : `${activeTotal} PIÈCE${activeTotal > 1 ? 'S' : ''} EN BAC`}</span>
          <div style="display:flex;align-items:center;gap:10px">
            ${!r.solved ? `<button type="button" class="ts-shuffle-btn" id="btn-shuffle">${ART.iconShuffle()}<span>Mélanger</span></button>` : ''}
            ${!r.solved ? `<span class="ts-tray-tip">${r.trayColorUsed ? '' : 'couleur révélée sur le plateau / '}${r.puzzle.allowRotate ? 'glisse, clic ou [R]' : 'glisse ou clique'}</span>` : ''}
          </div>
        </div>
        ${r.solved ? `<div class="ts-tray-done">${ART.iconCheck()}<span>Complet${decoyCount ? ', intrus écartés' : ''}. Balance le pays.</span></div>` : `<div class="ts-tray" id="piece-tray"></div>`}
      </div>
    `;
  }

  function buildBoardBlock(r, m, chromeHtml, extraFrameCls){
    return `
      <div class="ts-board-zone ${r._entered ? '' : 'ts-board-enter'}">
        <div class="ts-board-frame ${extraFrameCls || ''}" id="board-frame">
          ${m.id === 'daily' ? `<span class="ts-tape tl" style="--t:#C9F25A"></span>` : ''}
          ${m.id === 'classic' ? `<span class="ts-ruler-top" aria-hidden="true"></span><span class="ts-ruler-left" aria-hidden="true"></span><span class="ts-tape tl" style="--t:#C9F25A"></span>` : ''}
          ${chromeHtml}
          <div class="ts-card ${r.solved && !r.revealed ? 'board-solved' : ''} ${r.judging ? 'ts-judging' : ''}" id="board-card">
            <canvas id="board-cv"></canvas>
            ${r.judging ? '<div class="ts-scan"></div>' : ''}
            ${r.revealed && r.seal ? `<div class="ts-seal">${r.seal}</div>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function buildCompanionBlock(r, m, roundSec){
    return `
      <div class="ts-companion ${r._entered ? '' : 'ts-pip-enter'}">
        <div class="ts-companion-dock"><button type="button" class="ts-companion-mascot" id="btn-pip-play" title="Clique Pip">${ART.pipPeek(r.mood)}</button></div>
        <div class="ts-companion-card">
          <div class="ts-level-line"><b>${esc(levelInfo(m.id, session.index).name)}</b><span>${esc(levelInfo(m.id, session.index).goal)}</span></div>
          <p class="ts-companion-msg" id="companion-msg">${esc(r.quip)}</p>
          <div class="ts-fever" aria-label="Jauge combo"><span id="fever-label">Combo ×${Math.max(1, session.combo)} · bonus à ×3</span><div class="ts-fever-track"><i id="fever-fill" style="width:${Math.min(100, Math.max(1, session.combo) / 3 * 100)}%"></i></div></div>
          <div class="ts-companion-stats">
            <div class="ts-mini-stat"><b id="combo-val">×${Math.max(1, session.combo)}</b><span>Combo</span></div>
            <div class="ts-mini-stat"><b id="round-time">${fmtSec(roundSec)}</b><span>Chrono</span></div>
            <div class="ts-mini-stat"><b>${session.results.filter(x => x.won).length}/${m.id === 'sprint' ? '∞' : m.rounds}</b><span>Score</span></div>
          </div>
        </div>
      </div>
    `;
  }

  // --- 3. ÉCRAN DE JEU : MÊME DESIGN ERGONOMIQUE SPRINT 90s POUR LES 4 MODES (FIXE 100dvh!) ---
  function renderPlay(){
    view = 'play';
    document.body.classList.add('ts-playing');
    freezeViewport(false);
    const r = session.round; const m = session.mode;
    const placedCount = r.puzzle.pieces.filter(p => p.placed).length;
    const totalCount = r.puzzle.pieces.length;
    const canGuess = r.solved || r.earlyGuess;
    const roundSec = r.revealed ? r.durationSec : Math.floor((Date.now() - r.startedAt) / 1000);
    const hookText = r.revealed ? r.verdict : canGuess ? 'Quel pays ?' : 'Assemble.';
    const scoreDisplay = session.totalScore;

    const squaresHtml = m.id === 'sprint'
      ? `<span class="ts-mode-badge" style="background:#C9F25A;color:#141414;border-color:#141414">${session.results.filter(x => x.won).length} OK</span>`
      : `<div class="ts-squares">${Array.from({ length: m.rounds }, (_, i) => {
          const past = session.results[i];
          return `<span class="ts-sq ${past ? (past.won ? 'done' : 'miss') : (i === session.index ? 'now' : '')}"></span>`;
        }).join('')}</div>`;

    const minFlair = getFlairMinPieces(m.id);
    const flairLocked = placedCount < minFlair;
    const toolsBtns = !r.revealed ? `
      ${!r.solved && r.puzzle.allowRotate ? `<button class="ts-tool-key" id="btn-rot-left" style="--k:#F3C969"><span class="lbl">${ART.iconRotate()}<span>Pivoter</span></span><em>R</em></button>` : ''}
      ${!r.solved ? `<button class="ts-tool-key" id="btn-hint" style="--k:#FAF6EE"><span class="lbl">${ART.iconPiece()}<span>Pièce</span></span><em>-${PENALTY.hintPiece}</em></button>` : ''}
      ${!r.solved && !r.trayColorUsed ? `<button class="ts-tool-key" id="btn-color" style="--k:#FF9E66" title="Afficher les vraies couleurs dans le bac"><span class="lbl">${ART.iconPalette()}<span>Couleur</span></span><em>-${PENALTY.colorReveal}</em></button>` : ''}
      ${!r.geoHintUsed ? `<button class="ts-tool-key" id="btn-geo" style="--k:#FAF6EE"><span class="lbl">${ART.iconCompass()}<span>Géo</span></span><em>-${PENALTY.geoHint}</em></button>` : ''}
      ${!r.solved && !r.earlyGuess ? `<button class="ts-tool-key flair" id="btn-early" ${flairLocked ? 'disabled' : ''} title="${flairLocked ? `Pose ${minFlair} vraies pièces pour débloquer` : 'Deviner plus tôt pour économiser le temps'}"><span class="lbl">${ART.iconBolt()}<span>Au flair</span></span><em>${flairLocked ? `${placedCount}/${minFlair}` : 'TÔT'}</em></button>` : ''}
      <button class="ts-tool-key giveup" id="btn-giveup"><span class="lbl">Passer</span><em>-${PENALTY.giveUp}</em></button>
    ` : '';

    let hudLeftHtml = '';
    let boardChromeHtml = '';
    let boardExtraCls = '';

    if(m.id === 'sprint'){
      hudLeftHtml = `
        <span class="ts-hud-big ${session.sprintLeft <= 15 ? 'urgent' : ''}" id="sprint-big-clock">${fmtSec(session.sprintLeft)}</span>
        <div class="ts-hud-meta">
          <span class="ts-mono ts-hud-kicker">${session.results.filter(x => x.won).length} TROUVÉS | COMBO ×${Math.max(1, session.combo)}</span>
          <div class="ts-hud-seg" id="seg-wrap">${segmentsHtml(session.totalScore)}</div>
        </div>
      `;
      boardChromeHtml = `<div class="ts-checkers" aria-hidden="true"></div>`;
    } else if(m.id === 'daily'){
      const editionStrip = Array.from({ length: 5 }, (_, i) => {
        const res = session.results[i];
        const cls = res ? (res.won ? 'done' : 'miss') : (i === session.index ? 'now' : '');
        const tag = res ? (res.loss === 0 ? '0' : `-${res.loss}`) : (i < 2 ? '3×2' : i < 4 ? '3×3' : '4×3');
        return `<span class="ts-ed-pill ${cls}">0${i + 1} <b>${tag}</b></span>`;
      }).join('');
      hudLeftHtml = `
        <div class="ts-edition-strip">${editionStrip}</div>
        <div class="ts-hud-seg" id="seg-wrap">${segmentsHtml(session.totalScore)}</div>
      `;
      boardChromeHtml = `<div class="ts-masthead"><span>Le Quotidien des Drapeaux</span><span>Édition ${shortDateFr(session.dateKey)}</span></div>`;
    } else if(m.id === 'classic'){
      hudLeftHtml = `
        <span class="ts-hud-big">${session.index + 1}/${m.rounds}</span>
        <div class="ts-hud-meta">
          <span class="ts-mono ts-hud-kicker">CLASSIQUE (${esc(session.regionLabel.toUpperCase())}), ${r.puzzle.cols}×${r.puzzle.rows}</span>
          <div class="ts-hud-seg" id="seg-wrap">${segmentsHtml(session.totalScore)}</div>
        </div>
      `;
      boardExtraCls = 'classic-ruler';
    } else {
      hudLeftHtml = `
        <span class="ts-hud-compass">${ART.compassRose()}</span>
        <div class="ts-hud-meta">
          <span class="ts-mono ts-hud-kicker">EXPERT, ${r.puzzle.cols}×${r.puzzle.rows} À 90°</span>
          <div class="ts-hud-seg" id="seg-wrap">${segmentsHtml(session.totalScore)}</div>
        </div>
      `;
      boardChromeHtml = `<div class="ts-masthead" style="border-bottom-color:rgba(244,239,230,0.28);color:#F4EFE6"><span>Planche astronomique (${r.puzzle.trayOrder.length} pièces)</span><span>N / S / E / O</span></div>`;
    }

    const bodyLayoutHtml = `
      <div class="ts-game-layout">
        <div class="ts-game-hud">
          <div class="ts-hud-left">${hudLeftHtml}</div>
          <div class="ts-tools row">${toolsBtns}</div>
        </div>

        <div class="ts-game-mid">
          ${buildBoardBlock(r, m, boardChromeHtml, boardExtraCls)}
          <div class="ts-game-side">
            <div class="ts-score-plaque">
              <h2 class="ts-hook">${hookText}</h2>
              <div class="ts-score-stub" id="score-stub"><span>sur ${START_POINTS}</span><b id="score-val">${scoreDisplay}</b></div>
            </div>
            ${buildAnswerBlock(r, m, placedCount, totalCount, canGuess)}
            ${buildCompanionBlock(r, m, roundSec)}
          </div>
        </div>

        ${buildTrayBlock(r, placedCount, totalCount)}
      </div>
    `;

    app.innerHTML = `
      <main class="ts-play-shell ts-fade-in" data-theme="${m.id}">
        <header class="ts-topbar">
          <button class="ts-logo-btn" id="btn-home" title="Retour au menu">${logoHtml()}</button>
          <div class="ts-top-right">
            ${window.TesseraPresence ? TesseraPresence.pillHtml() : ''}
            <span class="ts-mode-badge">${esc(m.title)}${m.id !== 'sprint' ? ` ${session.index + 1}/${m.rounds}` : ''}</span>
            ${squaresHtml}
            <span class="ts-clock-box ${m.id === 'sprint' && session.sprintLeft <= 15 ? 'urgent' : ''}" id="hud-clock">${fmtSec(m.id === 'sprint' ? session.sprintLeft : session.elapsedSec)}</span>
            <button class="ts-key sq" id="btn-mute" style="--k:#FAF6EE;--ki:#14171D" aria-pressed="${A.isMuted()}" title="Son">${ART.iconSound(A.isMuted())}</button>
          </div>
        </header>
        ${bodyLayoutHtml}
      </main>
    `;

    $('btn-home').onclick = () => { saveResume(); A.playClick(); transitionTo(renderHome, '#FAF6EE', true); };
    $('btn-mute').onclick = () => { A.toggleMute(); renderPlay(); };
    const pipPlay = $('btn-pip-play');
    if(pipPlay) pipPlay.onclick = () => boopPip(pipPlay, m.color, msg => { r.quip = msg; r.mood = 'wink'; updateCompanion(); });

    drawBoardAndTray();
    requestAnimationFrame(() => { fitMobileBoard(); drawBoardAndTray(); r._entered = true; });

    if(!r.revealed){
      const shuffleBtn = $('btn-shuffle');
      if(shuffleBtn) shuffleBtn.onclick = () => { r.puzzle.reshuffleTray(); r.quip = 'Allez, tout est rebattu.'; r.mood = 'idle'; A.playShuffle(); updateCompanion(); drawBoardAndTray(); saveResume(); };
      const hintBtn = $('btn-hint'); if(hintBtn) hintBtn.onclick = useHintPiece;
      const colorBtn = $('btn-color'); if(colorBtn) colorBtn.onclick = useColorReveal;
      const geoBtn = $('btn-geo'); if(geoBtn) geoBtn.onclick = useGeoHint;
      const rotLeftBtn = $('btn-rot-left'); if(rotLeftBtn) rotLeftBtn.onclick = rotateSelectedPiece;
      const earlyBtn = $('btn-early');
      if(earlyBtn) earlyBtn.onclick = () => {
        const minF = getFlairMinPieces(m.id);
        const curPlaced = r.puzzle.pieces.filter(p => p.placed).length;
        if(curPlaced < minF){
          r.mood = 'wink'; r.quip = `Pose d’abord ${minF} vraies pièces pour mériter Au flair.`;
          popToast(`${curPlaced}/${minF} PIÈCES`, true, earlyBtn); updateCompanion(); return;
        }
        r.earlyGuess = true; r.mood = 'hype';
        r.quip = 'Au flair ouvert : réponds vite pour sauver tes points de temps.';
        r.statusMsg = 'Mode Au flair actif, 3 essais'; A.playClick(); renderPlay(); saveResume();
        if(!isMobile()) setTimeout(() => { const inp = $('guess-input'); if(inp) inp.focus(); }, 40);
      };
      const giveBtn = $('btn-giveup'); if(giveBtn) giveBtn.onclick = () => { if(r.judging) return; A.playClick(); finishRound(false, true, r); };

      const inp = $('guess-input');
      if(inp && canGuess){
        inp.addEventListener('input', () => { A.playKeyTick(); updateAutocomplete(inp.value); });
        inp.addEventListener('keydown', e => {
          if(e.key === 'Tab'){
            const top = F.matchFlags(inp.value, 1)[0];
            if(top){ e.preventDefault(); inp.value = top.name; A.playClick(); updateAutocomplete(top.name); }
          }
        });
        $('guess-form').addEventListener('submit', e => { e.preventDefault(); submitGuess(inp.value); });
        if(!isMobile() && !isCoarse()) setTimeout(() => inp.focus(), 30);
      }
    } else {
      $('btn-next').onclick = () => { A.playClick(); nextRound(); };
    }
  }

  function updateCompanion(){
    const r = session.round;
    const msg = $('companion-msg'); if(msg) msg.textContent = r.quip;
    const cv = $('combo-val'); if(cv) cv.textContent = `×${Math.max(1, session.combo)}`;
    const nextStep = FEVER_STEPS.find(step => session.combo < step.combo);
    const feverLabel = $('fever-label');
    if(feverLabel) feverLabel.textContent = nextStep ? `Combo ×${Math.max(1, session.combo)} · bonus à ×${nextStep.combo}` : `Combo ×${session.combo} · Pip est en feu`;
    const feverFill = $('fever-fill');
    if(feverFill) feverFill.style.width = `${nextStep ? Math.min(100, session.combo / nextStep.combo * 100) : 100}%`;
    document.body.classList.toggle('ts-fever-on', session.combo >= 3);
    const btn = $('btn-pip-play'); if(btn) btn.innerHTML = ART.pipPeek(r.mood);
  }

  function computeTrayScale(tray, pz){
    const unplaced = pz.trayOrder.filter(p => !p.placed);
    const count = unplaced.length; if(!count) return 0.36;
    const sample = unplaced[0];
    const unitW = pz.allowRotate ? Math.max(sample.canvas.width, sample.canvas.height) : sample.canvas.width;
    const unitH = pz.allowRotate ? Math.max(sample.canvas.width, sample.canvas.height) : sample.canvas.height;
    const availW = (tray.clientWidth && tray.clientWidth > 120) ? tray.clientWidth : Math.min(window.innerWidth * 0.90, 1180);
    if(isMobile()){
      /* Le bac garde une hauteur stable d'une manche à l'autre : deux
         rangées sur les écrans courants, trois seulement quand la hauteur
         laisse déjà le plateau en pleine largeur. Sans ça, chaque manche
         plus fournie volait des pixels au plateau. */
      const vh = frozenVh || window.innerHeight;
      const rows = count > 12 && vh >= 810 ? 3 : 2;
      const cols = Math.ceil(count / rows);
      tray.style.setProperty('--tray-cols', String(cols));
      const cellW = availW / cols;
      const trayBudget = Math.max(116, Math.min(188, vh * 0.20));
      const cellH = Math.max(36, (trayBudget - 42) / rows);
      return Math.max(0.06, Math.min(0.24, (cellW - 5) / unitW, cellH / unitH));
    }
    const rows = window.innerWidth >= 960 ? 1 : (count <= 4 ? 1 : 2);
    const cols = Math.ceil(count / rows);
    const vh = frozenVh || window.innerHeight;
    const maxTrayH = window.innerWidth >= 960 ? 108 : Math.max(84, Math.min(134, vh * 0.16));
    const byW = (availW - 12 * Math.max(0, cols - 1) - 10) / (cols * unitW);
    const byH = (maxTrayH - 10 * Math.max(0, rows - 1) - 4) / (rows * unitH);
    return Math.max(isMobile() ? 0.07 : 0.18, Math.min(isMobile() ? 0.175 : 0.37, byW, byH));
  }

  function drawBoardAndTray(){
    const r = session.round; const pz = r.puzzle;
    const boardCv = $('board-cv'); if(!boardCv) return;
    const theme = session.mode.id;

    const renderLoop = () => {
      if(!$('board-cv') || !session || session.round !== r) return;
      pz.renderBoard(boardCv, { revealed: r.revealed, solved: r.solved, hoverCell: r.hoverCell, theme });
      if(pz.hasFlashes()) requestAnimationFrame(renderLoop);
    };
    renderLoop();

    boardCv.onclick = e => {
      if(r.revealed || r.solved || r.selectedId === null) return;
      const rect = boardCv.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * pz.BW;
      const cy = ((e.clientY - rect.top) / rect.height) * pz.BH;
      const cell = pz.cellAtCanvasPos(cx, cy);
      if(cell) attemptPlacePiece(r.selectedId, cell.row, cell.col);
    };

    const tray = $('piece-tray'); if(!tray) return;
    tray.innerHTML = '';
    const thumbScale = computeTrayScale(tray, pz);

    let pieceIdx = 0;
    for(const piece of pz.trayOrder){
      if(piece.placed) continue;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pz-piece' + (!r._entered && isMobile() ? ' ts-piece-enter' : '') + (piece.eliminated ? ' decoy-elim' : '') + (r.selectedId === piece.id ? ' selected' : '');
      btn.style.setProperty('--pi', String(pieceIdx++));
      btn.dataset.pieceId = String(piece.id);
      btn.setAttribute('aria-label', piece.eliminated ? `Fausse pièce écartée` : 'Pièce du bac, glisser ou toucher puis toucher une case');
      btn.style.setProperty('--scatter', (piece.scatterDeg || 0) + 'deg');
      btn.disabled = !!piece.eliminated;
      btn.title = piece.eliminated
        ? `Fausse pièce écartée : ${safeDecoyLabel(piece)}`
        : (pz.allowRotate ? 'Glisser sur le plateau (clic droit pour tourner)' : 'Glisser ou cliquer pour placer');

      const pc = document.createElement('canvas'); pc.width = piece.canvas.width; pc.height = piece.canvas.height;
      const ctx = pc.getContext('2d');
      ctx.save(); ctx.translate(pc.width / 2, pc.height / 2); ctx.rotate(piece.rot * (Math.PI / 2));
      ctx.drawImage(piece.canvas, -pc.width / 2, -pc.height / 2); ctx.restore();
      pc.style.width = Math.round(piece.canvas.width * thumbScale) + 'px';
      pc.style.height = Math.round(piece.canvas.height * thumbScale) + 'px';
      btn.appendChild(pc);

      if(piece.eliminated){
        const stamp = document.createElement('span');
        stamp.className = 'pz-decoy-stamp';
        stamp.textContent = piece.decoyStamp || 'INTRUS';
        btn.appendChild(stamp);
        tray.appendChild(btn);
        continue;
      }

      btn.addEventListener('contextmenu', ev => {
        ev.preventDefault(); if(!pz.allowRotate) return;
        piece.rot = (piece.rot + 1) % 4; r.selectedId = piece.id; A.playRotate(); drawBoardAndTray(); saveResume();
      });

      btn.addEventListener('pointerdown', ev => {
        if(ev.button === 2) return; ev.preventDefault();
        const startX = ev.clientX, startY = ev.clientY;
        const coarse = isCoarse() || ev.pointerType === 'touch';
        let dragging = false, ghost = null, lastX = startX, lastT = performance.now(), tilt = 0, ghostW = 0, ghostH = 0;
        try { btn.setPointerCapture(ev.pointerId); } catch(e){}
        const ghostCenter = pt => ({
          x: pt.clientX,
          y: coarse ? pt.clientY - ghostH * 0.72 - 16 : pt.clientY
        });
        const cellFromCenter = c => {
          const rect = boardCv.getBoundingClientRect();
          if(c.x < rect.left - 22 || c.x > rect.right + 22 || c.y < rect.top - 22 || c.y > rect.bottom + 22) return null;
          const cx = Math.max(1, Math.min(pz.BW - 1, ((c.x - rect.left) / rect.width) * pz.BW));
          const cy = Math.max(1, Math.min(pz.BH - 1, ((c.y - rect.top) / rect.height) * pz.BH));
          return pz.cellAtCanvasPos(cx, cy);
        };
        const returnGhost = done => {
          if(!ghost || mqReduced.matches){ if(ghost) ghost.remove(); done(); return; }
          const from = ghost.getBoundingClientRect();
          const to = btn.getBoundingClientRect();
          const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
          const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
          const anim = ghost.animate([
            { transform: `translate(-50%,-50%) rotate(${tilt}deg) scale(1.08)`, opacity: 1 },
            { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.55 - 34}px)) rotate(${-tilt * 1.4}deg) scale(1.02)`, opacity: 1, offset: 0.55 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${piece.scatterDeg || 0}deg) scale(.72)`, opacity: .25 }
          ], { duration: 330, easing: 'cubic-bezier(.2,1.35,.3,1)' });
          anim.onfinish = () => { if(ghost) ghost.remove(); done(); };
          anim.oncancel = () => { if(ghost) ghost.remove(); done(); };
        };
        const onMove = mv => {
          if(mv.pointerId !== ev.pointerId) return;
          const dist = Math.hypot(mv.clientX - startX, mv.clientY - startY);
          if(!dragging && dist > (coarse ? 8 : 6)){
            dragging = true; r.selectedId = piece.id; A.playPick(); buzz(8);
            btn.classList.add('ts-drag-source'); document.body.classList.add('ts-dragging');
            ghost = document.createElement('canvas'); ghost.className = 'pz-drag-ghost' + (r.trayColorUsed ? ' tray-color-on' : '');
            ghost.width = piece.canvas.width; ghost.height = piece.canvas.height;
            const gctx = ghost.getContext('2d');
            gctx.save(); gctx.translate(ghost.width / 2, ghost.height / 2); gctx.rotate(piece.rot * (Math.PI / 2));
            gctx.drawImage(piece.canvas, -ghost.width / 2, -ghost.height / 2); gctx.restore();
            const rect = boardCv.getBoundingClientRect(); const scaleOnBoard = rect.width / pz.BW;
            ghostW = Math.round(piece.canvas.width * scaleOnBoard);
            ghostH = Math.round(piece.canvas.height * scaleOnBoard);
            ghost.style.width = ghostW + 'px'; ghost.style.height = ghostH + 'px';
            document.body.appendChild(ghost);
          }
          if(dragging && ghost){
            const now = performance.now();
            const vx = (mv.clientX - lastX) / Math.max(1, now - lastT);
            lastX = mv.clientX; lastT = now;
            tilt = Math.max(-11, Math.min(11, tilt * 0.72 + vx * 9));
            let c = ghostCenter(mv);
            const cell = cellFromCenter(c);
            const prevCell = r.hoverCell;
            r.hoverCell = cell;
            let magnet = false;
            if(cell && coarse){
              const rect = boardCv.getBoundingClientRect();
              const cellCx = rect.left + ((cell.col + 0.5) / pz.cols) * rect.width;
              const cellCy = rect.top + ((cell.row + 0.5) / pz.rows) * rect.height;
              if(Math.hypot(c.x - cellCx, c.y - cellCy) < 34){
                c = { x: c.x + (cellCx - c.x) * 0.55, y: c.y + (cellCy - c.y) * 0.55 };
                magnet = true;
              }
            }
            ghost.classList.toggle('ts-ghost-magnet', magnet);
            ghost.style.left = c.x + 'px'; ghost.style.top = c.y + 'px';
            ghost.style.setProperty('--drag-rot', tilt.toFixed(1) + 'deg');
            if(!prevCell || !cell || prevCell.row !== cell.row || prevCell.col !== cell.col){
              if(cell && coarse) buzz(5);
              pz.renderBoard(boardCv, { revealed: r.revealed, solved: r.solved, hoverCell: r.hoverCell, theme });
            }
          }
        };
        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          btn.classList.remove('ts-drag-source');
          document.body.classList.remove('ts-dragging');
        };
        const onUp = up => {
          if(up.pointerId !== ev.pointerId) return;
          cleanup();
          if(!dragging){
            const now = Date.now();
            const doubleTap = coarse && lastTapPiece.id === piece.id && now - lastTapPiece.at < 380;
            lastTapPiece = { id: piece.id, at: now };
            if(pz.allowRotate && (doubleTap || (!coarse && r.selectedId === piece.id))){
              piece.rot = (piece.rot + 1) % 4; r.selectedId = piece.id; A.playRotate(); buzz(10);
            } else if(r.selectedId === piece.id && coarse && !pz.allowRotate){
              r.selectedId = null; A.playClick();
            } else { r.selectedId = piece.id; A.playPick(); buzz(8); }
            drawBoardAndTray(); saveResume(); return;
          }
          const c = ghostCenter(up);
          const cell = cellFromCenter(c);
          r.hoverCell = null;
          const trayRect = tray.getBoundingClientRect();
          const overTray = up.clientX >= trayRect.left - 10 && up.clientX <= trayRect.right + 10 &&
                           up.clientY >= trayRect.top - 14 && up.clientY <= trayRect.bottom + 14;
          if(!cell || overTray){
            /* Repose dans le bac : annulation douce, zéro pénalité. */
            returnGhost(() => { ghost = null; pz.renderBoard(boardCv, { revealed: r.revealed, solved: r.solved, hoverCell: null, theme }); drawBoardAndTray(); });
            return;
          }
          const willFail = piece.isDecoy || piece.row !== cell.row || piece.col !== cell.col || piece.rot !== 0;
          if(willFail && coarse){
            returnGhost(() => { ghost = null; attemptPlacePiece(piece.id, cell.row, cell.col); });
          } else {
            if(ghost){ ghost.remove(); ghost = null; }
            attemptPlacePiece(piece.id, cell.row, cell.col);
          }
        };
        window.addEventListener('pointermove', onMove, { passive: false });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
      tray.appendChild(btn);
    }
  }

  function rotateSelectedPiece(){
    if(!session || !session.round) return;
    const r = session.round;
    if(!r.puzzle.allowRotate || r.solved || r.revealed) return;
    let piece = r.puzzle.trayOrder.find(p => p.id === r.selectedId && !p.placed && !p.eliminated);
    if(!piece) piece = r.puzzle.trayOrder.find(p => !p.placed && !p.eliminated);
    if(!piece) return;
    r.selectedId = piece.id; piece.rot = (piece.rot + 1) % 4; A.playRotate(); buzz(10); drawBoardAndTray(); saveResume();
  }

  function kickBoard(cls){
    const frame = $('board-frame'); if(!frame) return;
    frame.classList.remove('ts-kick', 'ts-shake-board'); void frame.offsetWidth; frame.classList.add(cls);
  }

  function attemptPlacePiece(pieceId, row, col){
    const r = session.round; const pz = r.puzzle;
    const piece = pz.trayOrder.find(p => p.id === pieceId);
    if(!piece || piece.placed || piece.eliminated) return;
    const boardEl = $('board-card');

    if(piece.isDecoy){
      piece.eliminated = true; r.selectedId = null; r.hoverCell = null;
      r.decoysCaught++; session.combo = 0;
      deductPoints(PENALTY.decoyDrop);
      buzz([22, 36, 22]); A.playWrongDrop(); kickBoard('ts-shake-board');
      r.mood = 'wink';
      r.quip = piece.isForged
        ? `Piège ! C’était ${safeDecoyLabel(piece)}.`
        : `Piège ! ${safeDecoyLabel(piece)} s’était glissée dans le bac.`;
      r.statusMsg = `${piece.decoyStamp || 'INTRUS'} écartée (-${PENALTY.decoyDrop} pts)`;
      popToast(`${piece.decoyStamp || 'INTRUS'} -${PENALTY.decoyDrop}`, true, boardEl);
      updatePlayInPlace(); return;
    }

    if(piece.row === row && piece.col === col){
      if(piece.rot !== 0){
        A.playWrongDrop(); kickBoard('ts-shake-board');
        r.mood = 'wrong'; r.quip = 'Bonne case. Tourne-la avec [R].'; r.statusMsg = 'Tourne la pièce [R]';
        popToast('TOURNE [R]', true, boardEl); updateCompanion();
        const st = $('status-msg'); if(st) st.textContent = r.statusMsg; return;
      }
      piece.placed = true; r.selectedId = null; r.hoverCell = null;
      pz.addSnapFlash(row, col); kickBoard('ts-kick');
      if(boardEl){
        const br = boardEl.getBoundingClientRect();
        const px = br.left + ((col + 0.5) / pz.cols) * br.width;
        const py = br.top + ((row + 0.5) / pz.rows) * br.height;
        spawnRing(px, py, session.combo >= 2 ? '#C9F25A' : session.mode.color);
        spawnBurstAt(px, py, session.mode.color, 12);
      }
      session.combo++; session.bestCombo = Math.max(session.bestCombo, session.combo);
      const placedCount = pz.pieces.filter(p => p.placed).length;
      const feverStep = FEVER_STEPS.find(step => step.combo === session.combo && !(r.feverClaimed || []).includes(step.combo));
      if(feverStep){
        r.feverClaimed = [...(r.feverClaimed || []), feverStep.combo];
        const bonus = feverStep.points * (session.mode.id === 'expert' ? 2 : 1);
        r.mood = 'hype'; r.quip = `${feverStep.label} ! Combo ×${session.combo}, Pip te rend des points.`;
        if(A.playFever) A.playFever(session.combo);
        setTimeout(() => awardPoints(bonus, feverStep.label, boardEl), 120);
        if(session.mode.id === 'sprint') setTimeout(() => addSprintTime(2, 'COMBO', boardEl), 360);
      } else if(placedCount === pz.pieces.length - 1){
        r.mood = 'hype'; r.quip = 'Plus qu’une pièce. Respire, vise, claque.'; popToast('PLUS QU’UNE', false, boardEl);
      } else if(placedCount === getFlairMinPieces(session.mode.id) && !r.flairAnnounced && placedCount < pz.pieces.length){
        r.flairAnnounced = true; r.mood = 'wink'; r.quip = 'Au flair débloqué. Tu peux bluffer maintenant.'; popToast('AU FLAIR OUVERT', false, boardEl);
      } else if(session.combo >= 3){ r.mood = 'hype'; r.quip = `Combo ×${session.combo}. Ne casse pas la chaîne.`; popToast(`COMBO ×${session.combo}`, false, boardEl); }
      else { r.mood = 'win'; r.quip = pick(PIP_GOOD); popToast('CLIP', false, boardEl); }
      buzz(session.combo >= 3 ? [14, 28, 14] : 14); A.playSnap(placedCount / pz.pieces.length, session.combo);
      if(placedCount === pz.pieces.length){
        const decoyList = pz.decoys || [];
        decoyList.forEach(d => { d.eliminated = true; });
        r.solved = true; r.mood = 'hype';
        r.quip = decoyList.length
          ? 'Bouclé ! Les intrus sont écartés. Balance le pays.'
          : 'Bouclé. Balance le pays.';
        r.statusMsg = 'Tape le pays, 3 essais';
        A.playPuzzleComplete();
        const prevInput = $('guess-input') ? $('guess-input').value : '';
        renderPlay();
        if(prevInput && $('guess-input')){ $('guess-input').value = prevInput; updateAutocomplete(prevInput); }
      } else { r.statusMsg = ''; updatePlayInPlace(); }
    } else {
      session.combo = 0; r.wrongDrops++;
      deductPoints(PENALTY.wrongDrop);
      buzz([18, 30, 18]); A.playWrongDrop(); kickBoard('ts-shake-board');
      r.mood = 'wrong'; r.quip = pick(PIP_BAD); popToast(`-${PENALTY.wrongDrop}`, true, boardEl);
      r.statusMsg = `Mauvaise case (-${PENALTY.wrongDrop} pts), combo à 0`;
      updatePlayInPlace();
    }
  }

  function updatePlayInPlace(){
    const r = session.round;
    const placedCount = r.puzzle.pieces.filter(p => p.placed).length;
    const activeTotal = r.puzzle.trayOrder.filter(p => !p.placed && !p.eliminated).length;
    const headCount = $('tray-count'); if(headCount) headCount.textContent = `${activeTotal} PIÈCE${activeTotal > 1 ? 'S' : ''} EN BAC`;
    const scEl = $('score-val'); if(scEl) scEl.textContent = String(session.totalScore);
    const seg = $('seg-wrap'); if(seg) seg.innerHTML = segmentsHtml(session.totalScore);
    const minF = getFlairMinPieces(session.mode.id);
    const needF = Math.max(0, minF - placedCount);
    const st = $('status-msg');
    if(st) st.textContent = r.statusMsg || (r.earlyGuess ? 'Mode Au flair actif, 3 essais' : (needF > 0 ? `Pose ${needF} vraie${needF > 1 ? 's' : ''} pièce${needF > 1 ? 's' : ''} pour débloquer Au flair` : 'Finis ou tente Au flair'));
    const inp = $('guess-input');
    if(inp && !r.earlyGuess && !r.solved) inp.placeholder = needF > 0 ? `Pose ${needF} pièce${needF > 1 ? 's' : ''} d’abord` : 'Verrouillé (clique Au flair)';
    const earlyBtn = $('btn-early');
    if(earlyBtn){
      const locked = placedCount < minF;
      earlyBtn.disabled = locked;
      earlyBtn.title = locked ? `Pose ${minF} vraies pièces pour débloquer` : 'Deviner plus tôt pour économiser le temps';
      const em = earlyBtn.querySelector('em');
      if(em) em.textContent = locked ? `${placedCount}/${minF}` : 'TÔT';
    }
    updateCompanion(); drawBoardAndTray(); requestAnimationFrame(fitMobileBoard); saveResume();
  }

  function useHintPiece(){
    const r = session.round; if(r.solved || r.revealed) return;
    const remaining = r.puzzle.trayOrder.filter(p => !p.placed && !p.isDecoy); if(!remaining.length) return;
    const p = remaining[0]; p.rot = 0; p.placed = true;
    r.hintCount++; session.combo = 0; deductPoints(PENALTY.hintPiece);
    r.mood = 'idle'; r.quip = `Cadeau (-${PENALTY.hintPiece}). C’est une vraie pièce.`;
    r.puzzle.addSnapFlash(p.row, p.col); kickBoard('ts-kick'); A.playSnap(0.8, 0);
    const placedCount = r.puzzle.pieces.filter(x => x.placed).length; r.statusMsg = `1 vraie pièce posée (-${PENALTY.hintPiece})`;
    if(placedCount === r.puzzle.pieces.length){
      (r.puzzle.decoys || []).forEach(d => { d.eliminated = true; });
      r.solved = true; r.quip = 'Complet. Balance le pays.'; A.playPuzzleComplete(); renderPlay();
    } else updatePlayInPlace();
    saveResume();
  }

  function useColorReveal(){
    const r = session.round; if(r.solved || r.revealed || r.trayColorUsed) return;
    r.trayColorUsed = true; deductPoints(PENALTY.colorReveal);
    r.mood = 'wink'; r.quip = `Couleurs sorties (-${PENALTY.colorReveal}). Tricheur assumé.`; r.statusMsg = `Pièces colorées (-${PENALTY.colorReveal} pts)`;
    A.playPaperFlip();
    const prevInput = $('guess-input') ? $('guess-input').value : '';
    renderPlay();
    popToast(`COULEURS -${PENALTY.colorReveal}`, false, $('piece-tray') || $('board-card'));
    if(prevInput && $('guess-input')){ $('guess-input').value = prevInput; updateAutocomplete(prevInput); }
  }

  function useGeoHint(){
    const r = session.round; if(r.geoHintUsed || r.revealed) return;
    r.geoHintUsed = true; deductPoints(PENALTY.geoHint);
    r.mood = 'wink'; r.quip = `Piste : c’est en ${r.flag.region}.`; r.statusMsg = `Indice géo ouvert (-${PENALTY.geoHint})`;
    A.playPaperFlip();
    const prevInput = $('guess-input') ? $('guess-input').value : '';
    renderPlay();
    if(prevInput && $('guess-input')){ $('guess-input').value = prevInput; updateAutocomplete(prevInput); }
  }

  function updateAutocomplete(val){
    const box = $('chips-box'); if(!box) return;
    const matches = F.matchFlags(val, 4); box.innerHTML = '';
    matches.forEach(flag => {
      const chip = document.createElement('button'); chip.type = 'button'; chip.className = 'ts-chip'; chip.textContent = flag.name;
      chip.onclick = () => { A.playClick(); submitGuess(flag.name); }; box.appendChild(chip);
    });
  }

  function submitGuess(rawInput){
    const r = session.round; if(r.revealed || r.judging) return;
    const trimmed = (rawInput || '').trim(); if(!trimmed) return;
    let candidate = trimmed; const matches = F.matchFlags(trimmed, 4);
    if(!F.isGuessCorrect(r.flag, candidate) && F.norm(trimmed).length >= 3 && matches.length === 1) candidate = matches[0].name;
    if(F.isGuessCorrect(r.flag, candidate)){
      r.judging = true; r.mood = 'hype'; r.quip = 'Attends voir…'; A.playClick(); renderPlay();
      const targetRound = r;
      if(judgeTimer) clearTimeout(judgeTimer);
      judgeTimer = setTimeout(() => { judgeTimer = null; finishRound(true, false, targetRound); }, 480);
    } else {
      r.triesUsed++; session.combo = 0; buzz([20, 34, 20]); A.playWrongGuess(); kickBoard('ts-shake-board');
      deductPoints(PENALTY.wrongGuess);
      if(r.triesUsed >= 3){ finishRound(false, false, r); return; }
      const guessedFlag = F.matchFlags(candidate, 1)[0];
      const pairJoke = guessedFlag ? CONFUSION_JOKES[`${r.flag.code}|${guessedFlag.code}`] : '';
      r.mood = 'wrong';
      r.quip = pairJoke || `Pas ${trimmed}. Un petit indice géo ?`;
      r.statusMsg = `Raté (-${PENALTY.wrongGuess}), essai ${r.triesUsed}/3`;
      renderPlay();
      const form = $('guess-form'); if(form) form.classList.add('shake');
      const inp = $('guess-input'); if(inp){ inp.value = ''; inp.focus(); }
    }
  }

  function finishRound(won, gaveUp, targetRound){
    if(!session || view !== 'play') return;
    const r = session.round;
    if((targetRound && r !== targetRound) || r.revealed) return;
    if(judgeTimer){ clearTimeout(judgeTimer); judgeTimer = null; }
    r.judging = false; r.revealed = true; r.won = won;
    r.durationSec = Math.max(1, Math.floor((Date.now() - r.startedAt) / 1000));
    if(!won){
      deductPoints(gaveUp ? PENALTY.giveUp : PENALTY.roundFail);
      session.combo = 0; r.mood = 'lose';
      r.quip = gaveUp ? `Passé (-${PENALTY.giveUp}). On passe à la suivante.` : `Raté 3/3 (-${r.roundLoss} sur ce drapeau).`;
      r.verdict = gaveUp ? 'Passé' : 'Raté 3/3'; r.seal = gaveUp ? 'PASSÉ' : 'RATÉ';
      A.playGiveUp();
      saveStore();
    } else {
      r.mood = 'win';
      if(!STORE.discovered.includes(r.flag.code)) STORE.discovered.push(r.flag.code);
      unlockBadge('first');
      if(STORE.discovered.length >= 10) unlockBadge('explorer');
      if(session.bestCombo >= 3) unlockBadge('combo');
      if(!r.solved){ unlockBadge('flair'); r.verdict = 'Au flair !'; r.seal = 'AU FLAIR'; r.quip = r.roundLoss === 0 ? 'Propre et rapide, zéro perte.' : 'Bien senti, temps économisé.'; }
      else if(r.roundLoss === 0){ r.verdict = 'Chapeau !'; r.seal = 'SANS FAUTE'; r.quip = 'Aucune perte. Chirurgical.'; }
      else if(r.roundLoss <= 20){ r.verdict = 'Bien vu !'; r.seal = 'BRAVO'; r.quip = 'Joli coup d’œil.'; }
      else { r.verdict = 'Dans la boîte.'; r.seal = 'VALIDÉ'; r.quip = 'Un timbre de plus dans le carnet.'; }
      saveStore(); buzz([18, 42, 18, 42, 28]); A.playReveal(r.roundLoss === 0);
      spawnBurstAt(window.innerWidth * 0.45, window.innerHeight * 0.42, session.mode.color, 42); flashScreen();
      setTimeout(() => spawnBurstAt(window.innerWidth * 0.62, window.innerHeight * 0.34, '#C9F25A', 24), 180);
    }
    session.results.push({
      flag: r.flag,
      score: Math.max(0, 100 - r.roundLoss),
      loss: r.roundLoss, timeLoss: r.timeLoss,
      won, early: !r.solved && won, hints: r.hintCount, geoHint: r.geoHintUsed, colorUsed: r.trayColorUsed, sec: r.durationSec
    });
    renderPlay(); if(won) kickBoard('ts-kick');
    if(won && session.mode.id === 'sprint') setTimeout(() => addSprintTime(r.solved ? 6 : 9, r.solved ? 'DRAPEAU' : 'AU FLAIR', $('board-card')), 260);
    saveResume();
  }

  function nextRound(){
    if(!session) return;
    if(session.mode.id === 'sprint'){
      if(session.sprintLeft <= 0){ transitionTo(finishSession, session.mode.color); return; }
      loadRound(session.index + 1); return;
    }
    if(session.index + 1 < session.mode.rounds) loadRound(session.index + 1);
    else transitionTo(finishSession, session.mode.color);
  }

  function flashScreen(){ const f = document.createElement('div'); f.className = 'ts-flash'; fxRoot.appendChild(f); setTimeout(() => f.remove(), 400); }

  // --- 4. RÉSULTAT THÉMATIQUE (PIP-PEEK BANGER!) ---
  function finishSession(){
    stopClock(); view = 'result'; clearResume();
    document.body.classList.remove('ts-playing', 'ts-kb'); kbOpen = false;
    const m = session.mode;
    const total = session.totalScore;
    const totalLost = START_POINTS - total;
    const maxScore = START_POINTS;
    const wonCount = session.results.filter(x => x.won).length;
    const flairCount = session.results.filter(x => x.early).length;
    const prevBest = m.id === 'sprint' ? (STORE.stats.sprintBest || 0) : (STORE.stats.bestScore || 0);
    const goalLine = prevBest > 0 && total > prevBest
      ? `Nouveau record. Pip demande une revanche immédiate.`
      : prevBest > 0
        ? `Plus que ${prevBest - total + 1} pts pour battre ton record de ${prevBest}.`
        : wonCount === session.results.length
          ? `Série parfaite. La prochaine, Pip corse le bac.`
          : `Encore une série et Pip oublie les ratés.`;

    STORE.stats.played++;
    if(wonCount === session.results.length && wonCount > 0){
      STORE.stats.won++; STORE.stats.streak++;
      STORE.stats.bestStreak = Math.max(STORE.stats.bestStreak, STORE.stats.streak);
      if(m.id !== 'sprint') unlockBadge('perfect');
      if(m.id === 'expert') unlockBadge('expert');
    } else if(m.id !== 'sprint'){ STORE.stats.streak = 0; }
    STORE.stats.bestCombo = Math.max(STORE.stats.bestCombo || 0, session.bestCombo);
    if(m.id !== 'sprint') STORE.stats.bestScore = Math.max(STORE.stats.bestScore, total);
    else STORE.stats.sprintBest = Math.max(STORE.stats.sprintBest, total);
    if(m.id === 'daily'){
      const prev = STORE.daily[session.dateKey];
      if(!prev || total >= prev.total){
        STORE.daily[session.dateKey] = { total, results: session.results.map(r => ({ code: r.flag.code, name: r.flag.name, score: r.score, loss: r.loss, early: r.early })) };
      }
    }
    saveStore();

    const folioRows = session.results.length ? session.results.map((r, i) => {
      const pct = Math.max(r.won ? 10 : 0, Math.min(100, 100 - (r.loss || 0)));
      const tag = !r.won ? 'raté' : r.early ? 'au flair' : r.loss === 0 ? 'sans faute' : r.colorUsed ? 'couleur' : r.geoHint ? 'géo' : r.hints ? `indice ×${r.hints}` : 'validé';
      const lossTxt = (r.loss || 0) === 0 ? '0' : `-${r.loss}`;
      return `
        <li style="--i:${i}; --fan:${(i - (session.results.length - 1) / 2) * 1.15}deg; --m:${scoreColor(r.won ? Math.max(10, 100 - (r.loss || 0)) : 0)}">
          <div class="ts-folio-flag"><canvas width="120" height="80" data-folio-idx="${i}"></canvas></div>
          <div class="ts-folio-info">
            <span class="ts-folio-name">${esc(r.flag.name)} <span class="ts-mono" style="opacity:0.6;font-size:11px">(${fmtSec(r.sec)})</span></span>
            <div class="ts-folio-bar"><i style="width:${pct}%"></i></div>
          </div>
          <div class="ts-folio-score"><b>${lossTxt}</b><span>${tag}</span></div>
        </li>
      `;
    }).join('') : `<li style="grid-template-columns:1fr;text-align:center;padding:18px"><span style="font-weight:700">Aucun drapeau bouclé à temps. Le chrono t’a mangé tout cru.</span></li>`;

    app.innerHTML = `
      <main class="ts-result-shell ts-fade-in" data-theme="${m.id}">
        <header class="ts-topbar">
          <button class="ts-logo-btn" id="btn-home">${logoHtml()}</button>
          <div class="ts-top-right">
            ${window.TesseraPresence ? TesseraPresence.pillHtml() : ''}
            <button class="ts-key" id="btn-stats" style="--k:#C9F25A;--ki:#14171D">${ART.iconStats()}<span class="ktxt">Carnet</span></button>
            <button class="ts-key" id="btn-archive" style="--k:#FF5A36;--ki:#FAF6EE">${ART.iconArchive()}<span class="ktxt">Kiosque</span></button>
            <button class="ts-key sq" id="btn-mute" style="--k:#FAF6EE;--ki:#14171D" aria-pressed="${A.isMuted()}" title="Son">${ART.iconSound(A.isMuted())}</button>
          </div>
        </header>

        <div class="ts-res-split">
          <section class="ts-res-left">
            <button type="button" class="ts-res-pip" id="btn-pip-res" title="Clique Pip">${ART.pipPeek(wonCount === session.results.length ? 'hype' : 'idle')}</button>
            <p class="ts-res-total" id="res-total">0</p>
            <div class="ts-rank-stamp">${esc(getResultRank(m.id, wonCount, session.results.length, maxScore, total))}</div>
            <div class="ts-res-cap">sur ${maxScore}, ${esc(m.title)}</div>
            <p class="ts-res-goal">${esc(goalLine)}</p>
            <div class="ts-res-receipt">
              <div class="ts-receipt-cell"><b>${wonCount}/${session.results.length}</b><span>Trouvés</span></div>
              <div class="ts-receipt-cell"><b>${totalLost === 0 ? '0' : '-' + totalLost}</b><span>Perdus</span></div>
              <div class="ts-receipt-cell"><b>${fmtSec(session.elapsedSec)}</b><span>Temps</span></div>
            </div>
            <div class="ts-res-actions">
              <button class="ts-cta" style="flex:1;--cta-bg:var(--pm-lime);--cta-ink:#14171D;--cta-dot:#14171D;--cta-sh:var(--pm-accent)" id="btn-share">
                <span>Partager</span>
                <span class="ts-cta-dot" style="color:var(--pm-lime)">${ART.iconArrow()}</span>
              </button>
              <button class="ts-key" id="btn-copy" style="--k:#FAF6EE;--ki:#14171D;height:50px;padding:0 16px">Copier</button>
            </div>
            <div style="display:flex;gap:10px;align-items:center">
              <button class="ts-cta" id="btn-again" style="--cta-bg:var(--pm-accent);--cta-ink:var(--pm-accent-ink);--cta-dot:#14171D;--cta-sh:#14171D"><span>${m.id === 'daily' ? 'Continuer en Classique' : 'Encore une série'}</span><span class="ts-cta-dot" style="color:var(--pm-lime)">${ART.iconArrow()}</span></button>
              <button class="ts-key" id="btn-back" style="--k:#FAF6EE;--ki:#14171D">Accueil</button>
            </div>
          </section>

          <section class="ts-res-right">
            <div class="ts-res-list-head"><h2 class="ts-res-list-title">Tes drapeaux</h2><span class="ts-mode-badge">${flairCount > 0 ? `${flairCount} au flair` : `${STORE.discovered.length}/${F.ALL.length} vus`}</span></div>
            <ul class="ts-folio-list">${folioRows}</ul>
          </section>
        </div>
      </main>
    `;

    app.querySelectorAll('canvas[data-folio-idx]').forEach(cv => {
      const idx = Number(cv.getAttribute('data-folio-idx'));
      const item = session.results[idx];
      if(item) cv.getContext('2d').drawImage(F.renderToCanvas(item.flag, cv.width, cv.height), 0, 0);
    });

    const pipRes = $('btn-pip-res'); if(pipRes) pipRes.onclick = () => boopPip(pipRes, m.color);
    const el = $('res-total'); let cur = 0; const step = Math.max(1, Math.ceil(total / 26));
    if(resTimer) clearInterval(resTimer);
    resTimer = setInterval(() => {
      cur = Math.min(total, cur + step);
      if(el) el.textContent = String(cur);
      if(cur >= total || view !== 'result'){ clearInterval(resTimer); resTimer = null; }
    }, 22);

    const shareText = buildShareText(m, total, maxScore, session.results);
    $('btn-home').onclick = () => { A.playClick(); transitionTo(renderHome, '#FAF6EE', true); };
    $('btn-back').onclick = () => { A.playClick(); transitionTo(renderHome, '#FAF6EE', true); };
    $('btn-stats').onclick = () => { A.playPaperFlip(); openStatsSheet(); };
    $('btn-archive').onclick = () => { A.playPaperFlip(); openArchiveSheet(); };
    $('btn-mute').onclick = () => { A.toggleMute(); renderResultQuiet(); };
    $('btn-copy').onclick = () => { A.playClick(); copyText(shareText, $('btn-copy')); };
    $('btn-share').onclick = () => { A.playPaperFlip(); openShareSheet(shareText, m.color); };
    $('btn-again').onclick = () => { A.playClick(); transitionTo(() => startMode(m.id === 'daily' ? 'classic' : m.id, todayUTC()), m.color); };
  }

  function renderResultQuiet(){ const btn = $('btn-mute'); if(btn){ btn.setAttribute('aria-pressed', String(A.isMuted())); btn.innerHTML = ART.iconSound(A.isMuted()); } }
  function buildShareText(mode, total, maxScore, results){
    const icons = results.map(r => !r.won ? '⬛' : (r.loss || 0) === 0 ? '🟩' : r.loss <= 25 ? '🟦' : r.loss <= 65 ? '🟨' : '🟧').join('');
    const detail = results.map(r => `${(r.loss || 0) === 0 ? '0' : '-' + r.loss}${r.early ? ' (flair)' : ''}`).join(' / ');
    return `TESSERA - ${mode.title} (${session.dateKey})\n` +
           `${total}/${maxScore} | ${fmtSec(session.elapsedSec)} | ${results.filter(x => x.won).length}/${results.length} trouvés\n` +
           `${icons}  (${detail})`;
  }
  function copyText(txt, btn){
    const done = ok => {
      if(!btn) return;
      const old = btn.textContent;
      btn.textContent = ok ? 'COPIÉ' : 'CTRL+C';
      setTimeout(() => { btn.textContent = old; }, 1600);
    };
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = !!(document.execCommand && document.execCommand('copy'));
        ta.remove(); done(ok);
      } catch(e){ done(false); }
    };
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(() => done(true)).catch(fallback);
    } else fallback();
  }

  // --- 5. MODALES ---
  function closeSheet(){ sheetRoot.innerHTML = ''; }
  function openStatsSheet(){
    const s = STORE.stats; const discPct = Math.round((STORE.discovered.length / F.ALL.length) * 100);
    const badgeDefs = [
      { key: 'first', label: '1re pose' }, { key: 'flair', label: 'Au flair' },
      { key: 'combo', label: 'Combo ×3' }, { key: 'perfect', label: 'Sans faute' },
      { key: 'explorer', label: '10 pays' }, { key: 'expert', label: 'Expert' }
    ];
    sheetRoot.innerHTML = `
      <div class="ts-sheet-wrap" id="sh-bg"><div class="ts-sheet-outer">
        <div class="ts-sheet-dock" aria-hidden="true">${ART.pipPeek('win')}</div>
        <div class="ts-sheet" style="--sheet-c:#C9F25A">
          <div class="ts-sheet-head"><div><span class="ts-sheet-kicker">Passeport un peu chiffonné</span><h3 class="ts-sheet-title">Stats & tampons</h3></div><button class="ts-sheet-close" id="sh-x" aria-label="Fermer">×</button></div>
          <div class="ts-sheet-body">
            <div class="ts-passport-progress"><div class="ts-passport-row"><span>DRAPEAUX TROUVÉS</span><b>${STORE.discovered.length}/${F.ALL.length} (${discPct}%)</b></div><div class="ts-passport-bar"><i style="width:${discPct}%"></i></div></div>
            <div class="ts-stamp-grid">
              <div class="ts-stat-sticker" style="--sc:#1E4ED8;color:#FAF6EE"><b>${s.played}</b><span>Parties</span></div>
              <div class="ts-stat-sticker" style="--sc:#C9F25A"><b>${s.bestScore}</b><span>Record /500</span></div>
              <div class="ts-stat-sticker" style="--sc:#FF5A36;color:#FAF6EE"><b>${s.sprintBest}</b><span>Sprint 90s</span></div>
              <div class="ts-stat-sticker" style="--sc:#B392FF"><b>${s.streak}</b><span>Série act.</span></div>
              <div class="ts-stat-sticker" style="--sc:#E6EFE6"><b>${s.bestStreak}</b><span>Meilleure</span></div>
              <div class="ts-stat-sticker" style="--sc:#FFFFFF"><b>×${Math.max(1, s.bestCombo || 0)}</b><span>Combo max</span></div>
            </div>
            <div class="ts-badges-shelf">${badgeDefs.map(b => `<div class="ts-badge-item ${STORE.badges[b.key] ? '' : 'locked'}">${ART.badgeSeal(b.key, !!STORE.badges[b.key])}<span>${b.label}</span></div>`).join('')}</div>
            ${(s.pipBoops || 0) >= 5 ? `<p class="ts-carnet-pip-note">Pigeon chatouillé ${s.pipBoops} fois. Il t’en veut un petit peu.</p>` : ''}
            <button class="ts-cta full" id="sh-ok"><span>Fermer</span><span class="ts-cta-dot">${ART.iconArrow()}</span></button>
          </div>
        </div>
      </div></div>`;
    $('sh-x').onclick = () => { A.playClick(); closeSheet(); };
    $('sh-ok').onclick = () => { A.playClick(); closeSheet(); };
    $('sh-bg').onclick = e => { if(e.target.id === 'sh-bg'){ A.playPaperFlip(); closeSheet(); } };
  }

  function openArchiveSheet(){
    const now = new Date(); const tickets = [];
    for(let d = 0; d < 14; d++){
      const dt = new Date(now.getTime() - d * 86400000).toISOString().slice(0, 10);
      const parts = dt.split('-'); const dayNum = parseInt(parts[2], 10);
      const mon = MONTHS_FR[(parseInt(parts[1], 10) || 1) - 1] || '';
      const saved = STORE.daily[dt];
      const dots = saved && saved.results ? saved.results.map(r => `<i class="${r.score > 0 ? 'on' : ''}"></i>`).join('') : '<i></i><i></i><i></i><i></i><i></i>';
      tickets.push(`<button class="ts-ticket ${dt === todayUTC() ? 'today' : ''} ${saved ? 'played' : ''}" data-day="${dt}"><div class="ts-ticket-date"><b>${dayNum}</b><span>${mon}</span></div><div class="ts-ticket-main"><span class="ts-ticket-status">${saved ? saved.total + '/500' : (dt === todayUTC() ? 'Du jour' : 'Jouer')}</span><div class="ts-ticket-dots">${dots}</div></div></button>`);
    }
    sheetRoot.innerHTML = `
      <div class="ts-sheet-wrap" id="sh-bg"><div class="ts-sheet-outer" style="max-width:560px">
        <div class="ts-sheet-dock" aria-hidden="true">${ART.pipPeek('idle')}</div>
        <div class="ts-sheet" style="--sheet-c:#FF5A36;--sheet-ink:#FAF6EE">
          <div class="ts-sheet-head"><div><span class="ts-sheet-kicker">Kiosque (14 éditions)</span><h3 class="ts-sheet-title">Archives</h3></div><button class="ts-sheet-close" id="sh-x" aria-label="Fermer">×</button></div>
          <div class="ts-sheet-body"><div class="ts-ticket-grid">${tickets.join('')}</div></div>
        </div>
      </div></div>`;
    $('sh-x').onclick = () => { A.playClick(); closeSheet(); };
    $('sh-bg').onclick = e => { if(e.target.id === 'sh-bg'){ A.playPaperFlip(); closeSheet(); } };
    sheetRoot.querySelectorAll('[data-day]').forEach(b => {
      b.onpointerenter = () => { if(!isCoarse()) A.playHover(); };
      b.onclick = () => { const d = b.getAttribute('data-day'); A.playClick(); closeSheet(); transitionTo(() => startMode('daily', d), '#1E4ED8'); };
    });
  }

  function openShareSheet(text, accent){
    sheetRoot.innerHTML = `
      <div class="ts-sheet-wrap" id="sh-bg"><div class="ts-sheet-outer" style="max-width:480px">
        <div class="ts-sheet" style="--sheet-c:${accent || '#1E4ED8'};--sheet-ink:#FAF6EE">
          <div class="ts-sheet-head"><div><span class="ts-sheet-kicker">Sans spoiler</span><h3 class="ts-sheet-title">Carte postale</h3></div><button class="ts-sheet-close" id="sh-x" aria-label="Fermer">×</button></div>
          <div class="ts-sheet-body">
            <div class="ts-postcard"><textarea class="ts-sheet-text" rows="4" readonly>${esc(text)}</textarea>${ART.postageStamp(accent || '#1E4ED8')}</div>
            <button class="ts-cta full" id="sh-copy" style="--cta-bg:#C9F25A;--cta-ink:#14171D;--cta-dot:#14171D;--cta-sh:#14171D"><span>Copier la carte</span><span class="ts-cta-dot" style="color:#C9F25A">${ART.iconArrow()}</span></button>
          </div>
        </div>
      </div></div>`;
    $('sh-x').onclick = () => { A.playClick(); closeSheet(); };
    $('sh-bg').onclick = e => { if(e.target.id === 'sh-bg'){ A.playPaperFlip(); closeSheet(); } };
    $('sh-copy').onclick = () => { A.playClick(); copyText(text, $('sh-copy').querySelector('span')); };
  }

  function openDailyAlreadyPlayedOrReplay(dateKey){
    const rec = STORE.daily[dateKey];
    sheetRoot.innerHTML = `
      <div class="ts-sheet-wrap" id="sh-bg"><div class="ts-sheet-outer" style="max-width:470px">
        <div class="ts-sheet-dock" aria-hidden="true">${ART.pipPeek('win')}</div>
        <div class="ts-sheet" style="--sheet-c:#1E4ED8;--sheet-ink:#FAF6EE">
          <div class="ts-sheet-head"><div><span class="ts-sheet-kicker">Déjà bouclée</span><h3 class="ts-sheet-title">${shortDateFr(dateKey)}</h3></div><button class="ts-sheet-close" id="sh-x" aria-label="Fermer">×</button></div>
          <div class="ts-sheet-body">
            <div class="ts-passport-progress"><div class="ts-passport-row"><span>TON SCORE</span><b>${rec.total}/500</b></div></div>
            <div style="display:grid;gap:7px">
              ${rec.results.map((x, i) => `<div class="ts-edition-row"><canvas width="96" height="64" data-ed-idx="${i}"></canvas><span style="font-weight:700;font-size:14px">${esc(x.name)}</span><span class="ts-tag-sticker" style="--t:${scoreColor(x.score)}">${x.score} pts</span></div>`).join('')}
            </div>
            <button class="ts-cta full" id="sh-re" style="--cta-bg:#C9F25A;--cta-ink:#14171D;--cta-dot:#14171D;--cta-sh:#14171D"><span>Rejouer</span><span class="ts-cta-dot" style="color:#C9F25A">${ART.iconArrow()}</span></button>
          </div>
        </div>
      </div></div>`;
    sheetRoot.querySelectorAll('canvas[data-ed-idx]').forEach(cv => {
      const idx = Number(cv.getAttribute('data-ed-idx'));
      const item = rec.results[idx]; const flag = item && F.ALL.find(f => f.code === item.code);
      if(flag) cv.getContext('2d').drawImage(F.renderToCanvas(flag, cv.width, cv.height), 0, 0);
    });
    $('sh-x').onclick = () => { A.playClick(); closeSheet(); };
    $('sh-bg').onclick = e => { if(e.target.id === 'sh-bg'){ A.playPaperFlip(); closeSheet(); } };
    $('sh-re').onclick = () => { A.playClick(); closeSheet(); transitionTo(() => startMode('daily', dateKey), '#1E4ED8'); };
  }

  renderHome();
})();
