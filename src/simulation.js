// ── PITY CURVES ──────────────────────────────────────────────────────
export const PRATE = 160;
export const N_SIM = 50000;

function p5c(p) { return p < 74 ? 0.006 : Math.min(1, 0.006 + (p - 73) * 0.06); }
function p5w(p) { return p < 63 ? 0.007 : Math.min(1, 0.007 + (p - 62) * 0.07); }

// ── CHARACTER SIMULATION ─────────────────────────────────────────────
// CC: Capturing Radiance counter (0-3). CC>=3 forces next ★5 to be PU.
// Guaranteed (g): previous ★5 was non-PU, so next is guaranteed PU.
// These are independent systems.
export function simChar(pulls, pity, guar, cap, n = N_SIM) {
  const cnt = new Array(8).fill(0);
  for (let s = 0; s < n; s++) {
    let p = pity, g = guar, cc = cap, pu = 0;
    for (let i = 0; i < pulls; i++) {
      p++;
      if (Math.random() < p5c(p)) {
        p = 0;
        let isPU;
        if (cc >= 3) {
          // Capturing Radiance fires
          isPU = true; cc = 1;
        } else if (g) {
          // Guaranteed from previous miss
          isPU = true; g = false;
        } else {
          isPU = Math.random() < 0.55;
          if (isPU) { if (cc > 0) cc--; }
          else { cc = Math.min(3, cc + 1); g = true; }
        }
        if (isPU) pu++;
      }
    }
    cnt[Math.min(7, pu)]++;
  }
  const pr = []; let cum = n;
  for (let k = 0; k <= 7; k++) { pr.push(cum / n); cum -= cnt[k]; }
  return pr;
}

// ── WEAPON SIMULATION ─────────────────────────────────────────────────
export function simWpn(pulls, pity, ep, tgt, n = N_SIM) {
  const cnt = new Array(6).fill(0);
  for (let s = 0; s < n; s++) {
    let p = pity, e = ep > 0 ? 1 : 0, pu = 0;
    for (let i = 0; i < pulls; i++) {
      p++;
      if (Math.random() < p5w(p)) {
        p = 0;
        if (e >= 1) { pu++; e = 0; }
        else {
          const r = Math.random();
          if (tgt === 'one') { if (r < 0.375) pu++; else e = 1; }
          else { if (r < 0.75) pu++; else e = 1; }
        }
      }
    }
    cnt[Math.min(5, pu)]++;
  }
  const pr = []; let cum = n;
  for (let k = 0; k <= 5; k++) { pr.push(cum / n); cum -= cnt[k]; }
  return pr;
}

// ── ANALYTICAL REVERSE: CHARACTER ────────────────────────────────────
export function wcChar(n, pity, guar, cap) {
  if (n <= 0) return 0;
  let pulls = 0, cc = cap, g = guar, p = pity, pu = 0;
  while (pu < n) {
    pulls += (90 - p); p = 0;
    if (cc >= 3) { pu++; cc = 1; }
    else if (g) { pu++; g = false; }
    else { cc = Math.min(3, cc + 1); g = true; }
  }
  return pulls;
}

export function expChar(n, pity, guar, cap) {
  if (n <= 0) return 0;
  const a5 = 62.5, pu_free = 90.6, pu_guar = a5;
  let exp = 0, isG = guar || cap >= 3;
  const firstBonus = Math.min(pity * 0.65, a5 - 1);
  for (let i = 0; i < n; i++) {
    const base = isG ? pu_guar : pu_free;
    exp += i === 0 ? Math.max(1, base - firstBonus) : pu_free;
    isG = false;
  }
  return Math.max(1, Math.round(exp));
}

// ── ANALYTICAL REVERSE: WEAPON ────────────────────────────────────────
export function wcWpn(n, pity, ep) {
  if (n <= 0) return 0;
  let pulls = 0, e = ep > 0 ? 1 : 0, p = pity, pu = 0;
  while (pu < n) {
    pulls += (80 - p); p = 0;
    if (e >= 1) { pu++; e = 0; }
    else { e = 1; }
  }
  return pulls;
}

export function expWpn(n, pity, ep, tgt) {
  if (n <= 0) return 0;
  const a5w = 52;
  const puAvg = tgt === 'one' ? 1.625 * a5w : 1.25 * a5w;
  let exp = 0;
  const firstBonus = Math.min(pity * 0.6, a5w - 1);
  for (let i = 0; i < n; i++) {
    const base = (i === 0 && ep > 0) ? a5w : puAvg;
    exp += i === 0 ? Math.max(1, base - firstBonus) : puAvg;
  }
  return Math.max(1, Math.round(exp));
}

// ── DATE UTILS ────────────────────────────────────────────────────────
export function dateStr(y, m, d) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}
export function todayStr() {
  const n = new Date();
  return dateStr(n.getFullYear(), n.getMonth(), n.getDate());
}
export function fmtDate(s) {
  if (!s) return '';
  const [y, m, d] = s.split('-');
  return `${y}年${+m}月${+d}日`;
}
