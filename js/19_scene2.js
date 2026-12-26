'use strict';
// ───────── 승인됐는데 빠져 있던 작은 장면들 (아이디어 제안(페이블) · 기획서 18-1 · 환생 명세, 12/26 — 숫자·문구는 ✳) ─────────
// 물건·기록으로만 알림(팝업 새로 띄우지 않음). 사람·편지·빚 쪽은 19_folk.
const addLine = (at, html) => { const d = document.createElement('div'); d.style.cssText = 'font-size:13px;opacity:.75;margin-top:8px'; d.innerHTML = html; at.before(d); return d; };
let ovH = ''; HOOK.ov.unshift(() => { ovH = (ovBody.querySelector('h3') || {}).textContent || ''; });   // 광기로 제목 글자가 어긋나기(19_mad) 전의 제목
const ovHead = () => ovH;
const ovEnd = () => ovBody.querySelector('.close');
const tapOn = (el, f) => { el.style.cursor = 'pointer'; el.addEventListener('click', ev => { ev.stopPropagation(); f(); }); };

// ── 별채가 빈 밤, 벽 너머에서 의자 끄는 소리 한 번 → 가 보면 빈 책상의 의자가 조금 빠져 있음(12_lab c_ 의자) ──
HOOK.tick.push(dt => { if (S.stage !== 'room' || S.ended || S.scene !== 'seogo' || !isNight() || S.chairDay === dayKey() || !S.labSeen || !ghostDesk() || allKeys().some(present) || Math.random() > dt / K.chairSec) return;
  S.chairDay = dayKey(); S.chairD = ghostDesk(); save(); sChair(0.05); });

// ── 그날은 비가 오지 않았다: 한서진 일지 '비.'는 환한 낮에 쓴 것 — 그 두 글자를 누르면 ──
HOOK.ov.push(() => { if (!ovHead().startsWith('한서진의 일지')) return;
  const w = document.createTreeWalker(ovBody, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode()) && !n.nodeValue.startsWith('비. 차가')); if (!n) return;
  n.splitText(2); const s = document.createElement('span'); n.replaceWith(s); s.textContent = '비.';
  tapOn(s, () => { notice('norain'); openOv('<h3>창</h3>그날 창호지는 종일 환했다. 마당의 흙도 말라 있었다.'); }); });

// ── 족자 뒤의 접힌 종이: 벽에 걸린 것과 다른 가훈 한 줄. 새 가훈이 풀린 대부터 읽힘 ──
HOOK.ov.push(() => { if (ovHead() !== '家訓' || !ovEnd()) return;
  tapOn(addLine(ovEnd(), '족자 아래 귀퉁이가 벽에서 조금 떠 있다.'), () => { const g = gahunOpen().find(i => i > 0), t = GAHUN[g || 2].t;
    openOv(`<h3>족자 뒤</h3>족자를 들추니 접힌 종이가 하나 끼어 있다. 가훈이 한 줄. 벽에 걸린 것과 다르다.<div style="font-size:18px;letter-spacing:4px;text-align:center;padding:16px 0">${g ? esc(t) : alienHtml(glyphs(t, 1613))}</div>`); }); });

// ── 궤짝 속 젖은 자갈: 지도에 굴이 생긴 다음 날, 닫아 둔 뚜껑이 손가락 하나만큼 열려 있음(07_room chest) ──
{ const c = M.chestClosed, gap = model(16, 11, 1, () => '#0c0805').layers[0]; M.chestAjar = { ...c, h: c.h + 1, layers: [...c.layers.slice(0, c.h - 2), gap, ...c.layers.slice(c.h - 2)] }; }
const chestAjar = () => !!S.caveAt && !S.pebble && !!S.owned.desk && dayKey() > dayKeyAt(S.caveAt);
function showPebble(){ S.pebble = true; save(); notice('pebble');
  openOv('<h3>궤짝</h3>뚜껑이 손가락 하나만큼 열려 있다. 닫아 두었던 것이다.<br><br>엽전 꾸러미 위에 자갈 하나. 젖어 있다.<br>서고에는 물이 없다.'); }
