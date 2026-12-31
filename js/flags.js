/* === TESSERA // CATALOGUE & RENDU VECTORIEL DES DRAPEAUX DU MONDE === */
window.TESSERA_FLAGS = (function(){

  // Primitives géométriques vectorielles précises
  function star(ctx, cx, cy, outerR, innerR, points, rot){
    ctx.beginPath();
    const step = Math.PI / points;
    let a = (rot ?? -Math.PI / 2);
    for(let i = 0; i < points * 2; i++){
      const r = (i % 2 === 0) ? outerR : innerR;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if(i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      a += step;
    }
    ctx.closePath();
  }

  function vTri(ctx, w, h, c1, c2, c3){
    ctx.fillStyle = c1; ctx.fillRect(0, 0, w / 3 + 0.6, h);
    ctx.fillStyle = c2; ctx.fillRect(w / 3, 0, w / 3 + 0.6, h);
    ctx.fillStyle = c3; ctx.fillRect((w * 2) / 3, 0, w / 3 + 0.6, h);
  }

  function hTri(ctx, w, h, c1, c2, c3, ratios){
    const r = ratios || [1/3, 1/3, 1/3];
    const y1 = h * r[0], y2 = y1 + h * r[1];
    ctx.fillStyle = c1; ctx.fillRect(0, 0, w, y1 + 0.6);
    ctx.fillStyle = c2; ctx.fillRect(0, y1, w, h * r[1] + 0.6);
    ctx.fillStyle = c3; ctx.fillRect(0, y2, w, h - y2 + 0.6);
  }

  function hBi(ctx, w, h, c1, c2){
    ctx.fillStyle = c1; ctx.fillRect(0, 0, w, h / 2 + 0.6);
    ctx.fillStyle = c2; ctx.fillRect(0, h / 2, w, h / 2 + 0.6);
  }

  function nordic(ctx, w, h, bg, outer, inner){
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.36, cy = h * 0.5;
    if(outer){
      const ow = h * 0.24;
      ctx.fillStyle = outer;
      ctx.fillRect(cx - ow / 2, 0, ow, h);
      ctx.fillRect(0, cy - ow / 2, w, ow);
    }
    const iw = outer ? h * 0.13 : h * 0.20;
    ctx.fillStyle = inner;
    ctx.fillRect(cx - iw / 2, 0, iw, h);
    ctx.fillRect(0, cy - iw / 2, w, iw);
  }

  function unionJack(ctx, x, y, w, h){
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.translate(x, y);
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, w, h);
    // Sautoirs blancs (Saint-André)
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.20;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    // Sautoirs rouges (Saint-Patrick)
    ctx.strokeStyle = '#c8102e'; ctx.lineWidth = h * 0.08;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w, h);
    ctx.moveTo(w, 0); ctx.lineTo(0, h);
    ctx.stroke();
    // Croix blanche + croix rouge (Saint-Georges)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(w * 0.5 - h * 0.165, 0, h * 0.33, h);
    ctx.fillRect(0, h * 0.335, w, h * 0.33);
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(w * 0.5 - h * 0.10, 0, h * 0.20, h);
    ctx.fillRect(0, h * 0.40, w, h * 0.20);
    ctx.restore();
  }

  function chevronLeft(ctx, w, h, topCol, botCol, midCol, triCol){
    if(midCol){
      hTri(ctx, w, h, topCol, midCol, botCol);
    } else {
      hBi(ctx, w, h, topCol, botCol);
    }
    ctx.fillStyle = triCol;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(w * 0.46, h * 0.5); ctx.lineTo(0, h);
    ctx.closePath(); ctx.fill();
  }

  function crescentAndStar(ctx, cx, cy, R, r, offset, starX, starR, color, starRot){
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    // Découpe du croissant par cercle du fond — gérée via path pair-impair
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2, false);
    ctx.arc(cx + offset, cy, r, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.restore();
    if(starR > 0){
      ctx.fillStyle = color;
      star(ctx, starX, cy, starR, starR * 0.39, 5, starRot);
      ctx.fill();
    }
  }

  function drawCrescentCut(ctx, cx, cy, R, r, offset, bgCol, fgCol){
    ctx.fillStyle = fgCol;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bgCol;
    ctx.beginPath(); ctx.arc(cx + offset, cy, r, 0, Math.PI * 2); ctx.fill();
  }

  function shield(ctx, cx, cy, sw, sh, cTop, cBot, border){
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx - sw/2, cy - sh/2);
    ctx.lineTo(cx + sw/2, cy - sh/2);
    ctx.lineTo(cx + sw/2, cy + sh * 0.12);
    ctx.quadraticCurveTo(cx + sw/2, cy + sh * 0.46, cx, cy + sh/2);
    ctx.quadraticCurveTo(cx - sw/2, cy + sh * 0.46, cx - sw/2, cy + sh * 0.12);
    ctx.closePath();
    ctx.fillStyle = cTop; ctx.fill();
    if(cBot){
      ctx.save(); ctx.clip();
      ctx.fillStyle = cBot;
      ctx.fillRect(cx - sw/2, cy, sw, sh/2 + 2);
      ctx.restore();
    }
    if(border){
      ctx.strokeStyle = border; ctx.lineWidth = sw * 0.08; ctx.stroke();
    }
    ctx.restore();
  }

  function stripes(ctx, w, h, count, cEven, cOdd){
    const sh = h / count;
    for(let i = 0; i < count; i++){
      ctx.fillStyle = (i % 2 === 0) ? cEven : cOdd;
      ctx.fillRect(0, i * sh, w, sh + 0.6);
    }
  }

  // --- Liste principale des drapeaux ---
  const LIST = [
    // DIFF 1 — Classiques célèbres
    { code:'FR', name:'France', aliases:['fr'], region:'Europe', diff:1,
      fact:'Ses trois couleurs datent de la Révolution de 1789.',
      draw:(c,w,h)=>vTri(c,w,h,'#002654','#ffffff','#ed2939') },
    { code:'IT', name:'Italie', aliases:['it'], region:'Europe', diff:1,
      fact:'Inspiré du drapeau français, adopté en 1797 à Reggio d’Émilie.',
      draw:(c,w,h)=>vTri(c,w,h,'#009246','#ffffff','#ce2b37') },
    { code:'DE', name:'Allemagne', aliases:['de'], region:'Europe', diff:1,
      fact:'Noir, rouge et or remontent aux volontaires de Lützow en 1813.',
      draw:(c,w,h)=>hTri(c,w,h,'#000000','#dd0000','#ffce00') },
    { code:'ES', name:'Espagne', aliases:['es'], region:'Europe', diff:1,
      fact:'La bande jaune centrale occupe exactement le double des bandes rouges.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#aa151b','#f1bf00','#aa151b',[0.25,0.50,0.25]); shield(c,w*0.28,h*0.5,w*0.11,h*0.26,'#aa151b','#f1bf00','#7a5800'); c.fillStyle='#f1bf00'; c.fillRect(w*0.23,h*0.33,w*0.10,h*0.04); } },
    { code:'PT', name:'Portugal', aliases:['pt'], region:'Europe', diff:1,
      fact:'La sphère armillaire dorée honore les grands navigateurs portugais.',
      draw:(c,w,h)=>{ c.fillStyle='#006600'; c.fillRect(0,0,w*0.40,h); c.fillStyle='#ff0000'; c.fillRect(w*0.40,0,w*0.60,h); c.fillStyle='#ffcc00'; c.beginPath(); c.arc(w*0.40,h*0.5,h*0.22,0,Math.PI*2); c.fill(); shield(c,w*0.40,h*0.5,w*0.14,h*0.25,'#ffffff','#ffffff','#da121a'); c.fillStyle='#0038a8'; c.beginPath(); c.arc(w*0.40,h*0.49,h*0.025,0,Math.PI*2); c.fill(); } },
    { code:'GB', name:'Royaume-Uni', aliases:['uk','angleterre','grande bretagne','grande-bretagne'], region:'Europe', diff:1,
      fact:'L’Union Jack superpose les croix de Saint-Georges, Saint-André et Saint-Patrick.',
      draw:(c,w,h)=>unionJack(c,0,0,w,h) },
    { code:'US', name:'États-Unis', aliases:['usa','etats unis','amerique'], region:'Amériques', diff:1,
      fact:'13 rayures pour les colonies d’origine et 50 étoiles pour les États actuels.',
      draw:(c,w,h)=>{ stripes(c,w,h,13,'#b22234','#ffffff'); const cw=w*0.40, ch=h*(7/13); c.fillStyle='#3c3b6e'; c.fillRect(0,0,cw,ch); c.fillStyle='#ffffff'; for(let r=0;r<5;r++) for(let k=0;k<6;k++){ star(c,cw*(0.10+k*0.16),ch*(0.12+r*0.19),h*0.024,h*0.010,5); c.fill(); } for(let r=0;r<4;r++) for(let k=0;k<5;k++){ star(c,cw*(0.18+k*0.16),ch*(0.215+r*0.19),h*0.024,h*0.010,5); c.fill(); } } },
    { code:'CA', name:'Canada', aliases:['ca'], region:'Amériques', diff:1,
      fact:'La feuille d’érable rouge à 11 pointes a été adoptée officiellement en 1965.',
      draw:(c,w,h)=>{ c.fillStyle='#ff0000'; c.fillRect(0,0,w*0.25,h); c.fillRect(w*0.75,0,w*0.25,h); c.fillStyle='#ffffff'; c.fillRect(w*0.25,0,w*0.50,h); c.fillStyle='#ff0000'; c.save(); c.translate(w*0.5,h*0.52); const s=h*0.032; c.beginPath(); c.moveTo(0,-10*s); c.lineTo(2.4*s,-5.5*s); c.lineTo(5.6*s,-6.2*s); c.lineTo(4.4*s,-1.8*s); c.lineTo(9*s,-2.5*s); c.lineTo(7.4*s,0.5*s); c.lineTo(9.5*s,2.2*s); c.lineTo(3.2*s,4.2*s); c.lineTo(3.8*s,6.2*s); c.lineTo(0.8*s,5.6*s); c.lineTo(0.9*s,10.5*s); c.lineTo(-0.9*s,10.5*s); c.lineTo(-0.8*s,5.6*s); c.lineTo(-3.8*s,6.2*s); c.lineTo(-3.2*s,4.2*s); c.lineTo(-9.5*s,2.2*s); c.lineTo(-7.4*s,0.5*s); c.lineTo(-9*s,-2.5*s); c.lineTo(-4.4*s,-1.8*s); c.lineTo(-5.6*s,-6.2*s); c.lineTo(-2.4*s,-5.5*s); c.closePath(); c.fill(); c.restore(); } },
    { code:'BR', name:'Brésil', aliases:['bresil'], region:'Amériques', diff:1,
      fact:'Le globe bleu représente le ciel étoilé au-dessus de Rio le 15 novembre 1889.',
      draw:(c,w,h)=>{ c.fillStyle='#009c3b'; c.fillRect(0,0,w,h); c.fillStyle='#ffdf00'; c.beginPath(); c.moveTo(w*0.5,h*0.12); c.lineTo(w*0.86,h*0.5); c.lineTo(w*0.5,h*0.88); c.lineTo(w*0.14,h*0.5); c.closePath(); c.fill(); c.save(); c.beginPath(); c.arc(w*0.5,h*0.5,h*0.25,0,Math.PI*2); c.fillStyle='#002776'; c.fill(); c.clip(); c.strokeStyle='#ffffff'; c.lineWidth=h*0.048; c.beginPath(); c.arc(w*0.44,h*0.88,h*0.48,-Math.PI*0.75,-Math.PI*0.25); c.stroke(); c.fillStyle='#ffffff'; for(let i=0;i<7;i++){ star(c,w*(0.42+(i%3)*0.07),h*(0.42+((i*3)%4)*0.06),h*0.014,h*0.006,5); c.fill(); } c.restore(); } },
    { code:'JP', name:'Japon', aliases:['jp'], region:'Asie', diff:1,
      fact:'Le disque rouge Hinomaru symbolise le soleil levant sur fond blanc.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.fillStyle='#bc002d'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.30,0,Math.PI*2); c.fill(); } },
    { code:'KR', name:'Corée du Sud', aliases:['coree du sud','coree'], region:'Asie', diff:1,
      fact:'Le Taegeuk rouge et bleu est entouré de quatre trigrammes du Yi Jing.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); const cx=w*0.5, cy=h*0.5, r=h*0.24; c.save(); c.translate(cx,cy); c.rotate(-0.56); c.fillStyle='#cd2e3a'; c.beginPath(); c.arc(0,0,r,Math.PI,0); c.fill(); c.fillStyle='#0047a0'; c.beginPath(); c.arc(0,0,r,0,Math.PI); c.fill(); c.fillStyle='#cd2e3a'; c.beginPath(); c.arc(-r/2,0,r/2,0,Math.PI*2); c.fill(); c.fillStyle='#0047a0'; c.beginPath(); c.arc(r/2,0,r/2,0,Math.PI*2); c.fill(); c.restore();
        const trig=(ax,ay,rot,bars)=>{ c.save(); c.translate(ax,ay); c.rotate(rot); c.fillStyle='#000000'; for(let b=0;b<3;b++){ const y=(b-1)*h*0.055; if(bars[b]) c.fillRect(-w*0.06,y-h*0.016,w*0.12,h*0.032); else { c.fillRect(-w*0.06,y-h*0.016,w*0.052,h*0.032); c.fillRect(w*0.008,y-h*0.016,w*0.052,h*0.032); } } c.restore(); };
        trig(w*0.23,h*0.25,-0.58,[1,1,1]); trig(w*0.77,h*0.25,0.58,[0,1,0]); trig(w*0.23,h*0.75,0.58,[1,0,1]); trig(w*0.77,h*0.75,-0.58,[0,0,0]); } },
    { code:'CN', name:'Chine', aliases:['cn'], region:'Asie', diff:1,
      fact:'La grande étoile représente le parti, entourée de quatre étoiles pointées vers elle.',
      draw:(c,w,h)=>{ c.fillStyle='#de2910'; c.fillRect(0,0,w,h); c.fillStyle='#ffde00'; star(c,w*0.18,h*0.26,h*0.13,h*0.05,5); c.fill(); [[0.32,0.12,-0.4],[0.37,0.22,-0.8],[0.37,0.34,0],[0.32,0.44,0.4]].forEach(p=>{ star(c,w*p[0],h*p[1],h*0.045,h*0.018,5,p[2]); c.fill(); }); } },
    { code:'CH', name:'Suisse', aliases:['ch'], region:'Europe', diff:1,
      fact:'Avec le Vatican, c’est l’un des deux seuls drapeaux nationaux traditionnellement carrés.',
      draw:(c,w,h)=>{ c.fillStyle='#da291c'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; c.fillRect(w*0.5-h*0.095,h*0.20,h*0.19,h*0.60); c.fillRect(w*0.5-h*0.30,h*0.5-h*0.095,h*0.60,h*0.19); } },
    { code:'BE', name:'Belgique', aliases:['be'], region:'Europe', diff:1,
      fact:'Noir, jaune et rouge reprennent les armoiries du duché de Brabant.',
      draw:(c,w,h)=>vTri(c,w,h,'#000000','#fdda24','#ef3340') },
    { code:'NL', name:'Pays-Bas', aliases:['hollande','nl'], region:'Europe', diff:1,
      fact:'C’est le plus ancien drapeau tricolore toujours en usage (XVIe siècle).',
      draw:(c,w,h)=>hTri(c,w,h,'#ae1c28','#ffffff','#21468b') },
    { code:'SE', name:'Suède', aliases:['suede'], region:'Europe', diff:1,
      fact:'La croix nordique dorée sur fond bleu remonte au XVIe siècle.',
      draw:(c,w,h)=>nordic(c,w,h,'#006aa7',null,'#fecc00') },
    { code:'NO', name:'Norvège', aliases:['norvege'], region:'Europe', diff:1,
      fact:'Son dessin de 1821 réunit les couleurs danoises et françaises.',
      draw:(c,w,h)=>nordic(c,w,h,'#ba0c2f','#ffffff','#00205b') },
    { code:'DK', name:'Danemark', aliases:['dk'], region:'Europe', diff:1,
      fact:'Le Dannebrog est le plus vieux drapeau national encore utilisé en continu.',
      draw:(c,w,h)=>nordic(c,w,h,'#c8102e',null,'#ffffff') },
    { code:'FI', name:'Finlande', aliases:['fi'], region:'Europe', diff:1,
      fact:'Le blanc symbolise la neige et le bleu les milliers de lacs du pays.',
      draw:(c,w,h)=>nordic(c,w,h,'#ffffff',null,'#003580') },
    { code:'IE', name:'Irlande', aliases:['ie'], region:'Europe', diff:1,
      fact:'Vert, blanc et orange symbolisent la paix entre communautés de l’île.',
      draw:(c,w,h)=>vTri(c,w,h,'#169b62','#ffffff','#ff883e') },
    { code:'GR', name:'Grèce', aliases:['grece'], region:'Europe', diff:1,
      fact:'Ses 9 bandes correspondent aux neuf syllabes de la devise « Liberté ou la mort ».',
      draw:(c,w,h)=>{ stripes(c,w,h,9,'#0d5eaf','#ffffff'); const s=h*(5/9); c.fillStyle='#0d5eaf'; c.fillRect(0,0,s,s); c.fillStyle='#ffffff'; c.fillRect(s*0.40,0,s*0.20,s); c.fillRect(0,s*0.40,s,s*0.20); } },
    { code:'TR', name:'Turquie', aliases:['turquie'], region:'Eurasie', diff:1,
      fact:'Le croissant et l’étoile blancs sur fond rouge sont officiels depuis 1844.',
      draw:(c,w,h)=>{ c.fillStyle='#e30a17'; c.fillRect(0,0,w,h); drawCrescentCut(c,w*0.40,h*0.5,h*0.25,h*0.20,h*0.065,'#e30a17','#ffffff'); c.fillStyle='#ffffff'; star(c,w*0.58,h*0.5,h*0.105,h*0.042,5,-0.32); c.fill(); } },
    { code:'MA', name:'Maroc', aliases:['maroc'], region:'Afrique', diff:1,
      fact:'Le pentagramme vert à cinq branches est appelé le sceau de Salomon.',
      draw:(c,w,h)=>{ c.fillStyle='#c1272d'; c.fillRect(0,0,w,h); c.strokeStyle='#006233'; c.lineWidth=h*0.032; c.lineJoin='miter'; star(c,w*0.5,h*0.5,h*0.20,h*0.078,5); c.stroke(); } },
    { code:'DZ', name:'Algérie', aliases:['algerie'], region:'Afrique', diff:1,
      fact:'Le vert et le blanc entourent le croissant et l’étoile rouges depuis 1962.',
      draw:(c,w,h)=>{ c.fillStyle='#006233'; c.fillRect(0,0,w/2,h); c.fillStyle='#ffffff'; c.fillRect(w/2,0,w/2,h); c.fillStyle='#d21034'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.25,0,Math.PI*2); c.fill(); c.save(); c.beginPath(); c.arc(w*0.545,h*0.5,h*0.20,0,Math.PI*2); c.clip(); c.fillStyle='#006233'; c.fillRect(0,0,w/2,h); c.fillStyle='#ffffff'; c.fillRect(w/2,0,w/2,h); c.restore(); c.fillStyle='#d21034'; star(c,w*0.56,h*0.5,h*0.095,h*0.037,5,-0.3); c.fill(); } },
    { code:'TN', name:'Tunisie', aliases:['tunisie'], region:'Afrique', diff:1,
      fact:'Dessiné dès 1831, c’est l’un des plus anciens drapeaux du monde arabe.',
      draw:(c,w,h)=>{ c.fillStyle='#e70013'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.26,0,Math.PI*2); c.fill(); drawCrescentCut(c,w*0.5,h*0.5,h*0.19,h*0.15,h*0.05,'#ffffff','#e70013'); c.fillStyle='#e70013'; star(c,w*0.555,h*0.5,h*0.082,h*0.032,5,-0.3); c.fill(); } },
    { code:'MX', name:'Mexique', aliases:['mexique'], region:'Amériques', diff:1,
      fact:'Au centre, un aigle perché sur un cactus dévore un serpent : la légende de Tenochtitlan.',
      draw:(c,w,h)=>{ vTri(c,w,h,'#006847','#ffffff','#ce1126'); c.fillStyle='#6b4724'; c.beginPath(); c.ellipse(w*0.5,h*0.49,w*0.06,h*0.11,0,0,Math.PI*2); c.fill(); c.fillStyle='#1b7a3d'; c.beginPath(); c.arc(w*0.5,h*0.58,w*0.065,0,Math.PI); c.strokeStyle='#1b7a3d'; c.lineWidth=h*0.03; c.stroke(); } },
    { code:'AR', name:'Argentine', aliases:['argentine'], region:'Amériques', diff:1,
      fact:'Le Soleil de Mai doré rappelle la Révolution de mai 1810 à Buenos Aires.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#74acdf','#ffffff','#74acdf'); c.fillStyle='#f6b40e'; star(c,w*0.5,h*0.5,h*0.12,h*0.075,16); c.fill(); c.beginPath(); c.arc(w*0.5,h*0.5,h*0.065,0,Math.PI*2); c.fill(); } },
    { code:'IN', name:'Inde', aliases:['inde'], region:'Asie', diff:1,
      fact:'La roue bleu marine au centre est le Dharma Chakra à 24 rayons.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ff9933','#ffffff','#138808'); c.strokeStyle='#000080'; c.lineWidth=h*0.025; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.12,0,Math.PI*2); c.stroke(); c.lineWidth=h*0.012; for(let i=0;i<12;i++){ const a=i*Math.PI/6; c.beginPath(); c.moveTo(w*0.5+Math.cos(a)*h*0.12,h*0.5+Math.sin(a)*h*0.12); c.lineTo(w*0.5-Math.cos(a)*h*0.12,h*0.5-Math.sin(a)*h*0.12); c.stroke(); } } },
    { code:'AU', name:'Australie', aliases:['australie'], region:'Océanie', diff:1,
      fact:'La grande étoile à 7 branches symbolise les États et territoires d’Australie.',
      draw:(c,w,h)=>{ c.fillStyle='#00008b'; c.fillRect(0,0,w,h); unionJack(c,0,0,w*0.5,h*0.5); c.fillStyle='#ffffff'; star(c,w*0.25,h*0.74,h*0.12,h*0.05,7); c.fill(); [[0.75,0.22],[0.64,0.44],[0.86,0.38],[0.75,0.78]].forEach(p=>{ star(c,w*p[0],h*p[1],h*0.048,h*0.02,7); c.fill(); }); star(c,w*0.80,h*0.54,h*0.028,h*0.013,5); c.fill(); } },
    { code:'ZA', name:'Afrique du Sud', aliases:['afrique du sud'], region:'Afrique', diff:1,
      fact:'Ses six couleurs symbolisent l’unité nationale post-apartheid depuis 1994.',
      draw:(c,w,h)=>{ hBi(c,w,h,'#e03c31','#001489'); c.fillStyle='#ffffff'; c.fillRect(0,h*0.32,w,h*0.36); c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.48,h*0.5); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle='#007749'; c.fillRect(0,h*0.38,w,h*0.24); c.beginPath(); c.moveTo(0,h*0.08); c.lineTo(w*0.40,h*0.5); c.lineTo(0,h*0.92); c.closePath(); c.fill(); c.fillStyle='#ffb81c'; c.beginPath(); c.moveTo(0,h*0.18); c.lineTo(w*0.30,h*0.5); c.lineTo(0,h*0.82); c.closePath(); c.fill(); c.fillStyle='#000000'; c.beginPath(); c.moveTo(0,h*0.25); c.lineTo(w*0.23,h*0.5); c.lineTo(0,h*0.75); c.closePath(); c.fill(); } },

    // DIFF 2 — Intermédiaires populaires
    { code:'PL', name:'Pologne', aliases:['pologne'], region:'Europe', diff:2,
      fact:'Blanc en haut et rouge en bas (attention : l’inverse de l’Indonésie et de Monaco !).',
      draw:(c,w,h)=>hBi(c,w,h,'#ffffff','#dc143c') },
    { code:'ID', name:'Indonésie', aliases:['indonesie'], region:'Asie', diff:2,
      fact:'Le Sang-et-Blanc (Sang Saka Merah Putih) est hissé depuis 1945.',
      draw:(c,w,h)=>hBi(c,w,h,'#ff0000','#ffffff') },
    { code:'UA', name:'Ukraine', aliases:['ukraine'], region:'Europe', diff:2,
      fact:'Le bleu représente le ciel et le jaune les vastes champs de blé.',
      draw:(c,w,h)=>hBi(c,w,h,'#0057b7','#ffd700') },
    { code:'AT', name:'Autriche', aliases:['autriche'], region:'Europe', diff:2,
      fact:'Selon la légende, la bande blanche vient de la ceinture du duc Léopold V en 1191.',
      draw:(c,w,h)=>hTri(c,w,h,'#ed2939','#ffffff','#ed2939') },
    { code:'HU', name:'Hongrie', aliases:['hongrie'], region:'Europe', diff:2,
      fact:'Rouge (force), blanc (fidélité) et vert (espérance).',
      draw:(c,w,h)=>hTri(c,w,h,'#cd2a3e','#ffffff','#436f4d') },
    { code:'RO', name:'Roumanie', aliases:['roumanie'], region:'Europe', diff:2,
      fact:'Bleu, jaune et rouge verticalement, presque identique à celui du Tchad.',
      draw:(c,w,h)=>vTri(c,w,h,'#002b7f','#fcd116','#ce1126') },
    { code:'CZ', name:'Tchéquie', aliases:['republique tcheque','tchequie'], region:'Europe', diff:2,
      fact:'Le triangle bleu fut ajouté en 1920 pour le distinguer du drapeau polonais.',
      draw:(c,w,h)=>chevronLeft(c,w,h,'#ffffff','#d7141a',null,'#11457e') },
    { code:'IS', name:'Islande', aliases:['islande'], region:'Europe', diff:2,
      fact:'Les couleurs rappellent la mer, la glace et le feu des volcans.',
      draw:(c,w,h)=>nordic(c,w,h,'#02529c','#ffffff','#dc1e35') },
    { code:'VN', name:'Vietnam', aliases:['vietnam','viet nam'], region:'Asie', diff:2,
      fact:'L’étoile d’or à cinq branches représente les travailleurs, paysans, soldats, jeunes et intellectuels.',
      draw:(c,w,h)=>{ c.fillStyle='#da251d'; c.fillRect(0,0,w,h); c.fillStyle='#ffff00'; star(c,w*0.5,h*0.5,h*0.26,h*0.10,5); c.fill(); } },
    { code:'TH', name:'Thaïlande', aliases:['thailande'], region:'Asie', diff:2,
      fact:'Le drapeau Trairanga associe la nation, la religion et la monarchie.',
      draw:(c,w,h)=>{ const s=[0.167,0.167,0.332,0.167,0.167], cols=['#a51931','#ffffff','#2d2a4a','#ffffff','#a51931']; let y=0; for(let i=0;i<5;i++){ c.fillStyle=cols[i]; c.fillRect(0,y*h,w,s[i]*h+0.6); y+=s[i]; } } },
    { code:'SA', name:'Arabie saoudite', aliases:['arabie saoudite','arabie'], region:'Moyen-Orient', diff:2,
      fact:'Le sabre blanc sous la chahada pointe toujours vers le mât.',
      draw:(c,w,h)=>{ c.fillStyle='#006c35'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; for(let i=0;i<7;i++){ c.fillRect(w*(0.24+i*0.075),h*0.34,w*0.055,h*0.09); } c.fillRect(w*0.26,h*0.60,w*0.48,h*0.04); c.fillRect(w*0.66,h*0.55,w*0.025,h*0.14); } },
    { code:'EG', name:'Égypte', aliases:['egypte'], region:'Afrique', diff:2,
      fact:'L’aigle de Saladin doré trône au centre de la bande blanche.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ce1126','#ffffff','#000000'); c.fillStyle='#c09300'; c.beginPath(); c.moveTo(w*0.5,h*0.39); c.lineTo(w*0.56,h*0.52); c.lineTo(w*0.5,h*0.62); c.lineTo(w*0.44,h*0.52); c.closePath(); c.fill(); } },
    { code:'SN', name:'Sénégal', aliases:['senegal'], region:'Afrique', diff:2,
      fact:'L’étoile verte centrale symbolise l’ouverture et l’espérance.',
      draw:(c,w,h)=>{ vTri(c,w,h,'#00853f','#fdef42','#e31b23'); c.fillStyle='#00853f'; star(c,w*0.5,h*0.5,h*0.14,h*0.055,5); c.fill(); } },
    { code:'CI', name:'Côte d’Ivoire', aliases:['cote divoire','cote d ivoire'], region:'Afrique', diff:2,
      fact:'Orange pour la savane, blanc pour la paix, vert pour la forêt (ordre inverse de l’Irlande).',
      draw:(c,w,h)=>vTri(c,w,h,'#f77f00','#ffffff','#009e60') },
    { code:'CM', name:'Cameroun', aliases:['cameroun'], region:'Afrique', diff:2,
      fact:'L’étoile d’or unique au centre incarne l’unité du pays depuis 1975.',
      draw:(c,w,h)=>{ vTri(c,w,h,'#007a5e','#ce1126','#fcd116'); c.fillStyle='#fcd116'; star(c,w*0.5,h*0.5,h*0.13,h*0.05,5); c.fill(); } },
    { code:'NG', name:'Nigeria', aliases:['nigeria'], region:'Afrique', diff:2,
      fact:'Imaginé par l’étudiant Taiwo Akinkunmi en 1959 avant l’indépendance.',
      draw:(c,w,h)=>vTri(c,w,h,'#008751','#ffffff','#008751') },
    { code:'GH', name:'Ghana', aliases:['ghana'], region:'Afrique', diff:2,
      fact:'L’étoile noire au centre symbolise l’émancipation africaine.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#cf0921','#fcd20f','#006b3d'); c.fillStyle='#000000'; star(c,w*0.5,h*0.5,h*0.145,h*0.056,5); c.fill(); } },
    { code:'CO', name:'Colombie', aliases:['colombie'], region:'Amériques', diff:2,
      fact:'La bande jaune supérieure occupe la moitié du drapeau.',
      draw:(c,w,h)=>hTri(c,w,h,'#fcd116','#003893','#ce1126',[0.50,0.25,0.25]) },
    { code:'CL', name:'Chili', aliases:['chili'], region:'Amériques', diff:2,
      fact:'L’étoile solitaire blanche représente le progrès et l’honneur.',
      draw:(c,w,h)=>{ hBi(c,w,h,'#ffffff','#d52b1e'); c.fillStyle='#0039a6'; c.fillRect(0,0,w/3,h/2+0.5); c.fillStyle='#ffffff'; star(c,w/6,h/4,h*0.12,h*0.047,5); c.fill(); } },
    { code:'PE', name:'Pérou', aliases:['perou'], region:'Amériques', diff:2,
      fact:'Ses couleurs rouge et blanche auraient été inspirées par des flamants andins.',
      draw:(c,w,h)=>vTri(c,w,h,'#d91023','#ffffff','#d91023') },
    { code:'CU', name:'Cuba', aliases:['cuba'], region:'Amériques', diff:2,
      fact:'Dessiné en 1849, il a inspiré celui de Porto Rico aux couleurs inversées.',
      draw:(c,w,h)=>{ stripes(c,w,h,5,'#002a8f','#ffffff'); c.fillStyle='#cf142b'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.44,h*0.5); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle='#ffffff'; star(c,w*0.15,h*0.5,h*0.12,h*0.047,5); c.fill(); } },
    { code:'JM', name:'Jamaïque', aliases:['jamaique'], region:'Amériques', diff:2,
      fact:'Seul drapeau national actuel qui ne comporte ni rouge, ni blanc, ni bleu.',
      draw:(c,w,h)=>{ c.fillStyle='#009b3a'; c.fillRect(0,0,w,h); c.fillStyle='#000000'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.5,h*0.5); c.lineTo(0,h); c.closePath(); c.fill(); c.beginPath(); c.moveTo(w,0); c.lineTo(w*0.5,h*0.5); c.lineTo(w,h); c.closePath(); c.fill(); c.strokeStyle='#fed100'; c.lineWidth=h*0.14; c.beginPath(); c.moveTo(0,0); c.lineTo(w,h); c.moveTo(w,0); c.lineTo(0,h); c.stroke(); } },
    { code:'IL', name:'Israël', aliases:['israel'], region:'Moyen-Orient', diff:2,
      fact:'Le bleu du talit entoure l’étoile de David à six branches.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.fillStyle='#0038b8'; c.fillRect(0,h*0.11,w,h*0.15); c.fillRect(0,h*0.74,w,h*0.15); c.strokeStyle='#0038b8'; c.lineWidth=h*0.032; const r=h*0.18; c.beginPath(); c.moveTo(w*0.5,h*0.5-r); c.lineTo(w*0.5+r*0.866,h*0.5+r*0.5); c.lineTo(w*0.5-r*0.866,h*0.5+r*0.5); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(w*0.5,h*0.5+r); c.lineTo(w*0.5+r*0.866,h*0.5-r*0.5); c.lineTo(w*0.5-r*0.866,h*0.5-r*0.5); c.closePath(); c.stroke(); } },
    { code:'LB', name:'Liban', aliases:['liban'], region:'Moyen-Orient', diff:2,
      fact:'Le cèdre vert centenaire symbolise l’immortalité et la paix.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ee161f','#ffffff','#ee161f',[0.25,0.50,0.25]); c.fillStyle='#00a651'; c.beginPath(); c.moveTo(w*0.5,h*0.30); c.lineTo(w*0.60,h*0.62); c.lineTo(w*0.52,h*0.62); c.lineTo(w*0.52,h*0.70); c.lineTo(w*0.48,h*0.70); c.lineTo(w*0.48,h*0.62); c.lineTo(w*0.40,h*0.62); c.closePath(); c.fill(); } },
    { code:'PK', name:'Pakistan', aliases:['pakistan'], region:'Asie', diff:2,
      fact:'La bande blanche verticale rend hommage aux minorités du pays.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w*0.25,h); c.fillStyle='#01411c'; c.fillRect(w*0.25,0,w*0.75,h); drawCrescentCut(c,w*0.61,h*0.52,h*0.25,h*0.22,h*0.07,'#01411c','#ffffff'); c.fillStyle='#ffffff'; star(c,w*0.68,h*0.39,h*0.085,h*0.034,5,-0.5); c.fill(); } },
    { code:'BD', name:'Bangladesh', aliases:['bangladesh'], region:'Asie', diff:2,
      fact:'Le disque rouge est légèrement décalé vers le mât pour paraître centré au vent.',
      draw:(c,w,h)=>{ c.fillStyle='#006a4e'; c.fillRect(0,0,w,h); c.fillStyle='#f42a41'; c.beginPath(); c.arc(w*0.45,h*0.5,h*0.30,0,Math.PI*2); c.fill(); } },
    { code:'RU', name:'Russie', aliases:['russie'], region:'Eurasie', diff:2,
      fact:'Blanc, bleu et rouge furent adoptés pour la marine marchande dès 1696.',
      draw:(c,w,h)=>hTri(c,w,h,'#ffffff','#0039a6','#d52b1e') },
    { code:'NZ', name:'Nouvelle-Zélande', aliases:['nouvelle zelande','nz'], region:'Océanie', diff:2,
      fact:'Les quatre étoiles rouges bordées de blanc représentent la Croix du Sud.',
      draw:(c,w,h)=>{ c.fillStyle='#00247d'; c.fillRect(0,0,w,h); unionJack(c,0,0,w*0.5,h*0.5); [[0.75,0.22],[0.64,0.44],[0.86,0.38],[0.75,0.78]].forEach(p=>{ c.fillStyle='#ffffff'; star(c,w*p[0],h*p[1],h*0.056,h*0.023,5); c.fill(); c.fillStyle='#cc142b'; star(c,w*p[0],h*p[1],h*0.038,h*0.015,5); c.fill(); }); } },
    { code:'PH', name:'Philippines', aliases:['philippines'], region:'Asie', diff:2,
      fact:'En temps de guerre, le drapeau est retourné avec le rouge en haut.',
      draw:(c,w,h)=>{ hBi(c,w,h,'#0038a8','#ce1126'); c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.44,h*0.5); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle='#fcd116'; star(c,w*0.16,h*0.5,h*0.12,h*0.055,8); c.fill(); [[0.06,0.16],[0.06,0.84],[0.35,0.5]].forEach(p=>{ star(c,w*p[0],h*p[1],h*0.042,h*0.017,5); c.fill(); }); } },
    { code:'KE', name:'Kenya', aliases:['kenya'], region:'Afrique', diff:2,
      fact:'Le bouclier Masaï et les deux lances symbolisent la défense de la liberté.',
      draw:(c,w,h)=>{ const r=[0.28,0.06,0.32,0.06,0.28], cols=['#000000','#ffffff','#bb0000','#ffffff','#006600']; let y=0; for(let i=0;i<5;i++){ c.fillStyle=cols[i]; c.fillRect(0,y*h,w,r[i]*h+0.6); y+=r[i]; } c.strokeStyle='#ffffff'; c.lineWidth=h*0.024; c.beginPath(); c.moveTo(w*0.42,h*0.76); c.lineTo(w*0.58,h*0.24); c.moveTo(w*0.58,h*0.76); c.lineTo(w*0.42,h*0.24); c.stroke(); c.fillStyle='#bb0000'; c.beginPath(); c.ellipse(w*0.5,h*0.5,w*0.075,h*0.24,0,0,Math.PI*2); c.fill(); c.fillStyle='#000000'; c.beginPath(); c.ellipse(w*0.5,h*0.5,w*0.032,h*0.20,0,0,Math.PI*2); c.fill(); } },

    // DIFF 3 — Experts & Géométries pointues
    { code:'SC', name:'Seychelles', aliases:['seychelles'], region:'Afrique', diff:3,
      fact:'Ses cinq bandes en éventail depuis le coin représentent un pays tourné vers l’avenir.',
      draw:(c,w,h)=>{ c.fillStyle='#007a3d'; c.fillRect(0,0,w,h); const polys=[[0,0,w*0.33,0,'#003f87'],[w*0.33,0,w*0.66,0,'#fcd856'],[w*0.66,0,w,0,'#d62828'],[w,0,w,h*0.35,'#d62828'],[w,h*0.35,w,h*0.68,'#ffffff']]; polys.forEach(p=>{ c.fillStyle=p[4]; c.beginPath(); c.moveTo(0,h); c.lineTo(p[0],p[1]); c.lineTo(p[2],p[3]); c.closePath(); c.fill(); }); } },
    { code:'MK', name:'Macédoine du Nord', aliases:['macedoine','macedoine du nord'], region:'Europe', diff:3,
      fact:'Huit rayons d’or partent du soleil levant sur fond rouge.',
      draw:(c,w,h)=>{ c.fillStyle='#d20000'; c.fillRect(0,0,w,h); c.fillStyle='#ffe600'; const rays=[[0,0,w*0.14,0],[w*0.44,0,w*0.56,0],[w*0.86,0,w,0],[w,h*0.42,w,h*0.58],[w,h,w*0.86,h],[w*0.56,h,w*0.44,h],[w*0.14,h,0,h],[0,h*0.58,0,h*0.42]]; rays.forEach(r=>{ c.beginPath(); c.moveTo(w*0.5,h*0.5); c.lineTo(r[0],r[1]); c.lineTo(r[2],r[3]); c.closePath(); c.fill(); }); c.fillStyle='#d20000'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.19,0,Math.PI*2); c.fill(); c.fillStyle='#ffe600'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.145,0,Math.PI*2); c.fill(); } },
    { code:'EE', name:'Estonie', aliases:['estonie'], region:'Europe', diff:3,
      fact:'Bleu (ciel), noir (terre et forêt hivernale) et blanc (neige et liberté).',
      draw:(c,w,h)=>hTri(c,w,h,'#0072ce','#000000','#ffffff') },
    { code:'LV', name:'Lettonie', aliases:['lettonie'], region:'Europe', diff:3,
      fact:'Son rouge carmin très sombre est appelé « rouge letton » depuis le XIIIe siècle.',
      draw:(c,w,h)=>hTri(c,w,h,'#9e3039','#ffffff','#9e3039',[0.40,0.20,0.40]) },
    { code:'LT', name:'Lituanie', aliases:['lituanie'], region:'Europe', diff:3,
      fact:'Jaune (soleil), vert (forêts) et rouge (sang versé pour le pays).',
      draw:(c,w,h)=>hTri(c,w,h,'#fdb913','#006a44','#c1272d') },
    { code:'BG', name:'Bulgarie', aliases:['bulgarie'], region:'Europe', diff:3,
      fact:'Proche du drapeau russe, mais avec une bande centrale verte.',
      draw:(c,w,h)=>hTri(c,w,h,'#ffffff','#00966e','#d62612') },
    { code:'GE', name:'Géorgie', aliases:['georgie'], region:'Eurasie', diff:3,
      fact:'Le drapeau aux cinq croix associe la croix de Saint-Georges et quatre petites croix.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.fillStyle='#ff0000'; c.fillRect(w*0.5-h*0.09,0,h*0.18,h); c.fillRect(0,h*0.5-h*0.09,w,h*0.18); [[0.22,0.22],[0.78,0.22],[0.22,0.78],[0.78,0.78]].forEach(p=>{ c.fillRect(w*p[0]-h*0.025,h*p[1]-h*0.09,h*0.05,h*0.18); c.fillRect(w*p[0]-h*0.09,h*p[1]-h*0.025,h*0.18,h*0.05); }); } },
    { code:'AM', name:'Arménie', aliases:['armenie'], region:'Eurasie', diff:3,
      fact:'Rouge, bleu et abricot (orange) : la teinte abricot symbolise le génie créatif.',
      draw:(c,w,h)=>hTri(c,w,h,'#d90012','#0033a0','#f2a800') },
    { code:'LU', name:'Luxembourg', aliases:['luxembourg'], region:'Europe', diff:3,
      fact:'Identique à celui des Pays-Bas mais avec un bleu ciel bien plus clair.',
      draw:(c,w,h)=>hTri(c,w,h,'#ea141d','#ffffff','#00a3e0') },
    { code:'BA', name:'Bosnie-Herzégovine', aliases:['bosnie','bosnie herzegovine'], region:'Europe', diff:3,
      fact:'Les étoiles blanches forment une ligne diagonale censée se poursuivre à l’infini.',
      draw:(c,w,h)=>{ c.fillStyle='#002395'; c.fillRect(0,0,w,h); c.fillStyle='#fecb00'; c.beginPath(); c.moveTo(w*0.24,0); c.lineTo(w*0.76,0); c.lineTo(w*0.76,h); c.closePath(); c.fill(); c.fillStyle='#ffffff'; for(let i=0;i<7;i++){ star(c,w*(0.17+i*0.085),h*(0.06+i*0.145),h*0.062,h*0.024,5); c.fill(); } } },
    { code:'SG', name:'Singapour', aliases:['singapour'], region:'Asie', diff:3,
      fact:'Cinq étoiles pour la démocratie, la paix, le progrès, la justice et l’égalité.',
      draw:(c,w,h)=>{ hBi(c,w,h,'#ef3340','#ffffff'); drawCrescentCut(c,w*0.20,h*0.25,h*0.16,h*0.14,h*0.055,'#ef3340','#ffffff'); c.fillStyle='#ffffff'; for(let i=0;i<5;i++){ const a=-Math.PI/2+i*(Math.PI*2/5); star(c,w*0.29+Math.cos(a)*h*0.09,h*0.25+Math.sin(a)*h*0.09,h*0.032,h*0.013,5); c.fill(); } } },
    { code:'MY', name:'Malaisie', aliases:['malaisie'], region:'Asie', diff:3,
      fact:'14 rayures rouges et blanches et une étoile à 14 branches pour les États de la fédération.',
      draw:(c,w,h)=>{ stripes(c,w,h,14,'#cc0001','#ffffff'); c.fillStyle='#010066'; c.fillRect(0,0,w*0.5,h*(8/14)); drawCrescentCut(c,w*0.20,h*0.28,h*0.15,h*0.13,h*0.04,'#010066','#ffcc00'); c.fillStyle='#ffcc00'; star(c,w*0.33,h*0.28,h*0.11,h*0.048,14); c.fill(); } },
    { code:'TW', name:'Taïwan', aliases:['taiwan'], region:'Asie', diff:3,
      fact:'Le soleil blanc à 12 rayons sur fond bleu symbolise les 12 heures traditionnelles.',
      draw:(c,w,h)=>{ c.fillStyle='#fe0000'; c.fillRect(0,0,w,h); c.fillStyle='#000095'; c.fillRect(0,0,w*0.5,h*0.5); c.fillStyle='#ffffff'; star(c,w*0.25,h*0.25,h*0.17,h*0.085,12); c.fill(); c.fillStyle='#000095'; c.beginPath(); c.arc(w*0.25,h*0.25,h*0.095,0,Math.PI*2); c.fill(); c.fillStyle='#ffffff'; c.beginPath(); c.arc(w*0.25,h*0.25,h*0.082,0,Math.PI*2); c.fill(); } },
    { code:'KP', name:'Corée du Nord', aliases:['coree du nord'], region:'Asie', diff:3,
      fact:'Adopté en 1948, il porte une étoile rouge dans un disque blanc décalé.',
      draw:(c,w,h)=>{ const r=[0.16,0.03,0.62,0.03,0.16], cols=['#024fa2','#ffffff','#ed1c27','#ffffff','#024fa2']; let y=0; for(let i=0;i<5;i++){ c.fillStyle=cols[i]; c.fillRect(0,y*h,w,r[i]*h+0.6); y+=r[i]; } c.fillStyle='#ffffff'; c.beginPath(); c.arc(w*0.34,h*0.5,h*0.21,0,Math.PI*2); c.fill(); c.fillStyle='#ed1c27'; star(c,w*0.34,h*0.5,h*0.19,h*0.074,5); c.fill(); } },
    { code:'AE', name:'Émirats arabes unis', aliases:['emirats arabes unis','eau','emirats','dubai'], region:'Moyen-Orient', diff:3,
      fact:'Il réunit les quatre couleurs panarabes : rouge, vert, blanc et noir.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#00732f','#ffffff','#000000'); c.fillStyle='#ff0000'; c.fillRect(0,0,w*0.25,h); } },
    { code:'QA', name:'Qatar', aliases:['qatar'], region:'Moyen-Orient', diff:3,
      fact:'La bordure blanche comporte exactement 9 pointes dentelées sur fond marron.',
      draw:(c,w,h)=>{ c.fillStyle='#8d1b3d'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.28,0); for(let i=0;i<9;i++){ const y0=(i/9)*h, ym=((i+0.5)/9)*h, y1=((i+1)/9)*h; c.lineTo(w*0.36,ym); c.lineTo(w*0.28,y1); } c.lineTo(0,h); c.closePath(); c.fill(); } },
    { code:'JO', name:'Jordanie', aliases:['jordanie'], region:'Moyen-Orient', diff:3,
      fact:'L’étoile à sept pointes sur le triangle rouge symbolise les sept versets d’ouverture du Coran.',
      draw:(c,w,h)=>{ chevronLeft(c,w,h,'#000000','#007a3d','#ffffff','#ce1126'); c.fillStyle='#ffffff'; star(c,w*0.15,h*0.5,h*0.078,h*0.038,7); c.fill(); } },
    { code:'TZ', name:'Tanzanie', aliases:['tanzanie'], region:'Afrique', diff:3,
      fact:'Combiné des drapeaux du Tanganyika (vert/noir) et de Zanzibar (bleu/or).',
      draw:(c,w,h)=>{ c.fillStyle='#1eb53a'; c.beginPath(); c.moveTo(0,0); c.lineTo(w,0); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle='#00a3dd'; c.beginPath(); c.moveTo(w,0); c.lineTo(w,h); c.lineTo(0,h); c.closePath(); c.fill(); c.strokeStyle='#fcd116'; c.lineWidth=h*0.34; c.beginPath(); c.moveTo(0,h); c.lineTo(w,0); c.stroke(); c.strokeStyle='#000000'; c.lineWidth=h*0.22; c.beginPath(); c.moveTo(0,h); c.lineTo(w,0); c.stroke(); } },
    { code:'NA', name:'Namibie', aliases:['namibie'], region:'Afrique', diff:3,
      fact:'Le soleil doré à 12 rayons brille au-dessus de la diagonale rouge et blanche.',
      draw:(c,w,h)=>{ c.fillStyle='#003580'; c.beginPath(); c.moveTo(0,0); c.lineTo(w,0); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle='#009543'; c.beginPath(); c.moveTo(w,0); c.lineTo(w,h); c.lineTo(0,h); c.closePath(); c.fill(); c.strokeStyle='#ffffff'; c.lineWidth=h*0.30; c.beginPath(); c.moveTo(0,h); c.lineTo(w,0); c.stroke(); c.strokeStyle='#d21034'; c.lineWidth=h*0.21; c.beginPath(); c.moveTo(0,h); c.lineTo(w,0); c.stroke(); c.fillStyle='#ffce00'; star(c,w*0.18,h*0.24,h*0.125,h*0.078,12); c.fill(); c.fillStyle='#003580'; c.beginPath(); c.arc(w*0.18,h*0.24,h*0.07,0,Math.PI*2); c.fill(); c.fillStyle='#ffce00'; c.beginPath(); c.arc(w*0.18,h*0.24,h*0.056,0,Math.PI*2); c.fill(); } },
    { code:'ET', name:'Éthiopie', aliases:['ethiopie'], region:'Afrique', diff:3,
      fact:'Ses couleurs vert, jaune et rouge ont inspiré de nombreux autres drapeaux africains.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#078930','#fcdd09','#da121a'); c.fillStyle='#0f47af'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.20,0,Math.PI*2); c.fill(); c.strokeStyle='#fcdd09'; c.lineWidth=h*0.022; star(c,w*0.5,h*0.5,h*0.15,h*0.058,5); c.stroke(); } },
    { code:'ML', name:'Mali', aliases:['mali'], region:'Afrique', diff:3,
      fact:'Vert, jaune et rouge sans étoile centrale (contrairement au Sénégal).',
      draw:(c,w,h)=>vTri(c,w,h,'#14b53a','#fcd116','#ce1126') },
    { code:'GN', name:'Guinée', aliases:['guinee'], region:'Afrique', diff:3,
      fact:'Rouge, jaune et vert verticalement : l’ordre exact inverse du Mali.',
      draw:(c,w,h)=>vTri(c,w,h,'#ce1126','#fcd116','#009460') },
    { code:'GA', name:'Gabon', aliases:['gabon'], region:'Afrique', diff:3,
      fact:'Vert pour la forêt équatoriale, jaune pour l’équateur et bleu pour l’océan Atlantique.',
      draw:(c,w,h)=>hTri(c,w,h,'#009e60','#fcd116','#3a75c4') },
    { code:'PA', name:'Panama', aliases:['panama'], region:'Amériques', diff:3,
      fact:'Les deux étoiles et les quartiers opposés représentent la stabilité politique bipartisane.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w,h); c.fillStyle='#d21034'; c.fillRect(w/2,0,w/2,h/2); c.fillStyle='#005293'; c.fillRect(0,h/2,w/2,h/2); star(c,w*0.25,h*0.25,h*0.12,h*0.047,5); c.fill(); c.fillStyle='#d21034'; star(c,w*0.75,h*0.75,h*0.12,h*0.047,5); c.fill(); } },
    { code:'CR', name:'Costa Rica', aliases:['costa rica'], region:'Amériques', diff:3,
      fact:'La large bande rouge centrale symbolise la générosité et la chaleur du peuple.',
      draw:(c,w,h)=>{ const r=[0.167,0.167,0.332,0.167,0.167], cols=['#002b7f','#ffffff','#ce1126','#ffffff','#002b7f']; let y=0; for(let i=0;i<5;i++){ c.fillStyle=cols[i]; c.fillRect(0,y*h,w,r[i]*h+0.6); y+=r[i]; } } },
    { code:'UY', name:'Uruguay', aliases:['uruguay'], region:'Amériques', diff:3,
      fact:'Neuf rayures bleues et blanches pour les neuf départements d’origine du pays.',
      draw:(c,w,h)=>{ stripes(c,w,h,9,'#ffffff','#0038a8'); c.fillStyle='#ffffff'; c.fillRect(0,0,w*(5/12),h*(5/9)); c.fillStyle='#fcd116'; star(c,w*(5/24),h*(5/18),h*0.15,h*0.085,16); c.fill(); c.beginPath(); c.arc(w*(5/24),h*(5/18),h*0.075,0,Math.PI*2); c.fill(); } },
    { code:'VE', name:'Venezuela', aliases:['venezuela'], region:'Amériques', diff:3,
      fact:'Les huit étoiles blanches en arc honorent les huit provinces de l’indépendance.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ffcc00','#00247d','#cf142b'); c.fillStyle='#ffffff'; for(let i=0;i<8;i++){ const a=Math.PI+0.42+i*0.33; star(c,w*0.5+Math.cos(a)*h*0.23,h*0.60+Math.sin(a)*h*0.23,h*0.032,h*0.013,5,a+Math.PI/2); c.fill(); } } },
    { code:'EC', name:'Équateur', aliases:['equateur'], region:'Amériques', diff:3,
      fact:'Son jaune est deux fois plus large que le bleu et le rouge, avec un écu central.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ffdd00','#034ea2','#ed1c24',[0.50,0.25,0.25]); shield(c,w*0.5,h*0.50,w*0.12,h*0.26,'#73b5e8','#167a3e','#c49400'); } },
    { code:'BO', name:'Bolivie', aliases:['bolivie'], region:'Amériques', diff:3,
      fact:'Rouge (courage), jaune (richesses minérales) et vert (fertilité).',
      draw:(c,w,h)=>hTri(c,w,h,'#d52b1e','#f9e300','#007934') },
    { code:'BS', name:'Bahamas', aliases:['bahamas'], region:'Amériques', diff:3,
      fact:'L’aigue-marine représente la mer des Caraïbes et le jaune les plages de sable.',
      draw:(c,w,h)=>chevronLeft(c,w,h,'#00778b','#00778b','#ffc72c','#000000') },
    { code:'TT', name:'Trinité-et-Tobago', aliases:['trinite','trinite et tobago'], region:'Amériques', diff:3,
      fact:'La diagonale noire bordée de blanc traverse le fond rouge vif.',
      draw:(c,w,h)=>{ c.fillStyle='#ce1126'; c.fillRect(0,0,w,h); c.strokeStyle='#ffffff'; c.lineWidth=h*0.28; c.beginPath(); c.moveTo(w*0.06,0); c.lineTo(w*0.94,h); c.stroke(); c.strokeStyle='#000000'; c.lineWidth=h*0.20; c.beginPath(); c.moveTo(w*0.06,0); c.lineTo(w*0.94,h); c.stroke(); } },
    { code:'PW', name:'Palaos', aliases:['palaos','palau'], region:'Océanie', diff:3,
      fact:'Contrairement au Japon, le disque jaune doré représente la pleine lune sur l’océan.',
      draw:(c,w,h)=>{ c.fillStyle='#0085ca'; c.fillRect(0,0,w,h); c.fillStyle='#ffd100'; c.beginPath(); c.arc(w*0.44,h*0.5,h*0.30,0,Math.PI*2); c.fill(); } },
    { code:'SO', name:'Somalie', aliases:['somalie'], region:'Afrique', diff:3,
      fact:'L’étoile blanche à cinq branches symbolise l’unité des peuples somalis.',
      draw:(c,w,h)=>{ c.fillStyle='#4189dd'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; star(c,w*0.5,h*0.5,h*0.25,h*0.095,5); c.fill(); } },
    { code:'BH', name:'Bahreïn', aliases:['bahrein'], region:'Moyen-Orient', diff:3,
      fact:'Cinq triangles blancs dentelés représentent les cinq piliers de l’islam.',
      draw:(c,w,h)=>{ c.fillStyle='#ce1126'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.25,0); for(let i=0;i<5;i++){ const y0=(i/5)*h, ym=((i+0.5)/5)*h, y1=((i+1)/5)*h; c.lineTo(w*0.38,ym); c.lineTo(w*0.25,y1); } c.lineTo(0,h); c.closePath(); c.fill(); } },
    { code:'KW', name:'Koweït', aliases:['koweit'], region:'Moyen-Orient', diff:3,
      fact:'Adopté en 1961 avec un trapèze noir côté mât.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#007a3d','#ffffff','#ce1126'); c.fillStyle='#000000'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.26,h/3); c.lineTo(w*0.26,(h*2)/3); c.lineTo(0,h); c.closePath(); c.fill(); } },
    { code:'SD', name:'Soudan', aliases:['soudan'], region:'Afrique', diff:3,
      fact:'Triangle vert côté mât sur bandes rouge, blanche et noire.',
      draw:(c,w,h)=>chevronLeft(c,w,h,'#d21034','#000000','#ffffff','#007229') },
    { code:'SL', name:'Sierra Leone', aliases:['sierra leone'], region:'Afrique', diff:3,
      fact:'Vert (agriculture), blanc (justice) et bleu (port naturel de Freetown).',
      draw:(c,w,h)=>hTri(c,w,h,'#1eb53a','#ffffff','#0072c6') },
    { code:'HR', name:'Croatie', aliases:['croatie'], region:'Europe', diff:3,
      fact:'L’échiquier rouge et blanc (šahovnica) est surmonté de cinq blasons régionaux.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ff0000','#ffffff','#171796'); const cx=w*0.5, cy=h*0.52, sw=w*0.14, sh=h*0.32; shield(c,cx,cy,sw,sh,'#ffffff',null,'#171796'); c.save(); c.beginPath(); c.rect(cx-sw/2,cy-sh/2,sw,sh); c.clip(); c.fillStyle='#ff0000'; for(let r=0;r<5;r++) for(let k=0;k<5;k++) if((r+k)%2===0) c.fillRect(cx-sw/2+k*(sw/5),cy-sh/2+r*(sh/5),sw/5,sh/5); c.restore(); c.fillStyle='#0093dd'; c.fillRect(cx-sw*0.48,cy-sh*0.64,sw*0.96,sh*0.16); } },
    { code:'SK', name:'Slovaquie', aliases:['slovaquie'], region:'Europe', diff:3,
      fact:'La double croix blanche se dresse sur trois collines bleues symbolisant les Tatras.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ffffff','#0b4ea2','#ee1c25'); shield(c,w*0.32,h*0.5,w*0.14,h*0.34,'#ee1c25','#0b4ea2','#ffffff'); c.fillStyle='#ffffff'; c.fillRect(w*0.308,h*0.37,w*0.024,h*0.20); c.fillRect(w*0.275,h*0.40,w*0.09,h*0.032); c.fillRect(w*0.265,h*0.46,w*0.11,h*0.032); } },
    { code:'SI', name:'Slovénie', aliases:['slovenie'], region:'Europe', diff:3,
      fact:'Son blason représente les trois sommets du mont Triglav sous trois étoiles dorées.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ffffff','#005da4','#ed1c24'); shield(c,w*0.27,h*0.34,w*0.12,h*0.28,'#005da4','#005da4','#ed1c24'); c.fillStyle='#ffffff'; c.beginPath(); c.moveTo(w*0.22,h*0.42); c.lineTo(w*0.245,h*0.35); c.lineTo(w*0.27,h*0.32); c.lineTo(w*0.295,h*0.35); c.lineTo(w*0.32,h*0.42); c.closePath(); c.fill(); c.fillStyle='#ffdd00'; [[0.245,0.245],[0.295,0.245],[0.27,0.28]].forEach(p=>{ star(c,w*p[0],h*p[1],h*0.02,h*0.008,6); c.fill(); }); } },
    { code:'YE', name:'Yémen', aliases:['yemen'], region:'Moyen-Orient', diff:3,
      fact:'Adopté en 1990 lors de la réunification du Nord et du Sud.',
      draw:(c,w,h)=>hTri(c,w,h,'#ce1126','#ffffff','#000000') },
    { code:'IQ', name:'Irak', aliases:['irak'], region:'Moyen-Orient', diff:3,
      fact:'L’inscription verte au centre signifie « Allahu Akbar » en écriture koufique.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ce1126','#ffffff','#000000'); c.fillStyle='#007a3d'; for(let i=0;i<6;i++) c.fillRect(w*(0.30+i*0.072),h*0.42,w*0.045,h*0.15); } }
  ];

  // Drapeaux complémentaires pour atteindre 120 entrées variées
  const EXTRA = [
    { code:'MG', name:'Madagascar', aliases:['madagascar'], region:'Afrique', diff:2,
      fact:'Blanc, rouge et vert rappellent les anciens royaumes malgaches et le sud-est asiatique.',
      draw:(c,w,h)=>{ c.fillStyle='#ffffff'; c.fillRect(0,0,w*0.33,h); c.fillStyle='#fc3d32'; c.fillRect(w*0.33,0,w*0.67,h*0.5); c.fillStyle='#007e3a'; c.fillRect(w*0.33,h*0.5,w*0.67,h*0.5); } },
    { code:'MU', name:'Maurice', aliases:['ile maurice','maurice'], region:'Afrique', diff:3,
      fact:'Quatre bandes horizontales : rouge, bleu, jaune et vert.',
      draw:(c,w,h)=>{ ['#ea2839','#1a206d','#ffd500','#00a551'].forEach((col,i)=>{ c.fillStyle=col; c.fillRect(0,i*(h/4),w,h/4+0.6); }); } },
    { code:'LA', name:'Laos', aliases:['laos'], region:'Asie', diff:3,
      fact:'Le grand disque blanc symbolise la pleine lune brillant sur le Mékong.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#ce1126','#002868','#ce1126',[0.25,0.50,0.25]); c.fillStyle='#ffffff'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.20,0,Math.PI*2); c.fill(); } },
    { code:'MM', name:'Myanmar', aliases:['birmanie','myanmar'], region:'Asie', diff:3,
      fact:'Introduit en 2010 avec une grande étoile blanche au centre.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#fecb00','#34b233','#ea2839'); c.fillStyle='#ffffff'; star(c,w*0.5,h*0.5,h*0.27,h*0.105,5); c.fill(); } },
    { code:'BW', name:'Botswana', aliases:['botswana'], region:'Afrique', diff:3,
      fact:'La bande noire bordée de blanc symbolise l’harmonie raciale sur le ciel bleu.',
      draw:(c,w,h)=>{ const r=[0.375,0.042,0.166,0.042,0.375], cols=['#75aadb','#ffffff','#000000','#ffffff','#75aadb']; let y=0; for(let i=0;i<5;i++){ c.fillStyle=cols[i]; c.fillRect(0,y*h,w,r[i]*h+0.6); y+=r[i]; } } },
    { code:'AZ', name:'Azerbaïdjan', aliases:['azerbaidjan'], region:'Eurasie', diff:3,
      fact:'Croissant blanc et étoile à huit branches sur bleu ciel, rouge et vert.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#00b5e2','#ef3340','#509e2f'); drawCrescentCut(c,w*0.48,h*0.5,h*0.135,h*0.11,h*0.036,'#ef3340','#ffffff'); c.fillStyle='#ffffff'; star(c,w*0.56,h*0.5,h*0.058,h*0.025,8); c.fill(); } },
    { code:'BB', name:'Barbade', aliases:['barbade'], region:'Amériques', diff:2,
      fact:'Le trident brisé au centre symbolise la rupture avec le passé colonial britannique.',
      draw:(c,w,h)=>{ vTri(c,w,h,'#00267f','#ffc726','#00267f'); c.fillStyle='#000000'; c.fillRect(w*0.488,h*0.30,w*0.024,h*0.42); c.beginPath(); c.moveTo(w*0.5,h*0.24); c.lineTo(w*0.535,h*0.35); c.lineTo(w*0.465,h*0.35); c.closePath(); c.fill(); c.strokeStyle='#000000'; c.lineWidth=w*0.022; c.beginPath(); c.moveTo(w*0.41,h*0.34); c.quadraticCurveTo(w*0.41,h*0.56,w*0.5,h*0.56); c.quadraticCurveTo(w*0.59,h*0.56,w*0.59,h*0.34); c.stroke(); } },
    { code:'UZ', name:'Ouzbékistan', aliases:['ouzbekistan'], region:'Asie', diff:3,
      fact:'Douze étoiles blanches représentent les douze régions historiques du pays.',
      draw:(c,w,h)=>{ const r=[0.32,0.025,0.31,0.025,0.32], cols=['#1eb53a','#ce1126','#ffffff','#ce1126','#0099b5']; let y=0; for(let i=0;i<5;i++){ c.fillStyle=cols[4-i]; c.fillRect(0,y*h,w,r[i]*h+0.6); y+=r[i]; } drawCrescentCut(c,w*0.14,h*0.16,h*0.11,h*0.095,h*0.03,'#0099b5','#ffffff'); c.fillStyle='#ffffff'; const uzRows=[[3,0.295,0.072],[4,0.25,0.155],[5,0.205,0.238]]; uzRows.forEach(([cnt,startX,ry])=>{ for(let k=0;k<cnt;k++){ star(c,w*(startX+k*0.045),h*ry,h*0.021,h*0.009,5); c.fill(); } }); } },
    { code:'LY', name:'Libye', aliases:['libye'], region:'Afrique', diff:3,
      fact:'Bande noire centrale large avec croissant et étoile blancs.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#e70013','#000000','#239e46',[0.25,0.50,0.25]); drawCrescentCut(c,w*0.48,h*0.5,h*0.15,h*0.125,h*0.04,'#000000','#ffffff'); c.fillStyle='#ffffff'; star(c,w*0.55,h*0.5,h*0.065,h*0.025,5,-0.3); c.fill(); } },
    { code:'TG', name:'Togo', aliases:['togo'], region:'Afrique', diff:3,
      fact:'Cinq bandes vertes et jaunes avec une étoile blanche sur canton rouge.',
      draw:(c,w,h)=>{ stripes(c,w,h,5,'#006a4e','#ffce00'); c.fillStyle='#d21034'; c.fillRect(0,0,w*0.36,h*0.60); c.fillStyle='#ffffff'; star(c,w*0.18,h*0.30,h*0.14,h*0.055,5); c.fill(); } },
    { code:'LR', name:'Liberia', aliases:['liberia'], region:'Afrique', diff:3,
      fact:'11 rayures et une étoile blanche unique en référence à l’indépendance de 1847.',
      draw:(c,w,h)=>{ stripes(c,w,h,11,'#bf0a30','#ffffff'); c.fillStyle='#002868'; c.fillRect(0,0,w*0.36,h*(5/11)); c.fillStyle='#ffffff'; star(c,w*0.18,h*(2.5/11),h*0.14,h*0.055,5); c.fill(); } },
    { code:'NE', name:'Niger', aliases:['niger'], region:'Afrique', diff:3,
      fact:'Le disque orange au centre symbolise le soleil sur la bande blanche du fleuve Niger.',
      draw:(c,w,h)=>{ hTri(c,w,h,'#e05206','#ffffff','#0db02b'); c.fillStyle='#e05206'; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.125,0,Math.PI*2); c.fill(); } },
    { code:'BJ', name:'Bénin', aliases:['benin'], region:'Afrique', diff:3,
      fact:'Une large bande verticale verte côté mât rejoint les bandes jaune et rouge.',
      draw:(c,w,h)=>{ c.fillStyle='#008751'; c.fillRect(0,0,w*0.40,h); c.fillStyle='#fcd116'; c.fillRect(w*0.40,0,w*0.60,h*0.5); c.fillStyle='#e8112d'; c.fillRect(w*0.40,h*0.5,w*0.60,h*0.5); } },
    { code:'CG', name:'Congo', aliases:['congo','republique du congo'], region:'Afrique', diff:3,
      fact:'Divisé en diagonale par une bande jaune entre un triangle vert et un rouge.',
      draw:(c,w,h)=>{ c.fillStyle='#009543'; c.beginPath(); c.moveTo(0,0); c.lineTo(w*0.66,0); c.lineTo(0,h); c.closePath(); c.fill(); c.fillStyle='#dc241f'; c.beginPath(); c.moveTo(w,0); c.lineTo(w,h); c.lineTo(w*0.34,h); c.closePath(); c.fill(); c.fillStyle='#fbde4a'; c.beginPath(); c.moveTo(w*0.66,0); c.lineTo(w,0); c.lineTo(w*0.34,h); c.lineTo(0,h); c.closePath(); c.fill(); } },
    { code:'EU', name:'Union européenne', aliases:['europe','ue'], region:'Institution', diff:2,
      fact:'Les 12 étoiles d’or en cercle incarnent la solidarité et la perfection, pas le nombre d’États.',
      draw:(c,w,h)=>{ c.fillStyle='#003399'; c.fillRect(0,0,w,h); c.fillStyle='#ffcc00'; for(let i=0;i<12;i++){ const a=i*(Math.PI/6)-Math.PI/2; star(c,w*0.5+Math.cos(a)*h*0.33,h*0.5+Math.sin(a)*h*0.33,h*0.048,h*0.019,5); c.fill(); } } },
    { code:'GL', name:'Groenland', aliases:['groenland'], region:'Amériques', diff:2,
      fact:'Conçu en 1985, il évoque la banquise et le soleil couchant arctique.',
      draw:(c,w,h)=>{ hBi(c,w,h,'#ffffff','#d00c33'); c.fillStyle='#d00c33'; c.beginPath(); c.arc(w*0.39,h*0.5,h*0.28,Math.PI,0); c.fill(); c.fillStyle='#ffffff'; c.beginPath(); c.arc(w*0.39,h*0.5,h*0.28,0,Math.PI); c.fill(); } },
    { code:'TO', name:'Tonga', aliases:['tonga'], region:'Océanie', diff:3,
      fact:'Croix rouge dans un canton blanc (inverse du drapeau suisse) sur fond rouge.',
      draw:(c,w,h)=>{ c.fillStyle='#c10000'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; c.fillRect(0,0,w*0.42,h*0.5); c.fillStyle='#c10000'; c.fillRect(w*0.21-h*0.045,h*0.08,h*0.09,h*0.34); c.fillRect(w*0.21-h*0.17,h*0.25-h*0.045,h*0.34,h*0.09); } },
    { code:'MV', name:'Maldives', aliases:['maldives'], region:'Asie', diff:3,
      fact:'Rectangle vert bordé de rouge avec croissant blanc orienté à droite.',
      draw:(c,w,h)=>{ c.fillStyle='#d21034'; c.fillRect(0,0,w,h); c.fillStyle='#007e3a'; c.fillRect(w*0.17,h*0.25,w*0.66,h*0.50); drawCrescentCut(c,w*0.52,h*0.5,h*0.17,h*0.155,h*0.055,'#007e3a','#ffffff'); } }
  ];

  // Dédoublonnage propre et fusion
  const seen = new Set();
  const ALL = [];
  for(const item of [...LIST, ...EXTRA]){
    if(seen.has(item.name)) continue;
    seen.add(item.name);
    ALL.push(item);
  }

  function norm(str){
    return (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/['’\-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function matchFlags(query, limit){
    const q = norm(query);
    if(!q) return [];
    const exact = [], starts = [], contains = [];
    for(const f of ALL){
      const names = [f.name, ...(f.aliases || [])].map(norm);
      if(names.some(n => n === q)) exact.push(f);
      else if(names.some(n => n.startsWith(q))) starts.push(f);
      else if(names.some(n => n.includes(q))) contains.push(f);
    }
    return [...exact, ...starts, ...contains].slice(0, limit || 5);
  }

  function isGuessCorrect(flag, input){
    const q = norm(input);
    if(!q) return false;
    const names = [flag.name, ...(flag.aliases || [])].map(norm);
    return names.includes(q);
  }

  function renderToCanvas(flag, w, h){
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    flag.draw(ctx, w, h);
    // Légère trame textile réaliste ultra-subtile (1.5 % opacité) pour sublimer les couleurs
    ctx.fillStyle = 'rgba(0,0,0,0.03)';
    for(let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
    return c;
  }

  return {
    ALL,
    norm,
    matchFlags,
    isGuessCorrect,
    renderToCanvas,
    helpers: { star, vTri, hTri, hBi, nordic, unionJack, chevronLeft, crescentAndStar, drawCrescentCut, shield, stripes }
  };
})();
