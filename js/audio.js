/* === TESSERA // FOLEY WEB AUDIO : PLUME, PAPIER, PIÈCES & PIP === */
window.TESSERA_AUDIO = (function(){
  let ctx = null;
  let noiseBuf = null;
  let muted = false;
  let onPulse = null;

  try { muted = localStorage.getItem('tessera_muted') === '1'; } catch(e){}

  function setPulseHandler(fn){ onPulse = fn; }
  function pulse(){ if(onPulse && !muted) onPulse(); }

  function unlock(){
    if(muted) return;
    const C = window.AudioContext || window.webkitAudioContext;
    if(!C) return;
    if(!ctx) ctx = new C();
    if(ctx.state === 'suspended') ctx.resume().catch(()=>{});
  }
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  function ensure(){
    if(muted) return null;
    if(!ctx){
      const C = window.AudioContext || window.webkitAudioContext;
      if(!C) return null;
      ctx = new C();
    }
    if(ctx.state === 'suspended'){
      ctx.resume().catch(()=>{});
      if(ctx.state !== 'running') return null;
    }
    return ctx;
  }

  function getNoiseBuffer(c){
    if(noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
    const len = Math.floor(c.sampleRate * 0.12);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for(let i = 0; i < len; i++){
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.24));
    }
    noiseBuf = buf;
    return buf;
  }

  function isMuted(){ return muted; }
  function toggleMute(){
    muted = !muted;
    try { localStorage.setItem('tessera_muted', muted ? '1' : '0'); } catch(e){}
    if(!muted){ unlock(); playClick(); }
    return muted;
  }

  function tone(freq, dur, type, vol, endFreq, delay){
    const c = ensure();
    if(!c) return;
    const t = c.currentTime + (delay || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(Math.max(25, freq), t);
    if(endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t + dur);
    g.gain.setValueAtTime(Math.max(0.0008, vol || 0.1), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.025);
  }

  function noise(centerFreq, q, dur, vol, delay){
    const c = ensure();
    if(!c) return;
    const t = c.currentTime + (delay || 0);
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(centerFreq, t);
    filter.Q.setValueAtTime(q || 3.0, t);
    const g = c.createGain();
    g.gain.setValueAtTime(Math.max(0.0008, vol || 0.1), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter); filter.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + dur + 0.02);
  }

  function playHover(){
    noise(2400, 6.0, 0.016, 0.03);
    tone(640, 0.024, 'sine', 0.022, 760);
  }

  function playClick(){
    pulse();
    noise(1650, 4.0, 0.026, 0.075);
    tone(410, 0.042, 'triangle', 0.07, 590);
  }

  function playPaperFlip(){
    pulse();
    noise(1050, 1.3, 0.08, 0.10);
    noise(2500, 2.0, 0.055, 0.055, 0.028);
  }

  function playSwoosh(){
    pulse();
    const c = ensure();
    if(!c) return;
    const t = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = getNoiseBuffer(c);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(340, t);
    f.frequency.exponentialRampToValueAtTime(1850, t + 0.15);
    f.Q.setValueAtTime(1.5, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0.085, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start(t); src.stop(t + 0.18);
  }

  function playKeyTick(){
    noise(2750, 5.5, 0.014, 0.03);
    tone(500 + Math.random() * 140, 0.02, 'triangle', 0.02, 410);
  }

  // Petit roucoulement curieux quand on clique sur Pip le pigeon !
  function playBoing(){
    pulse();
    tone(520, 0.09, 'sine', 0.08, 720);
    tone(660, 0.11, 'triangle', 0.065, 580, 0.07);
    tone(790, 0.08, 'sine', 0.055, 920, 0.14);
  }

  function playPick(){
    pulse();
    noise(1850, 4.4, 0.028, 0.08);
    tone(330, 0.042, 'triangle', 0.06, 460);
  }

  function playRotate(){
    pulse();
    noise(2200, 5.0, 0.026, 0.075);
    tone(470, 0.048, 'sine', 0.06, 660, 0.008);
  }

  function playShuffle(){
    pulse();
    for(let i = 0; i < 4; i++){
      noise(1200 + i * 380, 3.0, 0.03, 0.07, i * 0.038);
      tone(300 + i * 95, 0.03, 'triangle', 0.038, 380 + i * 100, i * 0.038);
    }
  }

  function playSnap(ratio, combo){
    pulse();
    const p = Math.min(1, ratio || 0);
    const boost = Math.min(6, combo || 0) * 36;
    const base = 310 + p * 175 + boost;
    noise(1650 + p * 480, 4.2, 0.045, 0.16);
    tone(base, 0.10, 'triangle', 0.135, base * 1.24);
    tone(base * 1.5, 0.085, 'sine', 0.08, base * 1.6, 0.022);
    if((combo || 0) >= 3){
      tone(base * 2, 0.12, 'triangle', 0.08, base * 2.15, 0.05);
    }
  }

  function playFever(combo){
    pulse();
    const lift = Math.min(6, combo || 3) * 28;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f + lift, 0.18, 'triangle', 0.10, (f + lift) * 1.02, i * 0.055);
      noise(2200 + i * 260, 5.0, 0.025, 0.045, i * 0.055);
    });
  }

  function playWrongDrop(){
    pulse();
    noise(420, 2.0, 0.06, 0.11);
    tone(190, 0.13, 'triangle', 0.11, 108);
    tone(145, 0.11, 'sine', 0.075, 92, 0.04);
  }

  function playPuzzleComplete(){
    pulse();
    [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
      noise(1850 + i * 220, 5.0, 0.028, 0.055, i * 0.06);
      tone(f, 0.28, 'triangle', 0.115, f * 1.01, i * 0.06);
      tone(f * 2, 0.16, 'sine', 0.035, null, i * 0.06);
    });
  }

  function playWrongGuess(){
    pulse();
    tone(215, 0.14, 'sawtooth', 0.075, 158);
    tone(162, 0.22, 'triangle', 0.11, 104, 0.085);
  }

  function playReveal(perfect){
    pulse();
    noise(260, 1.4, 0.08, 0.15);
    tone(130, 0.11, 'sine', 0.14, 58);
    const notes = perfect ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440, 554.37, 659.25];
    notes.forEach((f, i) => {
      tone(f, 0.34, 'triangle', 0.11, null, 0.06 + i * 0.068);
      tone(f * 2, 0.18, 'sine', 0.035, null, 0.06 + i * 0.068);
    });
  }

  function playGiveUp(){
    pulse();
    [330, 277.18, 220].forEach((f, i) => {
      tone(f, 0.24, 'triangle', 0.09, f * 0.92, i * 0.095);
    });
  }

  function playTick(){
    noise(2600, 7.0, 0.02, 0.06);
    tone(820, 0.024, 'sine', 0.032, 760);
  }

  return {
    isMuted, toggleMute, setPulseHandler, unlock,
    playHover, playClick, playPaperFlip, playSwoosh, playKeyTick, playBoing,
    playPick, playRotate, playShuffle, playSnap, playFever, playWrongDrop,
    playPuzzleComplete, playWrongGuess, playReveal, playGiveUp, playTick
  };
})();