HOOK.ov.push(() => { if (ovHead() === '바다 궤(海櫃)' && S.pebble && ovEnd()) addLine(ovEnd(), '<b>젖은 자갈</b> — 궤짝에서 나온 것. 여울에 가기 전에 와 있었다. 아직 젖어 있다.'); });

// ── 족보 14~16세의 먹줄을 문진으로 비추면 ──
HOOK.ov.push(() => { if (!ovHead().startsWith('族譜') || !S.owned.glass) return;
  ovBody.querySelectorAll('.jn.struck').forEach(el => tapOn(el, () => { if (ovBody.querySelector('.struckBy')) return; notice('struck');
    const d = document.createElement('div'); d.className = 'struckBy'; d.style.cssText = 'font-size:9px;opacity:.8;margin:-2px 0 4px 5em'; d.textContent = '딸 ▒▒가 긋다'; el.closest('.row').after(d); })); });

// ── 밤 서고 창에 비친 그림자: 명부의 수보다 하나 많음 ──
const shadeN = () => (S.rArrived ? 1 : 0) + allKeys().filter(k => arrived(k) && !S.st[k].gone).length + 1;
for (let n = 1; n <= 5; n++) M['winShade' + n] = model(10, 1, 6, (x, y, z) => x % 2 === 0 && x / 2 < n && z <= 2 + (x / 2 * 7) % 3 ? '#0a0c12' : null);
OBJ.push({ id:'winShade', x:7, y:-25.6, z:9, rot:0, on:()=>'window', onOrder:0.02, m:()=>'winShade' + Math.min(5, shadeN()), alpha:()=> 0.42 + 0.08 * Math.sin(performance.now() / 1100),
  show:()=> isNight() && !!S.labSeen && Math.cos(viewA) > 0.05, click:()=> OBJ.find(o => o.id === 'window').click() });
HOOK.ov.push(() => { if (ovHead() === '창' && S.scene === 'seogo' && isNight() && S.labSeen && ovEnd()) addLine(ovEnd(), `창호지 너머로 별채 쪽에 그림자가 비친다. 세어 보니 ${KNUM[shadeN()] || shadeN()}이다.`); });

// ── 빈자리의 독서: 아무도 안 앉은 별채 책상에 사본을 올려 두면 하루에 한 장씩 넘어가 있음(보상 없음) ──
LAB_OBJ.push({ id:'vacantCopy', get x(){ return S.vacant ? LAB_DESKS[S.vacant.d][0] - 2 : 0; }, get y(){ return S.vacant ? LAB_DESKS[S.vacant.d][1] : 0; }, z:11, rot:0, on:()=> S.vacant && S.vacant.d, m:()=> itemModel('first'), show:()=> !!S.vacant, click:()=> vacantDesk(S.vacant.d) });
HOOK.tick.push(() => { if (S.vacant && deskOwner(S.vacant.d)){ S.vacant = null; save(); } });   // 그 자리에 사람이 들면 치움
function vacantDesk(d){
  const v = S.vacant, n = v ? dayKey() - v.day : 0, btn = t => `<div style="text-align:center;margin-top:12px"><button class="btn rec" id="bVacant" style="color:var(--ink);border-color:#00000066">${t}</button></div>`;
  showItem(d); if (v && v.d !== d) return;
  if (n > 0) notice('vacant');
  const e = addLine(ovEnd(), !v ? btn('사본을 올려 둔다') : (n < 1 ? '사본이 첫 장에 펼쳐져 있다.' : `사본이 ${KCNT(n)} 장 넘어가 있다. 앉은 사람은 없었다.`) + btn('사본을 거둔다')); e.style.opacity = 1;
  document.getElementById('bVacant').addEventListener('click', ev => { ev.stopPropagation(); S.vacant = v ? null : { d, day: dayKey() }; save(); sPlace(); ov.classList.add('hidden'); });
}

