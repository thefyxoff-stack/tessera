/* === TESSERA // MOTEUR PUZZLE JIGSAW THÉMATIQUE (4 SALLES) === */
window.TESSERA_PUZZLE = (function(){
  const BW = 660, BH = 440;

  const BOARD_THEMES = {
    daily: {
      bed: '#162038',
      cross: 'rgba(250, 246, 238, 0.10)',
      cellFill: 'rgba(250, 246, 238, 0.04)',
      cellStroke: 'rgba(250, 246, 238, 0.24)',
      hoverFill: 'rgba(201, 242, 90, 0.24)',
      hoverStroke: '#C9F25A',
      flashFill: '201, 242, 90'
    },
    classic: {
      bed: '#152E25',
      cross: 'rgba(201, 242, 90, 0.13)',
      cellFill: 'rgba(255, 255, 255, 0.035)',
      cellStroke: 'rgba(230, 239, 230, 0.26)',
      hoverFill: 'rgba(201, 242, 90, 0.24)',
      hoverStroke: '#C9F25A',
      flashFill: '201, 242, 90'
    },
    sprint: {
      bed: '#19191D',
      cross: 'rgba(255, 198, 77, 0.14)',
      cellFill: 'rgba(255, 255, 255, 0.035)',
      cellStroke: 'rgba(255, 242, 204, 0.26)',
      hoverFill: 'rgba(255, 83, 48, 0.28)',
      hoverStroke: '#FF5A36',
      flashFill: '255, 198, 77'
    },
    expert: {
      bed: '#0B101E',
      cross: 'rgba(179, 146, 255, 0.15)',
      cellFill: 'rgba(244, 239, 230, 0.03)',
      cellStroke: 'rgba(244, 239, 230, 0.24)',
      hoverFill: 'rgba(243, 201, 105, 0.22)',
      hoverStroke: '#F3C969',
      flashFill: '243, 201, 105'
    }
  };

  function tracePiecePath(ctx, x, y, w, h, top, right, bottom, left){
    const tab = Math.min(w, h) * 0.23;
    const neck = tab * 0.42;

    function hEdge(x0, y0, x1, yDir){
      if(yDir === 0){ ctx.lineTo(x1, y0); return; }
      const len = x1 - x0;
      const sign = len > 0 ? 1 : -1;
      const absLen = Math.abs(len);
      const mid = x0 + len * 0.5;
      const p1 = x0 + len * 0.36;
      const p2 = x0 + len * 0.64;
      ctx.lineTo(p1, y0);
      ctx.bezierCurveTo(p1 + sign * absLen * 0.04, y0 + yDir * neck, mid - sign * tab * 0.85, y0 + yDir * tab, mid, y0 + yDir * tab);
      ctx.bezierCurveTo(mid + sign * tab * 0.85, y0 + yDir * tab, p2 - sign * absLen * 0.04, y0 + yDir * neck, p2, y0);
      ctx.lineTo(x1, y0);
    }

    function vEdge(x0, y0, y1, xDir){
      if(xDir === 0){ ctx.lineTo(x0, y1); return; }
      const len = y1 - y0;
      const sign = len > 0 ? 1 : -1;
      const absLen = Math.abs(len);
      const mid = y0 + len * 0.5;
      const p1 = y0 + len * 0.36;
      const p2 = y0 + len * 0.64;
      ctx.lineTo(x0, p1);
      ctx.bezierCurveTo(x0 + xDir * neck, p1 + sign * absLen * 0.04, x0 + xDir * tab, mid - sign * tab * 0.85, x0 + xDir * tab, mid);
      ctx.bezierCurveTo(x0 + xDir * tab, mid + sign * tab * 0.85, x0 + xDir * neck, p2 - sign * absLen * 0.04, x0, p2);
      ctx.lineTo(x0, y1);
    }

    ctx.beginPath();
    ctx.moveTo(x, y);
    hEdge(x, y, x + w, top);
    vEdge(x + w, y, y + h, right);
    hEdge(x + w, y + h, x, bottom);
    vEdge(x, y + h, y, left);
    ctx.closePath();
  }

  function strongShuffle(list, rng, prevOrder){
    const n = list.length;
    if(n <= 1) return [...list];

    function fisherYates(arr){
      const copy = [...arr];
      for(let i = copy.length - 1; i > 0; i--){
        const j = (rng() * (i + 1)) | 0;
        const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
      }
      return copy;
    }

    let best = null, bestPenalty = Infinity;
    for(let attempt = 0; attempt < 36; attempt++){
      const cand = fisherYates(list);
      let penalty = 0;
      for(let i = 0; i < n; i++){
        const p = cand[i];
        if(p.id === i) penalty += 100;
        if(prevOrder && prevOrder[i] && prevOrder[i].id === p.id) penalty += 40;
        if(i > 0){
          const prev = cand[i - 1];
          if(Math.abs(p.row - prev.row) + Math.abs(p.col - prev.col) === 1) penalty += 8;
        }
      }
      if(penalty < bestPenalty){
        bestPenalty = penalty; best = cand;
        if(penalty === 0) break;
      }
    }
    return best || fisherYates(list);
  }

  function randomTilt(rng){
    const mag = 3.5 + rng() * 7.5;
    return (rng() < 0.5 ? -1 : 1) * Number(mag.toFixed(1));
  }

  // Signature couleur rapide (24x16) pour choisir des intrus vraiment subtils (mêmes teintes / motifs proches)
  const sigCache = new Map();
  const SIG_W = 24, SIG_H = 16;
  function getFlagSig(flag){
    if(sigCache.has(flag.code)) return sigCache.get(flag.code);
    try {
      const cv = window.TESSERA_FLAGS.renderToCanvas(flag, SIG_W, SIG_H);
      const ctx = cv.getContext('2d');
      if(!ctx || typeof ctx.getImageData !== 'function') return null;
      const data = ctx.getImageData(0, 0, SIG_W, SIG_H).data;
      // Histogramme 6 teintes : rouge, bleu, vert, jaune, blanc, noir
      const hist = [0, 0, 0, 0, 0, 0];
      const total = SIG_W * SIG_H;
      for(let i = 0; i < data.length; i += 4){
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), sat = max - min;
        if(sat < 42){
          if(lum > 185) hist[4]++;
          else if(lum < 75) hist[5]++;
          else hist[4] += 0.5;
        } else if(r >= g && r >= b){
          if(g > 135 && b < 110) hist[3]++;
          else hist[0]++;
        } else if(g >= r && g >= b){
          hist[2]++;
        } else {
          hist[1]++;
        }
      }
      const normHist = hist.map(v => v / total);
      const sig = { hist: normHist, data };
      sigCache.set(flag.code, sig);
      return sig;
    } catch(e){
      return null;
    }
  }

  function sliceMetrics(data, col, row, cols, rows){
    const x0 = Math.floor((col / cols) * SIG_W);
    const x1 = Math.max(x0 + 1, Math.floor(((col + 1) / cols) * SIG_W));
    const y0 = Math.floor((row / rows) * SIG_H);
    const y1 = Math.max(y0 + 1, Math.floor(((row + 1) / rows) * SIG_H));
    const lumHist = [0, 0, 0, 0];
    let hEdges = 0, vEdges = 0, lumSum = 0, lumSq = 0, n = 0;
    const lumAt = (x, y) => {
      const i = (y * SIG_W + x) * 4;
      return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    };
    for(let y = y0; y < y1; y++){
      for(let x = x0; x < x1; x++){
        const l = lumAt(x, y);
        lumSum += l; lumSq += l * l;
        lumHist[l < 64 ? 0 : l < 128 ? 1 : l < 192 ? 2 : 3]++;
        if(x + 1 < x1) hEdges += Math.abs(l - lumAt(x + 1, y));
        if(y + 1 < y1) vEdges += Math.abs(l - lumAt(x, y + 1));
        n++;
      }
    }
    if(!n) return { mean: 128, std: 0, hEdge: 0, vEdge: 0, lumHist: [0.25,0.25,0.25,0.25] };
    const mean = lumSum / n;
    const std = Math.sqrt(Math.max(0, lumSq / n - mean * mean));
    return {
      mean, std,
      hEdge: hEdges / n,
      vEdge: vEdges / n,
      lumHist: lumHist.map(v => v / n)
    };
  }

  function sliceDiff(targetData, decoyData, col, row, cols, rows){
    const x0 = Math.floor((col / cols) * SIG_W);
    const x1 = Math.max(x0 + 1, Math.floor(((col + 1) / cols) * SIG_W));
    const y0 = Math.floor((row / rows) * SIG_H);
    const y1 = Math.max(y0 + 1, Math.floor(((row + 1) / rows) * SIG_H));
    let absDiff = 0, n = 0;
    for(let y = y0; y < y1; y++){
      for(let x = x0; x < x1; x++){
        const idx = (y * SIG_W + x) * 4;
        const lA = 0.299 * targetData[idx] + 0.587 * targetData[idx + 1] + 0.114 * targetData[idx + 2];
        const lB = 0.299 * decoyData[idx] + 0.587 * decoyData[idx + 1] + 0.114 * decoyData[idx + 2];
        absDiff += Math.abs(lA - lB);
        n++;
      }
    }
    const mA = sliceMetrics(targetData, col, row, cols, rows);
    const mB = sliceMetrics(decoyData, col, row, cols, rows);
    let lumDist = 0;
    for(let k = 0; k < 4; k++) lumDist += Math.abs(mA.lumHist[k] - mB.lumHist[k]);
    const edgeDist = (Math.abs(mA.hEdge - mB.hEdge) + Math.abs(mA.vEdge - mB.vEdge)) / 60;
    return { meanDiff: n ? absDiff / n : 0, colorDist: lumDist + edgeDist * 1.4 };
  }

  // Fausses pièces manuelles prioritaires pour les paires vraiment pièges (fallback si signature indispo)
  const SUBTLE_TWINS = {
    US: ['LR', 'MY', 'CU', 'CL', 'TH', 'CR'],
    LR: ['US', 'MY', 'CU', 'CL', 'TH'],
    MY: ['US', 'LR', 'CU', 'TH', 'CR'],
    FR: ['NL', 'RU', 'LU', 'GB', 'NO', 'IS', 'TH', 'CR', 'CU', 'HR', 'SK', 'SI'],
    IT: ['IE', 'MX', 'HU', 'BG', 'NG', 'CI'],
    DE: ['BE', 'AT', 'LV', 'ES', 'CO', 'EG', 'YE'],
    ES: ['CO', 'EC', 'VE', 'DE', 'PT', 'AT', 'LV'],
    JP: ['PL', 'ID', 'CA', 'PE', 'DK', 'CH', 'AT', 'SG', 'TN', 'TR'],
    PL: ['ID', 'AT', 'LV', 'PE', 'JP', 'SG', 'CH'],
    ID: ['PL', 'AT', 'LV', 'PE', 'JP', 'SG', 'DK'],
    NO: ['IS', 'GB', 'NL', 'FR', 'RU', 'TH', 'CR', 'DK'],
    IS: ['NO', 'GB', 'NL', 'FR', 'RU', 'FI', 'SE'],
    SE: ['UA', 'PW', 'FI', 'GR', 'BB', 'BA'],
    DK: ['CH', 'PL', 'ID', 'AT', 'LV', 'PE', 'TR', 'TN', 'CA'],
    FI: ['GR', 'IL', 'SE', 'SO', 'AR', 'UY', 'IS'],
    BR: ['JM', 'CM', 'SN', 'GA', 'TZ', 'NG', 'ZA', 'CO'],
    AU: ['NZ', 'GB', 'IS', 'NO', 'FR', 'US', 'CL'],
    NZ: ['AU', 'GB', 'IS', 'NO', 'FR', 'US', 'CL'],
    IE: ['CI', 'IT', 'NG', 'HU', 'IN', 'NE'],
    CI: ['IE', 'IT', 'NG', 'HU', 'IN', 'NE'],
    ML: ['GN', 'SN', 'CM', 'GH', 'ET', 'BO', 'LT'],
    GN: ['ML', 'SN', 'CM', 'GH', 'ET', 'BO', 'LT'],
    NL: ['LU', 'RU', 'FR', 'HR', 'SK', 'SI', 'TH', 'CR'],
    LU: ['NL', 'RU', 'FR', 'HR', 'SK', 'SI', 'TH'],
    RO: ['BE', 'CO', 'EC', 'VE', 'ML', 'GN', 'CM'],
    BG: ['RU', 'HU', 'IT', 'IE', 'SL', 'EE'],
    RU: ['BG', 'NL', 'LU', 'FR', 'HR', 'SK', 'SI'],
    QA: ['BH', 'LV', 'AT', 'PL', 'ID', 'TR', 'TN'],
    BH: ['QA', 'LV', 'AT', 'PL', 'ID', 'TR', 'TN'],
    GA: ['SL', 'UA', 'SE', 'BR', 'CO', 'LT'],
    SL: ['GA', 'UA', 'SE', 'NG', 'EE', 'UZ'],
    CO: ['EC', 'VE', 'RO', 'DE', 'ES', 'BO', 'AD', 'MD'],
    EC: ['CO', 'VE', 'RO', 'DE', 'ES', 'BO', 'AD', 'MD'],
    MC: ['ID', 'PL', 'AT', 'LV', 'SG', 'MT', 'PE'],
    TD: ['RO', 'MD', 'AD', 'BE', 'CO', 'EC'],
    MD: ['RO', 'TD', 'AD', 'CO', 'EC'],
    AD: ['RO', 'MD', 'TD', 'CO', 'EC'],
    PR: ['CU', 'CL', 'PA', 'US', 'CZ', 'DO'],
    HT: ['LI', 'CR', 'TH', 'PA', 'DO', 'CZ'],
    FO: ['IS', 'NO', 'DK', 'FI', 'SE', 'AX'],
    AX: ['SE', 'NO', 'IS', 'FI', 'FO'],
    NI: ['SV', 'HN', 'GT', 'AR', 'UY', 'IL'],
    SV: ['NI', 'HN', 'GT', 'AR', 'UY', 'IL'],
    HN: ['NI', 'SV', 'GT', 'AR', 'UY', 'FM'],
    GT: ['HN', 'NI', 'SV', 'AR', 'SO', 'FM'],
    CD: ['CG', 'TZ', 'NA', 'KN', 'SB', 'RW'],
    CG: ['CD', 'TZ', 'KN', 'SB', 'BJ', 'GN'],
    SY: ['IQ', 'YE', 'EG', 'JO', 'PS', 'SD', 'KW'],
    PS: ['JO', 'SD', 'KW', 'AE', 'SY', 'YE'],
    JO: ['PS', 'SD', 'KW', 'AE', 'SY', 'YE'],
    MT: ['PE', 'CA', 'PL', 'ID', 'MC', 'SG'],
    NR: ['FM', 'CV', 'CW', 'MH', 'CK', 'AU'],
    CK: ['AU', 'NZ', 'FJ', 'TV', 'KY', 'BM'],
    TV: ['FJ', 'AU', 'NZ', 'CK', 'KY', 'BM'],
    FJ: ['TV', 'AU', 'NZ', 'CK', 'KY', 'BM']
  };

  function pickSubtleDecoys(flag, decoyPool, count, pieces, cols, rows, rng){
    const targetSig = getFlagSig(flag);
    const candidates = decoyPool.filter(f => f.code !== flag.code);
    const twinCodes = SUBTLE_TWINS[flag.code] || [];
    const results = [];
    const usedFlags = new Set();

    // 1. Si signatures pixel dispo : score par proximité couleur globale + tranche non identique
    if(targetSig){
      const scored = [];
      for(const df of candidates){
        const dSig = getFlagSig(df);
        if(!dSig) continue;
        let globalDist = 0;
        for(let k = 0; k < 6; k++) globalDist += Math.abs(targetSig.hist[k] - dSig.hist[k]);
        // Bonus pour les drapeaux "jumeaux" connus
        if(twinCodes.includes(df.code)) globalDist *= 0.45;

        // Cherche la meilleure tranche (non identique à la vraie pièce -> subtil mais solvable!)
        let bestSrc = null, bestSliceScore = Infinity;
        for(const p of pieces){
          const sd = sliceDiff(targetSig.data, dSig.data, p.col, p.row, cols, rows);
          if(sd.meanDiff < 14) continue; // trop identique (quasi indiscernable)
          if(sd.meanDiff > 135) continue; // trop criard (contraste brutal)
          const sc = sd.colorDist + Math.abs(sd.meanDiff - 48) * 0.008;
          if(sc < bestSliceScore){ bestSliceScore = sc; bestSrc = p; }
        }
        if(bestSrc){
          scored.push({ flag: df, src: bestSrc, score: globalDist * 0.7 + bestSliceScore * 1.1 });
        }
      }
      scored.sort((a, b) => a.score - b.score);
      // Prend parmi les meilleurs candidats proches avec un léger aléa pour varier
      const topPool = scored.slice(0, Math.max(count + 3, 8)).sort(() => rng() - 0.5);
      for(const pickItem of topPool){
        if(results.length >= count) break;
        if(usedFlags.has(pickItem.flag.code)) continue;
        usedFlags.add(pickItem.flag.code);
        results.push(pickItem);
      }
    }

    // 2. Fallback si sans canvas pixels (ex: tests Node) ou trop peu de résultats
    if(results.length < count){
      const byTwin = twinCodes.map(code => candidates.find(f => f.code === code)).filter(Boolean);
      const sameReg = candidates.filter(f => f.region === flag.region && !twinCodes.includes(f.code));
      const rest = candidates.filter(f => f.region !== flag.region && !twinCodes.includes(f.code));
      const fallbackOrder = [...byTwin, ...sameReg.sort(() => rng() - 0.5), ...rest.sort(() => rng() - 0.5)];
      for(const df of fallbackOrder){
        if(results.length >= count) break;
        if(usedFlags.has(df.code)) continue;
        usedFlags.add(df.code);
        results.push({ flag: df, src: pieces[(rng() * pieces.length) | 0], score: 99 });
      }
    }
    return results;
  }

  function create(flag, opts){
    const cols = opts.cols || 3;
    const rows = opts.rows || 2;
    const allowRotate = !!opts.allowRotate;
    const rng = opts.rng || Math.random;

    const flagCanvas = window.TESSERA_FLAGS.renderToCanvas(flag, BW, BH);
    const pw = BW / cols;
    const ph = BH / rows;
    const pad = Math.ceil(Math.min(pw, ph) * 0.30);

    const hEdges = Array.from({ length: rows - 1 }, () =>
      Array.from({ length: cols }, () => (rng() < 0.5 ? 1 : -1))
    );
    const vEdges = Array.from({ length: rows }, () =>
      Array.from({ length: cols - 1 }, () => (rng() < 0.5 ? 1 : -1))
    );

    const pieces = [];
    let idCounter = 0;

    for(let r = 0; r < rows; r++){
      for(let c = 0; c < cols; c++){
        const top    = r === 0 ? 0 : hEdges[r - 1][c];
        const bottom = r === rows - 1 ? 0 : hEdges[r][c];
        const left   = c === 0 ? 0 : vEdges[r][c - 1];
        const right  = c === cols - 1 ? 0 : vEdges[r][c];

        const pc = document.createElement('canvas');
        pc.width = Math.ceil(pw + pad * 2);
        pc.height = Math.ceil(ph + pad * 2);
        const px = pc.getContext('2d');

        px.save();
        tracePiecePath(px, pad, pad, pw, ph, top, right, bottom, left);
        px.clip();
        px.drawImage(flagCanvas, pad - c * pw, pad - r * ph);
        px.strokeStyle = 'rgba(255, 255, 255, 0.42)';
        px.lineWidth = 4;
        px.stroke();
        px.restore();

        px.save();
        tracePiecePath(px, pad, pad, pw, ph, top, right, bottom, left);
        px.strokeStyle = 'rgba(20, 23, 29, 0.90)';
        px.lineWidth = 2.6;
        px.stroke();
        px.restore();

        pieces.push({
          id: idCounter++, row: r, col: c,
          top, right, bottom, left, canvas: pc,
          rot: allowRotate ? ((rng() * 4) | 0) : 0,
          scatterDeg: randomTilt(rng), placed: false
        });
      }
    }

    if(allowRotate){
      const targetRot = Math.ceil(pieces.length * 0.75);
      let rotated = pieces.filter(p => p.rot !== 0).length;
      const upright = pieces.filter(p => p.rot === 0);
      while(rotated < targetRot && upright.length > 0){
        const idx = (rng() * upright.length) | 0;
        const p = upright.splice(idx, 1)[0];
        p.rot = 1 + ((rng() * 3) | 0);
        rotated++;
      }
    }

    // Fausses pièces (intrus) ultra-subtiles : mélange de vraies pièces sabotées (miroir / décalée / inversée)
    // ET de tranches de drapeaux jumeaux triées par densité de traits et luminosité en noir & blanc !
    const decoys = [];
    const decoyCount = Math.max(0, opts.decoyCount || 0);
    const decoyPoolSrc = Array.isArray(opts.decoyPool) ? opts.decoyPool : [];
    const targetSig = getFlagSig(flag);

    // Choisit les cases avec du relief (rayures, croix, étoiles) pour des contrefaçons vraiment discernables
    const richPieces = targetSig
      ? pieces.filter(p => sliceMetrics(targetSig.data, p.col, p.row, cols, rows).std > 22)
      : [...pieces];
    const forgePool = richPieces.length ? richPieces : [...pieces];

    function makeForgedDecoy(idx, mode){
      const src = forgePool[(rng() * forgePool.length) | 0];
      const dc = document.createElement('canvas');
      dc.width = Math.ceil(pw + pad * 2);
      dc.height = Math.ceil(ph + pad * 2);
      const dx = dc.getContext('2d');

      dx.save();
      tracePiecePath(dx, pad, pad, pw, ph, src.top, src.right, src.bottom, src.left);
      dx.clip();

      let label = 'contrefaçon';
      let stamp = 'FAUX';
      if(mode === 'shift'){
        // Décale le motif d'une fraction de case vers l'intérieur : zéro trou, échelle 1:1 exacte !
        const m = targetSig ? sliceMetrics(targetSig.data, src.col, src.row, cols, rows) : { hEdge: 1, vEdge: 1 };
        let offX = 0, offY = 0;
        if(m.vEdge >= m.hEdge){
          const mag = Math.max(10, ph * 0.16);
          offY = src.row === 0 ? -mag : src.row === rows - 1 ? mag : (rng() < 0.5 ? -mag : mag);
        } else {
          const mag = Math.max(10, pw * 0.16);
          offX = src.col === 0 ? -mag : src.col === cols - 1 ? mag : (rng() < 0.5 ? -mag : mag);
        }
        dx.drawImage(flagCanvas, pad - src.col * pw + offX, pad - src.row * ph + offY);
        label = 'décalée d’un cran';
        stamp = 'DÉCALÉ';
      } else if(mode === 'mirror'){
        // Échantillonne le drapeau entier retourné (miroir H ou V) : zéro trou dans les languettes !
        const horiz = rng() < 0.5;
        dx.save();
        dx.translate(pad - src.col * pw + (horiz ? BW : 0), pad - src.row * ph + (horiz ? 0 : BH));
        dx.scale(horiz ? -1 : 1, horiz ? 1 : -1);
        dx.drawImage(flagCanvas, 0, 0);
        dx.restore();
        label = horiz ? 'miroir gauche/droite' : 'tête en bas';
        stamp = 'MIROIR';
      } else {
        // Inversion de contraste / polarité des bandes (rayures noires <-> blanches !)
        const sx = src.col * pw;
        const sy = src.row * ph;
        dx.drawImage(flagCanvas, pad - sx, pad - sy);
        dx.globalCompositeOperation = 'difference';
        dx.fillStyle = '#ffffff';
        dx.fillRect(0, 0, dc.width, dc.height);
        dx.globalCompositeOperation = 'source-over';
        label = 'couleurs inversées';
        stamp = 'INVERSÉ';
      }

      dx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      dx.lineWidth = 4;
      dx.stroke();
      dx.restore();

      dx.save();
      tracePiecePath(dx, pad, pad, pw, ph, src.top, src.right, src.bottom, src.left);
      dx.strokeStyle = 'rgba(20, 23, 29, 0.90)';
      dx.lineWidth = 2.6;
      dx.stroke();
      dx.restore();

      return {
        id: `decoy_${idx}`, isDecoy: true, decoyName: `une variante ${label}`, decoyCode: flag.code,
        decoyStamp: stamp, isForged: true,
        row: -1, col: -1, top: src.top, right: src.right, bottom: src.bottom, left: src.left,
        canvas: dc, rot: allowRotate ? (rng() < 0.75 ? 1 + ((rng() * 3) | 0) : 0) : 0,
        scatterDeg: randomTilt(rng), placed: false, eliminated: false
      };
    }

    if(decoyCount > 0){
      // Majorité de pièces sabotées ultra-ressemblantes + 1 tranche de drapeau jumeau (quand dispo)
      const twinCount = decoyPoolSrc.length > 0 && decoyCount >= 2 ? Math.min(2, Math.floor(decoyCount / 2)) : 0;
      const forgedCount = decoyCount - twinCount;
      const forgeModes = ['shift', 'mirror', 'invert'];
      const startMode = (rng() * 3) | 0;

      for(let fIdx = 0; fIdx < forgedCount; fIdx++){
        const mode = forgeModes[(startMode + fIdx) % forgeModes.length];
        decoys.push(makeForgedDecoy(decoys.length, mode));
      }

      if(twinCount > 0){
        const chosen = pickSubtleDecoys(flag, decoyPoolSrc, twinCount, pieces, cols, rows, rng);
        for(let d = 0; d < chosen.length; d++){
          const df = chosen[d].flag;
          const src = chosen[d].src;
          const dFlagCanvas = window.TESSERA_FLAGS.renderToCanvas(df, BW, BH);
          const dc = document.createElement('canvas');
          dc.width = Math.ceil(pw + pad * 2);
          dc.height = Math.ceil(ph + pad * 2);
          const dx = dc.getContext('2d');

          dx.save();
          tracePiecePath(dx, pad, pad, pw, ph, src.top, src.right, src.bottom, src.left);
          dx.clip();
          dx.drawImage(dFlagCanvas, pad - src.col * pw, pad - src.row * ph);
          dx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
          dx.lineWidth = 4;
          dx.stroke();
          dx.restore();

          dx.save();
          tracePiecePath(dx, pad, pad, pw, ph, src.top, src.right, src.bottom, src.left);
          dx.strokeStyle = 'rgba(20, 23, 29, 0.90)';
          dx.lineWidth = 2.6;
          dx.stroke();
          dx.restore();

          decoys.push({
            id: `decoy_${decoys.length}`, isDecoy: true, decoyName: 'une pièce d’un autre drapeau', decoyCode: df.code,
            decoyStamp: 'INTRUS', isForged: false,
            row: -1, col: -1, top: src.top, right: src.right, bottom: src.bottom, left: src.left,
            canvas: dc, rot: allowRotate ? (rng() < 0.75 ? 1 + ((rng() * 3) | 0) : 0) : 0,
            scatterDeg: randomTilt(rng), placed: false, eliminated: false
          });
        }
      }
    }

    const allTrayPieces = [...pieces, ...decoys];
    let trayOrder = strongShuffle(allTrayPieces, rng, null);

    function reshuffleTray(){
      const active = trayOrder.filter(p => !p.placed && !p.eliminated);
      const parked = trayOrder.filter(p => p.placed || p.eliminated);
      const mixed = strongShuffle(active, Math.random, active);
      mixed.forEach(p => { p.scatterDeg = randomTilt(Math.random); });
      trayOrder = [...mixed, ...parked];
      return trayOrder;
    }

    let snapFlashes = [];
    function addSnapFlash(row, col){ snapFlashes.push({ row, col, t: 1.0 }); }

    function renderBoard(canvas, state){
      const ctx = canvas.getContext('2d');
      /* Plateau interne 660x440 : net sur mobile, DPR effectif capé sous 2,
         et pas de réallocation canvas à chaque mouvement du doigt. */
      if(canvas.width !== BW) canvas.width = BW;
      if(canvas.height !== BH) canvas.height = BH;

      if(state.revealed || state.solved){
        ctx.drawImage(flagCanvas, 0, 0);
        return;
      }

      const th = BOARD_THEMES[state.theme] || BOARD_THEMES.daily;
      ctx.fillStyle = th.bed;
      ctx.fillRect(0, 0, BW, BH);

      ctx.strokeStyle = th.cross;
      ctx.lineWidth = 1;
      for(let gy = 22; gy < BH; gy += 44){
        for(let gx = 22; gx < BW; gx += 44){
          ctx.beginPath();
          ctx.moveTo(gx - 3, gy); ctx.lineTo(gx + 3, gy);
          ctx.moveTo(gx, gy - 3); ctx.lineTo(gx, gy + 3);
          ctx.stroke();
        }
      }

      for(const p of pieces){
        const x = p.col * pw, y = p.row * ph;
        if(!p.placed){
          ctx.save();
          tracePiecePath(ctx, x, y, pw, ph, p.top, p.right, p.bottom, p.left);
          const isHover = state.hoverCell && state.hoverCell.row === p.row && state.hoverCell.col === p.col;
          ctx.fillStyle = isHover ? th.hoverFill : th.cellFill;
          ctx.fill();
          if(isHover) ctx.setLineDash([8, 5]);
          ctx.strokeStyle = isHover ? th.hoverStroke : th.cellStroke;
          ctx.lineWidth = isHover ? 3.2 : 1.7;
          ctx.stroke();
          ctx.restore();

          const cx = x + pw * 0.5, cy = y + ph * 0.5;
          ctx.save();
          ctx.strokeStyle = isHover ? th.hoverStroke : th.cross;
          ctx.lineWidth = isHover ? 2.2 : 1.5;
          ctx.beginPath();
          ctx.moveTo(cx - 7, cy); ctx.lineTo(cx + 7, cy);
          ctx.moveTo(cx, cy - 7); ctx.lineTo(cx, cy + 7);
          ctx.stroke();
          ctx.restore();
        }
      }

      for(const p of pieces){
        if(p.placed) ctx.drawImage(p.canvas, p.col * pw - pad, p.row * ph - pad);
      }

      for(let i = snapFlashes.length - 1; i >= 0; i--){
        const fl = snapFlashes[i];
        const p = pieces.find(q => q.row === fl.row && q.col === fl.col);
        if(p){
          ctx.save();
          tracePiecePath(ctx, p.col * pw, p.row * ph, pw, ph, p.top, p.right, p.bottom, p.left);
          ctx.fillStyle = `rgba(${th.flashFill}, ${fl.t * 0.50})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 255, 255, ${fl.t * 0.85})`;
          ctx.lineWidth = 3.2;
          ctx.stroke();
          ctx.restore();
        }
        fl.t -= 0.08;
        if(fl.t <= 0) snapFlashes.splice(i, 1);
      }
    }

    function hasFlashes(){ return snapFlashes.length > 0; }
    function cellAtCanvasPos(cx, cy){
      const col = Math.floor(cx / pw), row = Math.floor(cy / ph);
      if(col < 0 || col >= cols || row < 0 || row >= rows) return null;
      return { row, col };
    }

    return {
      BW, BH, pw, ph, pad, cols, rows, allowRotate,
      pieces, decoys, get trayOrder(){ return trayOrder; }, reshuffleTray,
      flagCanvas, tracePiecePath, renderBoard, addSnapFlash, hasFlashes, cellAtCanvasPos
    };
  }

  return { BW, BH, tracePiecePath, create };
})();
