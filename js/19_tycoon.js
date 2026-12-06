'use strict';
// ───────── 타이쿤인 척하다 미쳐 가는 장치 (기획서 💡 '타이쿤인 척하다', 12/6 선생님 "추가하기로 한 것 최대한") ─────────
// 가주 광기 단계(myMad, 19_mad)가 깊어질수록: ① 윗줄 숫자가 잠깐 전부 4 ② 치부책에 쓴 적 없는 줄 ③ 기록 속 가주 문장이 가끔 1인칭 ④ 족자 가훈이 「읽어라」
// ⑤ 효율적일수록 물림: 별채에서 일하는 사람이 많을수록 가주 광기가 빨리 참(19_mad madAdd가 tycEffK를 곱함).
const tycEffK = () => 1 + K.tycEff * Math.max(0, allKeys().filter(k => S.st[k] && S.st[k].arr && !S.st[k].gone).length - 2);

// ① 숫자가 4로: 몇십 초에 한 번, 눈 깜빡할 만큼
let tycFourUntil = 0, tycFourNext = 0;
HOOK.tick.push((dt, now) => { if (S.stage !== 'room' || S.ended || myMad() < K.tycFourAt) return;
  now = now || Date.now();
  if (now >= tycFourNext){ tycFourNext = now + K.tycFourEvery * (0.6 + Math.random() * 0.8); tycFourUntil = now + K.tycFourLen; }
  if (now < tycFourUntil) cnt.textContent = cnt.textContent.replace(/\d/g, '4');
});

// ② 장부에 쓴 적 없는 줄: 하루 한 번까지, 들어와 있을 때
const TYC_LEDGER = ['바다에 갚음 — 一', '물가에 꾸어 줌 — 一', '간 한 푼 — 바다에', '밤새 읽은 값 — 바다에 갚음'];
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended || window.BOOTING || myMad() < K.tycLedgerAt || S.tycLedgerDay === dayKey()) return;
  if (Math.random() > K.tycLedgerP) return;
  S.tycLedgerDay = dayKey(); S.tycLedgerN = (S.tycLedgerN || 0) + 1;
  ledger(TYC_LEDGER[Math.min(TYC_LEDGER.length - 1, Math.floor(Math.random() * Math.min(TYC_LEDGER.length, 1 + S.tycLedgerN)))]); save();
  if (typeof tlog === 'function') tlog('치부책에 쓴 적 없는 줄');
});

// ③ 1인칭: 기록 창 속 '가주가·가주는·가주의'가 가끔 '내가·나는·나의'로(쪽지·편지 — 남이 가주에게 쓴 글은 그대로)
const TYC_I = [[/가주가 /g, '내가 '], [/가주는 /g, '나는 '], [/가주의 /g, '나의 '], [/가주를 /g, '나를 ']];
HOOK.ov.unshift(() => { if (myMad() < K.tycIAt) return;   // 글자 오염(19_mad)이 글을 쪼개기 전에
  const h = ovBody.querySelector('h3'), t = h ? h.textContent : '';
  if (/^(쪽지|편지|지원서|답장)/.test(t)) return;
  const w = document.createTreeWalker(ovBody, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,.rec,h3') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const ns = []; for (let n; (n = w.nextNode());) ns.push(n);
  ns.forEach((n, i) => { if (Math.random() > K.tycIP) return;
    for (const [re, to] of TYC_I) n.nodeValue = n.nodeValue.replace(re, to);
    const m = ns[i + 1], c = m && /가주$/.test(n.nodeValue) && (m.nodeValue.match(/^([가는의를])\s/) || [])[1];   // 낱말 풀이(glossify)가 '가주'만 따로 감싼 경우
    if (c) n.nodeValue = n.nodeValue.replace(/가주$/, c === '가' ? '내' : '나'); });
});

// ④ 가훈이 바뀜: 족자를 펴면 잠깐 제 글귀였다가 「읽어라」
HOOK.ov.push(() => { if (myMad() < K.tycGahunAt) return;
  const h = ovBody.querySelector('h3'); if (!h || h.textContent !== '家訓') return;
  const d = h.nextElementSibling; if (!d) return;
  setTimeout(() => { if (d.isConnected) d.textContent = '읽어라'; }, K.tycGahunDelay);
});

// ⑥ 가옥도에 사람 점(기획서 💡 '지도를 더 게임답게' ①): 누가 어느 채에 있는지 먹점 — 가주는 붉은 테, 조사단은 대문 밖 길 위. 광기가 깊으면 서고에 점이 하나 더
HOOK.hmap.push((g, plots) => {
  const at = id => (plots.find(p => p.P[0] === id) || {}).at, dot = (x, y, ring) => { g.fillStyle = 'rgba(24,18,12,.9)'; g.beginPath(); g.arc(x, y, 4.2, 0, Math.PI * 2); g.fill();
    if (ring){ g.strokeStyle = 'rgba(176,40,30,.9)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 7, 0, Math.PI * 2); g.stroke(); } };
  const row = (id, n, first) => { const a = at(id); if (!a || !n) return; const [x, y, s] = a; for (let i = 0; i < n; i++) dot(x + 30 * s + i * 12, y + 5 * s, first && i === 0); };   // 이름표(가운데 아래)를 비켜 오른쪽 앞
  const out = k => !!(S.errs[k] && S.errs[k].dig);
  const lab = allKeys().filter(k => present(k) && !out(k)).length, road = allKeys().filter(out).length + (out('sj') ? 1 : 0);
  row('seogo', 1 + (S.rArrived && !out('sj') && !isNight() ? 1 : 0) + (myMad() >= K.tycDotAt ? 1 : 0), true);
  row('lab', lab);
  for (let i = 0; i < road; i++) dot(326 - i * 3, 452 + i * 16);
});
