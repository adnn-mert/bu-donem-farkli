// Single source of truth for timing. 96 BPM, 4/4: one beat 0.625 s, one bar 2.5 s.
// tools/ and audio/ parse the JSON between the markers, so keep it plain JSON.
window.TIMELINE = /*JSON*/{
  "bpm": 96, "fps": 30,
  "scenes": [
    { "id": "plan",    "bars": 8 },
    { "id": "alarm",   "bars": 5 },
    { "id": "scroll",  "bars": 6 },
    { "id": "friends", "bars": 9 },
    { "id": "library", "bars": 5 },
    { "id": "family",  "bars": 6 },
    { "id": "zero",    "bars": 5 },
    { "id": "turbo",   "bars": 10 },
    { "id": "exam",    "bars": 5 },
    { "id": "loop",    "bars": 11 },
    { "id": "burnout", "bars": 6 },
    { "id": "home",    "bars": 9, "clean": true },
    { "id": "again",   "bars": 15 },
    { "id": "credits", "bars": 2.4 }
  ]
}/*END*/;
(() => { let t = 0; const A = TIMELINE.at = {}; for (const s of TIMELINE.scenes) { s.t0 = t; t += s.bars * 2.5; s.t1 = t; s.dur = t - s.t0; A[s.id] = s; } TIMELINE.total = t; })();
