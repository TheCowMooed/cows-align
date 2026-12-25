// ---------- Moosic ----------
// Every place has its own tune, played note by note, a quarter of a second ahead of time.
// Lines and chords are written out: a word is one step, `-` holds the note before it, `.` is a rest, and `/` splits a bar between two chords.
const moosic = (() => {
  let out, tone, noise, deck = null, loud = 0, bright = 16000, quiet = 0, heard = 0;

  // ----- Instruments: (where to, when, pitch as a MIDI number, how long, how loud) -----
  const hertz = n => 440 * 2 ** ((n - 69) / 12);
  // `hold` keeps the note up until its end, otherwise it dies away like a string. `bend` and `cuts` are what pitch and brightness go through.
  function voice(to, t, type, f, long, vol, { attack = 0.006, hold = false, cuts = [2500], bend = [1], wobble = 0 } = {}) {
    const osc = audio.createOscillator(), filter = audio.createBiquadFilter(), gain = audio.createGain(), { gain: g } = gain;
    const go = (param, list) => {
      param.setValueAtTime(list[0], t);
      list.slice(1).forEach((v, i) => param.exponentialRampToValueAtTime(v, t + long * (i + 1) / (list.length - 1)));
    };
    osc.type = type;
    filter.type = 'lowpass';
    go(osc.frequency, bend.map(k => k * f));
    go(filter.frequency, cuts);
    g.setValueAtTime(0.0001, t);
    g.exponentialRampToValueAtTime(vol, t + attack);
    if (hold) g.setValueAtTime(vol, t + Math.max(attack, long * 0.75));
    g.exponentialRampToValueAtTime(0.0001, t + long);
    if (wobble) {
      const lfo = audio.createOscillator(), deep = audio.createGain();
      lfo.frequency.value = 5.5;
      deep.gain.value = wobble;
      lfo.connect(deep).connect(osc.detune);
      lfo.start(t);
      lfo.stop(t + long + 0.05);
    }
    osc.connect(filter).connect(gain).connect(to);
    osc.start(t);
    osc.stop(t + long + 0.05);
  }
  // A puff of noise, for drums
  function hiss(to, t, long, vol, type, f) {
    const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    src.buffer = noise;
    filter.type = type;
    filter.frequency.value = f;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + long);
    src.connect(filter).connect(gain).connect(to);
    src.start(t, Math.random() * 0.5, long + 0.05);
  }
  const banjo = (to, t, n, long, vol) => {
    voice(to, t, 'triangle', hertz(n), 0.5, vol, { cuts: [3200, 900] });
    voice(to, t, 'square', hertz(n), 0.16, vol * 0.3, { cuts: [4000, 900] });
  };
  const whistle = (to, t, n, long, vol) => voice(to, t, 'sine', hertz(n), long, vol * 0.75, { attack: 0.04, hold: true, wobble: 14 });
  const chime = (to, t, n, long, vol) => [[1, 1.3, 1], [2.76, 0.5, 0.28], [5.4, 0.2, 0.12]].forEach(([k, sec, v]) => voice(to, t, 'sine', hertz(n) * k, sec, vol * v, { cuts: [12000] }));
  const fiddle = (to, t, n, long, vol) => voice(to, t, 'sawtooth', hertz(n), long, vol, { attack: 0.035, hold: true, cuts: [1500, 2400, 1700], wobble: 11 });
  const organ = (to, t, n, long, vol) => {
    voice(to, t, 'square', hertz(n), long, vol * 0.45, { attack: 0.012, hold: true, cuts: [1900] });
    voice(to, t, 'sine', hertz(n + 12), long, vol * 0.5, { attack: 0.012, hold: true, cuts: [5000] });
  };
  const brass = (to, t, n, long, vol) => [-1, 1].forEach(s => voice(to, t, 'sawtooth', hertz(n + s * 0.06), long, vol * 0.68, { attack: 0.025, hold: true, cuts: [700, 2600, 1500] }));
  const bottles = (to, t, n, long, vol) => {   // a stick on glass
    voice(to, t, 'sine', hertz(n), 0.45, vol * 1.1, { cuts: [9000] });
    voice(to, t, 'triangle', hertz(n) * 3.9, 0.09, vol * 0.35, { cuts: [9000] });
  };
  // A cow that sings: it slides up into its note, opens its mouth, and sags at the end
  const cow = (to, t, n, long, vol) => {
    const sec = Math.max(long, 0.24);
    voice(to, t, 'sawtooth', hertz(n), sec, vol * 0.85, { attack: 0.05, hold: true, cuts: [380, 1000, 1100, 800, 420], bend: [0.8, 1, 1.01, 1, 0.86], wobble: 9 });
    voice(to, t, 'triangle', hertz(n - 12), sec, vol * 0.45, { attack: 0.05, hold: true, cuts: [500], bend: [0.8, 1, 1.01, 1, 0.86] });
  };
  const bass = (to, t, n, long, vol) => voice(to, t, 'triangle', hertz(n), Math.max(long, 0.22), vol, { cuts: [900, 350] });
  const growl = (to, t, n, long, vol) => voice(to, t, 'sawtooth', hertz(n), Math.max(long, 0.16), vol * 0.7, { cuts: [900, 260] });
  // Drums: (where to, when, how loud)
  const boom = (to, t, vol) => voice(to, t, 'sine', 48, 0.2, vol, { bend: [2.9, 1, 0.9], cuts: [2000] });
  const snare = (to, t, vol) => { hiss(to, t, 0.13, vol * 0.8, 'highpass', 1600); voice(to, t, 'triangle', 190, 0.09, vol * 0.6, { bend: [1.2, 0.8] }); };
  const brush = (to, t, vol) => hiss(to, t, 0.07, vol, 'highpass', 5200);
  const sleigh = (to, t, vol) => hiss(to, t, 0.11, vol, 'highpass', 7800);
  const steam = (to, t, vol) => hiss(to, t, 0.26, vol, 'bandpass', 3600);
  const cowbell = (to, t, vol) => [562, 845].forEach(f => voice(to, t, 'square', f, 0.17, vol * 0.5, { attack: 0.002, cuts: [5200, 1400] }));
  const clop = (to, t, vol, high) => voice(to, t, 'triangle', high ? 980 : 720, 0.055, vol, { attack: 0.002, bend: [1.25, 0.8], cuts: [5000] });
  const clank = (to, t, vol) => [431, 1117, 1893].forEach((f, i) => voice(to, t, 'square', f, 0.08 + 0.05 * i, vol * 0.3, { attack: 0.002, cuts: [7000, 2500] }));

  // ----- Reading what is written -----
  const LETTERS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const letter = (l, sign) => LETTERS[l] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0);
  const pitch = word => { const [, l, sign, octave] = word.match(/^([A-G])([#b]?)(\d)$/); return letter(l, sign) + 12 * (Number(octave) + 1); };
  const KINDS = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11] };
  const chord = word => { const [, l, sign, kind] = word.match(/^([A-G])([#b]?)(.*)$/); return { root: letter(l, sign), kind: KINDS[kind] }; };
  // Note i of a chord, counted up from its root, which is put within an octave above `low`
  const from = (c, i, low) => low + ((c.root - low) % 12 + 12) % 12 + c.kind[i % c.kind.length] + 12 * Math.floor(i / c.kind.length);
  // All its notes within one octave above `low`, so that the hand hardly moves from chord to chord
  const near = (c, low) => c.kind.map(k => low + ((c.root + k - low) % 12 + 12) % 12);
  // Puts the parts one after another. `form` has the name of a part and who plays its line, how many octaves up or down, and how much louder.
  function compose({ steps, parts, form, ...rest }) {
    const bars = form.flatMap(([name, by, up = 0, more = 1]) => {
      const { chords, line } = parts[name], words = line.trim().split(/\s+/), all = chords.trim().split(/\s+/);
      if (words.length !== all.length * steps) throw new Error(`Part ${name} has ${words.length} steps in ${all.length} bars`);
      return all.map((c, i) => ({
        name, i, last: i === all.length - 1, chords: c.split('/').map(chord),
        notes: Array.from({ length: steps }, (_, s) => {
          const k = i * steps + s;
          if (words[k] === '-' || words[k] === '.') return null;
          let long = 1;
          while (words[k + long] === '-') long++;
          return { n: pitch(words[k]) + 12 * up, long, by, more };
        }),
      }));
    });
    return { steps, bars, swing: 0, ...rest };
  }

  // ----- The tunes. `sec` is how long a step takes, and `back` plays everything behind the line. -----
  const TUNES = {
    // Main Square: a lazy picnic with a ukulele
    square: compose({ steps: 8, sec: 60 / 104 / 2, swing: 0.24, vol: 0.1,
      parts: {
        a: { chords: 'C Am F G C Am F/G C', line: `
          E5 - G5 - . E5 D5 C5   A4 - C5 - - - . .   A4 - C5 - . A4 C5 D5   D5 - B4 - G4 - . .
          E5 - G5 - . E5 D5 C5   E5 - C5 - A4 - . A4   A4 C5 - A4 B4 D5 - B4   C5 - - - - . . .` },
        b: { chords: 'Em F C G Am Dm F G7', line: `
          B4 - E5 - G5 - E5 -   F5 - - D5 C5 - A4 -   E5 - - D5 C5 - G4 -   D5 - - - . . G4 B4
          C5 - E5 - A5 - E5 -   F5 - - E5 D5 - A4 -   C5 - A4 - C5 - D5 -   D5 - B4 - D5 - F5 -` },
      },
      form: [['a', whistle], ['a', chime, 0, 1.3], ['b', whistle], ['a', cow, -1], ['b', fiddle], ['a', whistle]],
      back(to, t, s, c, bar, sec) {
        if (s === 0 || s === 4) bass(to, t, from(c, s ? 2 : 0, 36), sec * 1.6, 0.2);
        if (s % 4 === 2 || s === 7) near(c, 60).forEach((n, i) => banjo(to, t + i * 0.014, n, sec, s === 7 ? 0.02 : 0.034));
        if (s % 2 === 0) clop(to, t, s % 4 ? 0.05 : 0.03, s % 4);
        if (s % 2 && bar.name === 'b') brush(to, t, 0.012);
        if (bar.last && s === 6) cowbell(to, t, 0.045);
      } }),

    // Grassy Plains: a hoedown
    plains: compose({ steps: 8, sec: 60 / 134 / 2, vol: 0.085,
      parts: {
        a: { chords: 'G G C G G Em C/D G', line: `
          D5 - B4 D5 G5 - D5 -   B4 - D5 B4 G4 - - .   E5 - C5 E5 G5 - E5 -   D5 - B4 - G4 - - .
          D5 - B4 D5 G5 - D5 -   E5 - G5 E5 B4 - - .   C5 E5 G5 E5 F#5 D5 A4 D5   G5 - - - G4 - . .` },
        b: { chords: 'C G D G C G A7 D', line: `
          G5 - E5 - C5 - E5 G5   B5 - G5 - D5 - - .   A5 - F#5 - D5 - F#5 A5   G5 - D5 - B4 - - .
          E5 - G5 - C5 - G4 C5   B4 - D5 - G4 - B4 D5   C#5 E5 A5 - G5 E5 C#5 -   D5 - F#5 - A5 - F#5 -` },
      },
      form: [['a', fiddle], ['a', banjo, 0, 1.9], ['b', fiddle], ['a', cow, -1], ['b', whistle], ['a', fiddle]],
      back(to, t, s, c, bar, sec) {
        if (s === 0 || s === 4) { bass(to, t, from(c, s ? 2 : 0, 36), sec * 1.5, 0.2); boom(to, t, 0.13); }
        banjo(to, t, from(c, [0, 1, 2, 3, 1, 2, 3, 2][s], 55), sec, s % 4 ? 0.024 : 0.034);   // a roll
        if (s % 4 === 2) snare(to, t, 0.05);
        if (s % 2) brush(to, t, 0.022);
        if (bar.i % 4 === 3 && (s === 4 || s === 6 || s === 7)) cowbell(to, t, 0.045);
      } }),

    // Frosty Peaks: a music box in the snow, in three
    peaks: compose({ steps: 6, sec: 60 / 164 / 2, vol: 0.085,
      parts: {
        a: { chords: 'Am F C G Am F E E Am F C G Dm E Am Am', line: `
          E5 - - A5 - E5   C5 - - F5 - -   E5 - - G5 - E5   D5 - - B4 - -   C5 - - E5 - C5   A4 - - C5 - -   B4 - C5 B4 - G#4   E4 - - - . .
          E5 - - A5 - E5   F5 - - C5 - F5   G5 - - E5 - C5   D5 - - G5 - D5   F5 - - D5 - F5   E5 - G#4 B4 - E5   A5 - - - - -   . . . E5 - -` },
        b: { chords: 'F G C Am F G C C F G Em Am Dm F E E', line: `
          A5 - C6 - A5 F5   G5 - - D5 - -   E5 - G5 - E5 C5   A4 - - - - -   F5 - A5 - F5 C5   D5 - - G5 - -   E5 - - - - D5   C5 - - - . .
          A5 - C6 - A5 F5   B5 - - G5 - D5   G5 - B5 - G5 E5   C5 - - E5 - -   D5 - F5 - A5 -   C6 - - A5 - F5   G#5 - - B5 - -   E5 - D5 B4 - G#4` },
      },
      form: [['a', chime, 0, 1.25], ['b', whistle], ['a', fiddle], ['b', chime, 0, 1.25]],
      back(to, t, s, c, bar, sec) {
        if (s === 0) { bass(to, t, from(c, bar.i % 2 ? 2 : 0, 36), sec * 4, 0.19); boom(to, t, 0.07); }
        chime(to, t, from(c, [0, 1, 2, 3, 2, 1][s], 60), sec, 0.017);
        if (s === 2 || s === 4) near(c, 57).forEach(n => banjo(to, t, n, sec, 0.018));
        if (s % 2 === 0) sleigh(to, t, s ? 0.017 : 0.03);
        if (bar.last && s === 2) cow(to, t, from(c, 0, 45), sec * 4, 0.035);
      } }),

    // Moojave Desert: a cowboy who rides past, and then the circus is in town
    desert: compose({ steps: 8, sec: 60 / 152 / 2, vol: 0.085,
      parts: {
        a: { chords: 'Em Em Am Em Em G B7 Em', line: `
          B4 - - E5 - - F#5 -   G5 - F#5 E5 B4 - - -   C5 - - E5 - - A5 -   G5 - F#5 E5 - - - .
          B4 - - E5 - - F#5 -   G5 - A5 B5 - - D5 -   A5 - F#5 - D#5 - B4 -   E5 - - - - - . .` },
        b: { chords: 'G G D7 D7 G E7 Am/D7 G/B7', line: `
          G5 F#5 G5 - D5 - B4 -   D5 C#5 D5 - B4 - G4 -   A4 - C5 - F#5 - A5 -   F#5 - D5 - C5 - A4 -
          G5 F#5 G5 - D5 - B4 -   E5 D#5 E5 - G#5 - B5 -   C6 - A5 - F#5 - D5 -   G5 - . . B4 - D#5 -` },
      },
      form: [['a', whistle], ['a', fiddle], ['b', organ], ['a', brass, -1], ['b', organ], ['b', cow, -1]],
      back(to, t, s, c, bar, sec) {
        const fair = bar.name === 'b';
        if (s === 0 || s === 4) { bass(to, t, from(c, s ? 2 : 0, 36), sec * 1.6, 0.2); boom(to, t, fair ? 0.14 : 0.08); }
        if (fair && s % 4 === 2) { near(c, 59).forEach(n => organ(to, t, n, sec * 0.8, 0.026)); snare(to, t, 0.045); }
        if (!fair && s % 2 === 0) near(c, 52).forEach((n, i) => banjo(to, t + i * 0.012, n, sec, s % 4 ? 0.026 : 0.014));
        if (!fair && s % 4 !== 1) clop(to, t, s % 4 ? 0.05 : 0.07, s % 4 === 2);   // a gallop
        if (fair && bar.i % 2 && s === 6) cowbell(to, t, 0.05);
        if (!fair && bar.last && s === 4) cowbell(to, t, 0.04);
      } }),

    // Mount Moocano: it rumbles
    moocano: compose({ steps: 8, sec: 60 / 156 / 2, vol: 0.085,
      parts: {
        a: { chords: 'Dm Dm Bb C Dm Dm Gm A', line: `
          D5 - - F5 - - A5 -   A5 - G5 - F5 - D5 -   D5 - - F5 - - Bb5 -   G5 - E5 - C5 - E5 -
          F5 - - D5 - - A4 -   D5 - E5 - F5 - A5 -   Bb5 - A5 - G5 - D5 -   C#5 - - E5 - - A5 -` },
        b: { chords: 'Bb C F Dm Gm Bb A A7', line: `
          F5 - - - D5 - F5 -   G5 - - - E5 - G5 -   A5 - - - F5 - C5 -   D5 - - - A4 - D5 -
          G5 - - - Bb5 - G5 -   F5 - - - D5 - Bb4 -   E5 - C#5 - A4 - C#5 -   E5 - G5 - A5 - - -` },
      },
      form: [['a', brass], ['a', organ], ['b', brass], ['a', cow, -1], ['b', fiddle], ['a', brass]],
      back(to, t, s, c, bar, sec) {
        if (s !== 2 && s !== 5) growl(to, t, from(c, s === 3 || s === 6 ? 3 : 0, 34), sec * 0.9, 0.17);
        if (s % 2 === 0) boom(to, t, s % 4 ? 0.1 : 0.2);
        if (s % 4 === 2) snare(to, t, 0.085);
        if (s % 2) brush(to, t, 0.028);
        if (bar.name === 'b' && s === 0) near(c, 55).forEach(n => brass(to, t, n, sec * 7, 0.022));
        if (bar.name === 'a' && (s === 3 || s === 6)) near(c, 57).forEach(n => brass(to, t, n, sec * 0.8, 0.02));
        if (bar.i % 2 && (s === 5 || s === 7)) cowbell(to, t, 0.05);
      } }),

    // The Milkworks: machines, in step
    works: compose({ steps: 8, sec: 60 / 144 / 2, vol: 0.09,
      parts: {
        a: { chords: 'Cm Ab Fm G7 Cm Ab Fm/G7 Cm', line: `
          C5 . G5 . Eb5 . G5 .   C5 . Ab5 . Eb5 . C5 .   F5 . C5 . Ab4 . C5 .   B4 . D5 . G5 . F5 .
          Eb5 . G5 . C6 . G5 .   Ab5 . Eb5 . C5 . Eb5 .   F5 Ab5 C6 Ab5 G5 F5 D5 B4   C5 - - - . . C5 .` },
        b: { chords: 'Eb Bb Cm G Ab Eb Fm G7', line: `
          G5 - - Eb5 - - Bb5 -   F5 - - D5 - - Bb4 -   Eb5 - - C5 - - G5 -   D5 - - B4 - - G4 -
          C5 - Eb5 - Ab5 - C6 -   Bb5 - G5 - Eb5 - G5 -   Ab5 - F5 - C5 - F5 -   G5 - - - B5 - D5 -` },
      },
      form: [['a', bottles, 0, 1.6], ['a', organ, 0, 1.25], ['b', brass], ['a', bottles, 0, 1.6], ['b', cow, -1], ['a', brass, 0, 1.4]],
      back(to, t, s, c, bar, sec) {
        if (s % 2 === 0) growl(to, t, from(c, s === 6 ? 2 : 0, 36), sec * 0.8, 0.15);
        else bottles(to, t, from(c, [0, 2, 1, 3][(s - 1) / 2], 67), sec, 0.022);
        for (const k of [0, 0.5]) bottles(to, t + sec * k, from(c, (s + 2 * k) % 3, 48), sec, 0.022);   // ticks along, twice as fast
        if (s % 4 === 0) boom(to, t, 0.16);
        if (s % 4 === 2) clank(to, t, 0.06);
        if (s === 7 || (s === 3 && bar.i % 2)) steam(to, t, 0.05);
        if (bar.i % 4 === 3 && s % 2 === 0) cowbell(to, t, 0.035);
      } }),

    // What plays in a lift
    lift: compose({ steps: 8, sec: 60 / 126 / 2, vol: 0.07,
      parts: { a: { chords: 'Fmaj7 Gm7 C7 Fmaj7', line: `
          A4 - - C5 - - E5 -   D5 - - Bb4 - - G4 -   E5 - - C5 - - Bb4 -   A4 - - - C5 - - .` } },
      form: [['a', chime, 0, 1.4]],
      back(to, t, s, c, bar, sec) {
        if (s === 0 || s === 3 || s === 4 || s === 7) bass(to, t, from(c, s === 3 || s === 4 ? 2 : 0, 36), sec, 0.15);
        if ([0, 3, 6].includes(s)) near(c, 57).forEach(n => banjo(to, t, n, sec, 0.02));
        brush(to, t, s % 2 ? 0.008 : 0.014);
        if (s === 2 || s === 5) clop(to, t, 0.04, true);
      } }),
  };
  const OF_STAGE = ['plains', 'peaks', 'desert', 'moocano', 'works'];

  // ----- Playing -----
  const AHEAD = 0.25;
  function setUp() {
    out = audio.createGain();
    tone = audio.createBiquadFilter();
    const press = audio.createDynamicsCompressor();
    tone.type = 'lowpass';
    press.threshold.value = -10;   // only holds back the loudest moments
    press.ratio.value = 4;
    press.knee.value = 8;
    out.gain.value = 0;
    out.connect(tone).connect(press).connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function change(name) {
    const now = audio.currentTime;
    if (deck) {   // what was playing fades out
      const { out: old } = deck;
      old.gain.setTargetAtTime(0, now, 0.2);
      setTimeout(() => old.disconnect(), 2500);
    }
    deck = null;
    if (!name) return;
    const mine = audio.createGain();
    mine.connect(out);
    deck = { name, tune: TUNES[name], step: 0, next: now + 0.12, out: mine };
  }
  function playStep({ tune, step, next: t, out: to }) {
    const { steps, bars, sec, swing, vol, back } = tune, s = step % steps, bar = bars[Math.floor(step / steps) % bars.length];
    const note = bar.notes[s], { chords } = bar;
    if (note) note.by(to, t, note.n, note.long * sec * 0.95, vol * note.more);
    back(to, t, s, chords[Math.floor(s / steps * chords.length)], bar, sec);
    return sec * (s % 2 ? 1 - swing : 1 + swing);
  }
  // Once per frame. `dim`: the book is open, so it plays softly, as if from another room.
  function play(place, dim) {
    if (audio?.state !== 'running') return;   // a browser only lets it start after a click or a key
    if (!out) setUp();
    const now = audio.currentTime, dt = now - heard, ease = 1 - Math.exp(-6 * dt);   // its own clock, as the game stands still behind the book
    heard = now;
    loud += ((now < quiet ? 0 : saved.music * (dim ? 0.4 : 0.6)) - loud) * (now < quiet ? 1 - Math.exp(-14 * dt) : ease);
    bright += ((dim ? 900 : 16000) - bright) * ease;
    out.gain.value = loud;
    tone.frequency.value = bright;
    const want = saved.music > 0 ? place : null;
    if (want !== (deck?.name ?? null)) change(want);
    if (!deck) return;
    if (deck.next < now) deck.next = now + 0.05;   // the page was in the background
    while (deck.next < now + AHEAD) {
      deck.next += playStep(deck);
      deck.step++;
    }
  }
  // For a grass that was eaten: the tune makes room, and starts again after it
  function cheer() {
    if (!saved.music || audio?.state !== 'running' || !out) return;
    const t = audio.currentTime + 0.25, mine = audio.createGain();
    mine.gain.value = saved.music * 0.9;
    mine.connect(tone);
    [[0, 67], [0.16, 72], [0.32, 76], [0.48, 79], [0.8, 76], [0.96, 79], [1.12, 84]].forEach(([at, n], i, all) => {
      const long = i === all.length - 1 ? 1.3 : 0.16;
      brass(mine, t + at, n - 12, long, 0.09);
      chime(mine, t + at, n, long, 0.07);
      bass(mine, t + at, i < 4 ? 48 : i < 6 ? 43 : 36, long, 0.18);
    });
    [60, 64, 67].forEach(n => cow(mine, t + 1.12, n - 12, 1.3, 0.04));
    [0.64, 1.12, 1.28, 1.44].forEach(at => cowbell(mine, t + at, 0.06));
    quiet = t + 2.9;
    if (deck) { deck.step = 0; deck.next = quiet; }
    setTimeout(() => mine.disconnect(), 5000);
  }
  return { play, cheer, TUNES, of: s => s ? OF_STAGE[s.number - 1] : 'square' };
})();
for (const type of ['pointerdown', 'keydown']) {
  addEventListener(type, () => {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
  }, true);
}

