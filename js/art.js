/* === TESSERA // PIP (LIGNE CLAIRE) & DESSINS AU TRAIT ÉDITORIAUX === */
window.TESSERA_ART = (function(){
  const INK = '#14171D';
  const COBALT = '#1E4ED8';
  const CORAL = '#FF5A36';
  const LIME = '#C9F25A';

  // Logo sobre 2x2 tesselles (dessin à la plume)
  function logoMark(){
    return `<svg class="ts-logo-mark" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="2.5" y="2.5" width="13.5" height="13.5" rx="2.5" fill="${COBALT}" stroke="${INK}" stroke-width="2.6"/>
      <rect x="20" y="2.5" width="13.5" height="13.5" rx="2.5" fill="${LIME}" stroke="${INK}" stroke-width="2.6"/>
      <rect x="2.5" y="20" width="13.5" height="13.5" rx="2.5" fill="${CORAL}" stroke="${INK}" stroke-width="2.6"/>
      <g transform="rotate(9 26.75 26.75)">
        <rect x="20" y="20" width="13.5" height="13.5" rx="2.5" fill="#FAF6EE" stroke="${INK}" stroke-width="2.6"/>
      </g>
    </svg>`;
  }

  // Icônes UI dessinées au même trait de plume
  function iconArrow(){ return `<svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="15" x2="15" y2="5"/><polyline points="7 5 15 5 15 13"/></svg>`; }
  function iconDown(){ return `<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="10" y1="4" x2="10" y2="16"/><polyline points="5 11 10 16 15 11"/></svg>`; }
  function iconStats(){ return `<svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="10" width="3.8" height="7.5" rx="0.8" fill="currentColor"/><rect x="8.1" y="5.5" width="3.8" height="12" rx="0.8" fill="currentColor"/><rect x="13.7" y="2.5" width="3.8" height="15" rx="0.8" fill="currentColor"/></svg>`; }
  function iconArchive(){ return `<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="15" height="13.5" rx="2"/><line x1="2.5" y1="8.5" x2="17.5" y2="8.5"/><line x1="6.5" y1="2" x2="6.5" y2="5.5"/><line x1="13.5" y1="2" x2="13.5" y2="5.5"/><rect x="6" y="11.5" width="2.4" height="2.4" fill="currentColor" stroke="none"/><rect x="11.6" y="11.5" width="2.4" height="2.4" fill="currentColor" stroke="none"/></svg>`; }
  function iconSound(muted){
    return muted
      ? `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/></svg>`
      : `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9.8 9.8 0 0 1 0 14"/></svg>`;
  }
  function iconShuffle(){ return `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/></svg>`; }
  function iconPiece(){ return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h5a2.5 2.5 0 1 1 5 0h5v5a2.5 2.5 0 1 1 0 5v4H4V6z"/></svg>`; }
  function iconCompass(){ return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16.2 7.8 14 14 7.8 16.2 10 10 16.2 7.8" fill="currentColor" stroke="none"/></svg>`; }
  function iconRotate(){ return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><polyline points="21 3 21 8 16 8"/></svg>`; }
  function iconBolt(){ return `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`; }
  function iconCheck(){ return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`; }
  function iconPalette(){ return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18c1.3 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="7.8" r="1.2" fill="currentColor" stroke="none"/></svg>`; }
  function iconKey(){ return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><line x1="6" y1="10" x2="6.01" y2="10"/><line x1="10" y1="10" x2="10.01" y2="10"/><line x1="14" y1="10" x2="14.01" y2="10"/><line x1="18" y1="10" x2="18.01" y2="10"/><line x1="7" y1="14" x2="17" y2="14"/></svg>`; }

  // --- Pip, notre mascotte banger ligne claire (buste tenant une pièce citron) ---
  function pipPeek(mood){
    return `<img class="ts-pip-img ts-pip-peek ts-mood-${mood || 'idle'}" src="assets/pip-peek.png" alt="Pip le pigeon voyageur tient une pièce citron" draggable="false" />`;
  }

  // --- Traits & dessins d'atelier au feutre (SVGs ligne claire) ---
  function underlineStroke(color){
    return `<svg class="ts-pen-underline" viewBox="0 0 220 16" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path d="M3 10C48 3 118 14 217 6" stroke="${color || CORAL}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M24 14C78 9 144 13 196 11" stroke="${color || CORAL}" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
    </svg>`;
  }

  function curvedArrow(color){
    return `<svg class="ts-sketch-arrow" viewBox="0 0 64 40" fill="none" aria-hidden="true">
      <path d="M5 31C18 7 38 6 55 20" stroke="${color || INK}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/>
      <path d="M46 21L56 21L54 11" stroke="${color || INK}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function sparkDoodle(color){
    return `<svg class="ts-spark-doodle" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path d="M13 2V9M13 17V24M2 13H9M17 13H24M5.5 5.5L9.5 9.5M16.5 16.5L20.5 20.5" stroke="${color || INK}" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }

  function upArrowToBoard(color){
    return `<svg class="ts-demo-arrow" viewBox="0 0 42 28" fill="none" aria-hidden="true">
      <path d="M36 22C22 24 12 18 10 5" stroke="${color || CORAL}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 3"/>
      <path d="M4 11L10 4L17 10" stroke="${color || CORAL}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function compassRose(color){
    const c = color || 'currentColor';
    return `<svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" stroke="${c}" stroke-width="1.6" stroke-dasharray="4 3"/>
      <circle cx="32" cy="32" r="16" stroke="${c}" stroke-width="1.2"/>
      <path d="M32 4V60M4 32H60" stroke="${c}" stroke-width="1.4"/>
      <polygon points="32,12 36,32 32,28 28,32" fill="${c}"/>
      <polygon points="32,52 36,32 32,36 28,32" stroke="${c}" stroke-width="1.4" fill="none"/>
      <text x="32" y="10" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="6.5" font-weight="700" fill="${c}">N</text>
    </svg>`;
  }

  // 3 vignettes BD dessinées au trait pour le bandeau narratif de l'accueil
  function sketchStep1(){
    return `<svg viewBox="0 0 180 110" fill="none" class="ts-step-svg" aria-hidden="true">
      <path d="M18 82L162 82" stroke="${INK}" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.4"/>
      <g transform="rotate(-14 54 50)">
        <path d="M30 28H47C47 21 57 21 57 28H74V45C81 45 81 55 74 55V72H30V28Z" fill="${CORAL}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <g transform="rotate(10 118 46)">
        <path d="M92 22H109C109 15 119 15 119 22H136V66H119C119 59 109 59 109 66H92V22Z" fill="#FAF6EE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <g transform="rotate(-4 86 68)">
        <path d="M70 50H104V62C111 62 111 71 104 71V84H70V50Z" fill="${COBALT}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
      <path d="M22 22C34 12 52 10 64 16M134 86C148 80 158 66 156 50" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 3"/>
      <path d="M60 11L66 17L58 19M152 55L156 48L161 54" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  function sketchStep2(){
    return `<svg viewBox="0 0 180 110" fill="none" class="ts-step-svg" aria-hidden="true">
      <rect x="26" y="24" width="128" height="66" rx="6" fill="#FAF6EE" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>
      <path d="M36 32H82V54C91 54 91 66 82 66V82H36V32Z" fill="${COBALT}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M98 32H144V82H98V66C107 66 107 54 98 54V32Z" fill="#FAF6EE" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M90 16V24M80 18L84 24M100 18L96 24" stroke="${CORAL}" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="90" cy="60" r="10" stroke="${CORAL}" stroke-width="2.2" stroke-dasharray="3 2.5"/>
    </svg>`;
  }

  function sketchStep3(){
    return `<svg viewBox="0 0 180 110" fill="none" class="ts-step-svg" aria-hidden="true">
      <rect x="22" y="24" width="90" height="60" rx="5" fill="#FAF6EE" stroke="${INK}" stroke-width="2.5"/>
      <rect x="24" y="26" width="28" height="56" fill="${COBALT}"/>
      <rect x="82" y="26" width="28" height="56" fill="${CORAL}"/>
      <path d="M52 26V82M82 26V82" stroke="${INK}" stroke-width="1.6" stroke-dasharray="3 3"/>
      <g transform="translate(88, 30)">
        <circle cx="28" cy="28" r="22" fill="rgba(201,242,90,0.45)" stroke="${INK}" stroke-width="2.6"/>
        <line x1="44" y1="44" x2="62" y2="62" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <path d="M21 28L26 33L36 22" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }

  function badgeSeal(kind, unlocked){
    const bg = unlocked
      ? ({ first: COBALT, flair: CORAL, combo: LIME, perfect: '#B392FF', explorer: '#74C99E', expert: '#F3C969' }[kind] || LIME)
      : '#E8E3D7';
    const fg = unlocked ? (kind === 'first' ? '#FAF6EE' : INK) : '#9A9488';
    const glyph = {
      first: `<path d="M12 6h3a2 2 0 1 1 4 0h1v11H6V6h6z" fill="none" stroke="${fg}" stroke-width="2.2" stroke-linejoin="round"/>`,
      flair: `<polygon points="17 4 9 14 15 14 14 22 23 12 17 12 17 4" fill="${fg}"/>`,
      combo: `<path d="M8 17l3-8 4 5 5-8" fill="none" stroke="${fg}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="20" cy="6" r="2.2" fill="${fg}"/>`,
      perfect: `<polygon points="16 5 18.8 10.6 25 11.5 20.5 15.9 21.6 22 16 19 10.4 22 11.5 15.9 7 11.5 13.2 10.6 16 5" fill="${fg}"/>`,
      explorer: `<circle cx="16" cy="13" r="8" fill="none" stroke="${fg}" stroke-width="2.3"/><path d="M8 13h16M16 5a11 11 0 0 1 0 16M16 5a11 11 0 0 0 0 16" fill="none" stroke="${fg}" stroke-width="1.6"/>`,
      expert: `<path d="M10 18l-2-8 5 4 3-6 3 6 5-4-2 8H10z" fill="${fg}"/>`
    }[kind] || '';
    return `<svg viewBox="0 0 32 32" width="32" height="32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="16" cy="16" r="14" fill="${bg}" stroke="${unlocked ? INK : '#B5B0A3'}" stroke-width="2.4" ${unlocked ? '' : 'stroke-dasharray="3 2.5"'}/>
      <g transform="translate(0, 1) scale(0.95) translate(1,1)">${glyph}</g>
    </svg>`;
  }

  function postageStamp(color){
    const c = color || COBALT;
    return `<svg class="ts-stamp-art" viewBox="0 0 56 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="2" y="2" width="52" height="60" rx="2" fill="#FAF6EE" stroke="${INK}" stroke-width="2.4" stroke-dasharray="4 3"/>
      <rect x="7" y="7" width="42" height="50" fill="${c}" stroke="${INK}" stroke-width="2"/>
      <circle cx="28" cy="28" r="11" fill="${LIME}" stroke="${INK}" stroke-width="2.2"/>
      <path d="M23 28h3a1.8 1.8 0 1 1 3.6 0H33v7H23z" fill="${INK}"/>
      <text x="28" y="50" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="7.5" font-weight="700" fill="${c === '#121829' || c === COBALT ? '#FAF6EE' : INK}">POSTE</text>
    </svg>`;
  }

  return {
    logoMark, iconArrow, iconDown, iconStats, iconArchive, iconSound, iconShuffle,
    iconPiece, iconCompass, iconRotate, iconBolt, iconCheck, iconPalette, iconKey,
    pipPeek, underlineStroke, curvedArrow, compassRose,
    sparkDoodle, upArrowToBoard,
    sketchStep1, sketchStep2, sketchStep3,
    badgeSeal, postageStamp
  };
})();