// ── 사본의 어긋난 한 줄: 별채 사람이 첫 책을 베낀 사본의 족보 장에 다음 대의 이름이 적혀 있다가, 다음 날 지워짐(한 대에 한 번) ──
HOOK.ov.push(() => { const m = ovHead().match(/^연구원 — (\S+)\(/), k = m && genKeys().find(j => S.st[j].arr && DEF(j).name === m[1]); if (!k || !ovEnd() || S.st[k].item !== 'first' || S.D < J0) return;
  if (!S.oddCopy){ if (dayKey() <= dayKeyAt(S.st[k].arr)) return; unbornRow(); S.oddCopy = { k, day: dayKey(), n: LINE.nextName.n }; save(); }
  if (S.oddCopy.k !== k || dayKey() > S.oddCopy.day + 1) return;
  if (dayKey() === S.oddCopy.day) addLine(ovEnd(), `펴 둔 사본의 족보 장. 맨 끝에 원본에 없는 줄이 있다. 「${genHj(LINE.gen + 1)}世 ${esc((LINE.sur || S.sur) + S.oddCopy.n)}」 쓴 적이 없다고 한다.`);
  else { notice('copyline'); addLine(ovEnd(), '사본의 족보 장 맨 끝. 종이가 얇게 긁혀 있다. 줄은 없다.'); } });

// ── 열리지 않는 서랍: 문갑 맨 밑. 바다 밑 일지를 다 풀거나 넋이 깊이 흩어지면 풀려 있음 ──
HOOK.ov.push(() => { if (ovHead() !== '문갑' || !ovEnd() || !ovBody.querySelector('.rec[data-i]')) return;
  const open = !!(S.sideRead && S.sideRead.jour) || myMad() >= K.lockDrawMad;
  tapOn(addLine(ovEnd(), open ? '맨 밑 서랍 — 풀려 있다' : '맨 밑 서랍 — 열리지 않는다'), () => { if (open) notice('lockdraw');
    openOv('<h3>맨 밑 서랍</h3>' + (open ? `종이 한 장이 들어 있다.<div style="font-size:20px;letter-spacing:6px;text-align:center;padding:16px 0">${esc((S.sur || '') + (S.name || ''))}</div>내 글씨다. 적은 기억이 없다.<br>적힌 날짜는 내가 이 집에 오기 전이다.` : '고리를 당겨도 나오지 않는다. 열쇠 구멍은 없다.<br>문갑을 흔들면 안에서 종이 한 장 구르는 소리가 난다.')); }); });

// ── 광기: 기이록에 적은 적 없는 줄 / 명부의 한 명이 자리를 옮김(19_odd showRoster) ──
HOOK.ov.push(() => { if (ovHead() !== '기이록(奇異錄)' || myMad() < K.oddGhostAt) return;
  const e = ovBody.querySelectorAll('.oddL.empty'); if (e.length) e[dayKey() % e.length].textContent = '간밤에 책을 끝까지 읽었다. 이 줄을 적은 기억은 없다.'; });

// ── 꺼진 등잔을 두고 보지 못하는 이: 밤에 자리에 있으면 잠시 뒤 불을 다시 붙여 놓음 ──
let lampOutAt = 0;
HOOK.tick.push(() => { if (!S.lampOut || bookOpen || !isNight()){ lampOutAt = 0; return; }
  const k = genKeys().find(j => present(j) && !S.errs[j] && DEF(j).note.includes('등잔을 지킨다')); if (!k) return;
  lampOutAt = lampOutAt || Date.now(); if (Date.now() - lampOutAt < K.lampKeepMs) return;
  lampClick(); ledger(`밤에 꺼진 등잔을 ${josa(DEF(k).name, '이', '가')} 다시 켜 둠`); });

// ── 겁은 옮음: 곁자리 사람이 크게 겁에 질려 있으면 저도 조금 더 빨리 겁먹음 ──
HOOK.tick.push(dt => { if (S.stage !== 'room' || S.ended) return;
  const ks = genKeys().filter(k => S.st[k].desk && !S.st[k].sea && !S.st[k].changed && !S.errs[k] && working(k));
  for (const k of ks) if (ks.some(j => j !== k && S.st[j].fear >= FEAR_AT[4] && Math.abs(DESK_IDS.indexOf(S.st[j].desk) - DESK_IDS.indexOf(S.st[k].desk)) === 1))
    S.st[k].fear = Math.min(1, (S.st[k].fear || 0) + dt * readFear(S.st[k].item || 'first') * DEF(k).fearK * K.fearSpread); });

// ── 눈으로 보지 않은 기록(문갑): 덜어 낸 눈이 본 것 · 두 눈을 감은 이가 받아 적은 것 ──
{ const lr = labRecs; labRecs = function(recs){ lr(recs);
  if (S.eyeSaw) recs.push(['덜어 낸 눈이 본 것 — 의원의 쪽지', () => '<h3>의원의 쪽지</h3>' + vlet(['덜어 낸 눈을 등불에 비추니', '눈동자에 아직 비치는 것이 있었습니다.', '서고였습니다. 책장이 물에 잠겨 있고', '누가 등을 돌린 채 읽고 있었습니다.', '옷은 가주의 것이었습니다.'], '의원 적음.', 'min(44vh,320px)')]);
  const b = docWho().find(k => eyesOf(k) === 0);
  if (b) recs.push(['두 눈을 감은 이가 받아 적은 쪽지', () => `<h3>받아 적은 것</h3><div style="font-size:12px;opacity:.6;margin-bottom:8px">${docNm(b)}의 손. 줄이 고르다.</div>빈 장에는 글이 없는 것이 아니다.<br>보는 이가 있으면 글이 숨는다.<br>눈을 감고 짚으면 종이가 먼저 읽어 준다.<br><br>마지막 장은 비어 있지 않다.`]); }; }

// ── 가옥도의 일꾼 점: 낮엔 차밭(있으면)·행랑채 ──
HOOK.hmap.push((g, plots) => { if (!S.worker || isNight()) return; const p = plots.find(q => q.P[0] === (built('teaf') ? 'field' : 'row')); if (!p) return;
  const [x, y, s] = p.at; g.fillStyle = 'rgba(24,18,12,.9)'; g.beginPath(); g.arc(x + 30 * s, y + 5 * s, 4.2, 0, Math.PI * 2); g.fill(); });

// ── 붓 커서(PC): 붓걸이를 들인 뒤. 광기 8단계부터 떨리고, 10단계부터 가끔 혼자 획을 그음 ──
if (matchMedia('(pointer:fine)').matches){
  const svg = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"><path d="M3 29 Q4 22 9 19 L13 23 Q10 28 3 29Z" fill="#14100c"/><path d="M9 19 L26 2 L30 6 L13 23Z" fill="#8a6238" stroke="#3a2616"/></svg>');
  let mx = 0, my = 0, strokeAt = 0; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
  setInterval(() => { const st = myMad(), on = S.stage === 'room' && !!S.owned.brush, j = () => st >= K.brushShakeAt ? Math.floor(Math.random() * 3) : 0;
    cv.style.cursor = bookView.style.cursor = on ? `url("data:image/svg+xml,${svg}") ${3 + j()} ${28 - j()}, auto` : '';
    if (!on || st < K.brushSelfAt || !mx || Date.now() < strokeAt) return;
    if (strokeAt){ const d = document.createElement('div'); d.className = 'selfStroke'; d.style.left = mx + 'px'; d.style.top = my + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
    strokeAt = Date.now() + 25e3 + Math.random() * 30e3; }, 90);
}

// ── 덮은 뒤 잔상이 깊은 단계엔 서고에 눌어붙음(15_small afterEl) ──
HOOK.tick.push(() => afterEl.classList.toggle('stay', myMad() >= K.afterStayAt && !bookOpen && S.stage === 'room'));
