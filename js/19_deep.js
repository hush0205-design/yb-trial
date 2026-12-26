'use strict';
// ───────── 첫 엔딩까지 세로 한 줄 (10/11 선생님 "빨리 첫 엔딩까지") — 얇은 첫 판 ─────────
// ② 바위 · ③ 굴: 목적지는 차례대로(여울 → 바위 → 굴, 굴은 등롱이 보퉁이에 있을 때만 — 없으면 바위). 바위 2시간·굴 4시간.
//    바위 = 13세의 도장·비석 탁본(종이 필요) / 굴 = 13세의 반쯤 쓴 일지(종이 필요)·「귀토지설 다른 판」(젖어 못 읽음). 재방문은 조개.
//    실종: 겁 2단계 밑으로 떠난 일반 연구원만(바위 15%·굴 30%). 대문 앞에 안 섬 → 사흘 뒤 2/3 혼자 돌아옴(겁 영원히 0) / 1/3 짚신·붓만.
// ④ 한서진 밤의 굴: 일지를 반쯤 푼 다음 날부터, 간밤에 등롱을 들고 뒷문으로 나간 것으로 — 오정림 쪽지로만 앎. 자리가 빔(쪽지 없음).
// ⑤ 사흘 뒤 대문 앞 → 韓瑞津(상태 창·명부의 한자 한 글자), 겁 0, 손이 안 떨림. 설명 없음.
// 엔딩 0차(조용한 판, 환생 명세 10-7'''): 첫 책을 끝까지 풀고 일지도 다 풀면 문 없는 문의 안이 어두워짐 → 들어가 13세가 멈춘 장을 이어 씀
//    (쓰는 동안 집 밑으로 큰 그림자가 한 번 지나가고 물소리) → 끝 장면(풀림) → 족보 「마지막 장을 잇다」 → 다음 대. 가훈 「모르는 것은 덮어라」가 풀림.
const DEST = { yeoul:{ n:'여울', k:1, miss:0 }, rock:{ n:'바위', k:2, miss:0.15 }, cave:{ n:'굴', k:4, miss:0.30 },
  stair:{ n:'계단', k:5, miss:0.40, both:true }, door:{ n:'문', k:6, miss:0.50, both:true } };   // 굴보다 깊은 두 곳(19_layer, 12/26 ✳): 앞 끝을 본 대부터
S.dig.went = S.dig.went || {};
if (S.dig.n && !Object.keys(S.dig.went).length) S.dig.went.yeoul = S.dig.n;   // 예전 판: 여울은 다녀온 것으로
const JOUR_AT = { cave:'jour', stair:'jour2', door:'jour3' };   // 그곳에서 나오는 일지 권
const deepDest = () => ['cave', ...((S.depth || 0) >= 1 && S.dig.went.cave ? ['stair'] : []), ...((S.depth || 0) >= 2 && S.dig.went.stair ? ['door'] : [])];
const nextDest = pack => { const d = S.dig.dest, w = S.dig.went; if (d === 'yeoul' || (d === 'rock' && w.yeoul)) return d;   // 지도에서 짚은 곳(아래 destChoose) — 굴부터는 등롱이 없으면 바위까지
  if (!w.yeoul) return 'yeoul'; if (!w.rock || !pack || pack.lamp !== 'in') return 'rock';
  const deep = deepDest(); return deep.includes(d) ? d : deep.find(x => !(S.deep || {})[JOUR_AT[x]]) || deep[deep.length - 1]; };
// ── 목적지 고르기(인수인계 9절 ② 원안): 지도를 보퉁이에 넣을 때 지도가 펼쳐지고, 바다의 표시를 짚으면 그곳이 목적지(붉은 점) ──
const DEST_PT = { yeoul:[835, 500, 60], rock:[958, 548, 52], cave:[965, 585, 28], stair:[1066, 696, 40], door:[1120, 776, 34] };   // 지도 원본 좌표·짚는 반경(05_map 그림과 같은 자리)
const destOpts = () => ['yeoul', ...(S.dig.went.yeoul && mapMarks() >= 2 ? ['rock'] : []), ...(S.dig.went.rock && mapMarks() >= 3 ? deepDest() : [])];
let destPick = false;
function destChoose(){                                                                 // 19_gather packPut('map')가 먼저 물음 — true면 지도를 펼치고 기다림
  if (destPick || S.dig.destAt === S.dig.n || destOpts().length < 2) return false;
  openMap(); destPick = true; mapView.classList.add('choose');
  const b = document.createElement('div'); b.id = 'destHint'; b.textContent = '어디로 보낼지 짚는다'; mapView.appendChild(b);
  return true;
}
let destTimer = 0;
mapStage.addEventListener('pointerdown', e => {                                        // 가장 가까운 표시를 고름(폰에선 바위·굴이 가까움) — 1.6초 안에 다시 짚으면 바꿈
  if (!destPick || mapLoupeOn) return;
  const r = mapStage.getBoundingClientRect(), x = (e.clientX - r.left) * MAPW / mapW, y = (e.clientY - r.top) * MAPH / mapH;
  const dist = d => { const [px, py] = DEST_PT[d]; return d === 'yeoul' ? Math.abs(x - px) : Math.hypot(x - px, y - py); };
  const hit = destOpts().sort((a, b) => dist(a) - dist(b))[0]; if (!hit || dist(hit) > 220) return;
  e.stopPropagation(); S.dig.dest = hit; S.dig.destAt = S.dig.n; save();
  mapStage.querySelectorAll('.destDot').forEach(d => d.remove());
  const dot = document.createElement('div'); dot.className = 'destDot'; dot.style.left = (e.clientX - r.left) + 'px'; dot.style.top = (e.clientY - r.top) + 'px'; mapStage.appendChild(dot);
  const h = document.getElementById('destHint'); if (h) h.textContent = roOf(DEST[hit].n);
  noise(0.1, 900, 0.05); if (typeof tlog === 'function') tlog('목적지: ' + hit);
  clearTimeout(destTimer);
  destTimer = setTimeout(() => { destPick = false; mapView.classList.remove('choose'); const h2 = document.getElementById('destHint'); if (h2) h2.remove(); dot.remove(); mapView.classList.add('hidden'); packPut('map'); }, 1600);
});
document.getElementById('bMapClose').addEventListener('click', () => { destPick = false; mapView.classList.remove('choose'); const h = document.getElementById('destHint'); if (h) h.remove(); });   // 짚지 않고 닫으면 지도는 그대로
Object.assign(SEA_PRICE, { rub:200 });

// ── 떠날 때: 목적지·시간·실종을 정함 ──
function applyDest(dest, lead, hands){                                                            // 떠난 직후: 목적지에 따라 머무는 시간·실종 — startDig(바로 보냄)와 19_gather digDepart(대문 앞에 모였다가) 둘 다
  const cur = S.dig.cur, D = DEST[dest]; cur.dest = dest; cur.missing = []; S.dig.dest = null;
  const per = D.both ? 24 : 12;   // 굴은 하루 두 번, 계단·문은 하루 한 번 가장 크게 빠질 때만
  cur.tideW = D.k >= DEST.cave.k ? (S.trace === 'hasty' ? K.hastyTideW + per - 12 : (K.tideLow - gameHour() % per + per) % per) : 0;                         // 물때(기획서 추천 5, ✳ 11/3 · 서둘러 깨우다 다음 대는 물이 빠지지 않아 늘 11): 굴은 물이 빠질 때(하루 두 번)까지 기다렸다 들어감
  for (const k of [lead, ...hands]){ const er = S.errs[k]; if (!er) continue;
    const i = er.steps.findIndex(st => st.k === 'wait' && st.sc === 'away'); if (i < 0) continue;
    er.steps[i].ms *= D.k * (1 + cur.tideW / per * K.tideWait) * (techOn('tide') ? K.techTideTime : 1);                                  // 연구 '물길 읽기': 물때를 알아 덜 머묾
    if (k !== lead && k !== 'sj' && k !== 'ojr' && cur.brave[k] && Math.random() < D.miss){ cur.missing.push(k); er.steps = er.steps.slice(0, i + 1).concat([waitAt('away', DOOR_POS, [0, 1], 1, 'digMiss', k)]); } }
  save();
}
{ const sd0 = startDig; startDig = function(lead, hands){ const dest = nextDest(S.pack); sd0(lead, hands); applyDest(dest, lead, hands); }; }
ERR_ACT.digLeave = k => { if (S.errs[k] && S.errs[k].lead){ const d = DEST[(S.dig.cur && S.dig.cur.dest) || 'yeoul'];
  digNote([`${roOf(d.n)} 갑니다.`, (S.dig.cur.tideW || 0) > 3 ? '물이 아직 차 있어 빠지기를 기다려 들어가' : '물이 빠지는 때를 보고 들어가', (S.dig.cur.tideW || 0) > 3 ? '늦게 돌아오겠습니다.' : '해 지기 전에 돌아오겠습니다.', `${josa(S.dig.cur.hands.map(digName).join('·'), '이', '가')} 함께 갑니다.`], k === 'sj' ? '한서진 올림.' : '오정림 올림.'); } };
ERR_ACT.digMiss = k => { const s = S.st[k]; if (!s) return; s.gone = true; s.quit = Date.now(); s.missing = true; S.caveLostN = (S.caveLostN || 0) + 1;
  S.lost = (S.lost || []).concat([{ k, at: Date.now(), fate: Math.random() < 2/3 ? 'back' : 'gone' }]); save(); };

// ── 돌아온 뒤: 바위·굴은 여기서, 여울은 19_gather 그대로 ──
const DEEP_FINDS = {
  seal13: ['도장 하나', '돌 도장. 바위 틈에 끼어 있었다. 인면에 두 글자 — 守津.'],
  rub:    ['비석 탁본', '바위 위 비석의 글을 종이에 떠 온 것. 글자는 첫 책의 낯선 글자와 같다. 한 줄만 읽힌다 — 「읽는 이는 읽힌다」.'],
  jour:   ['반쯤 쓴 일지', '굴 안 마른 자리에 기름종이로 싸여 있었다. 우리 책과 같은 종이. 젖은 장과 같은 손이다.'],
  sun:    ['아직 따뜻한 돌', '바위 밑 웅덩이에 잠겨 있었다. 물은 찬데 이것만 따뜻하다. 건져 온 지 여러 날이 지나도 식지 않는다. 손바닥에 올리면 빛이 비치는 쪽과 반대로 그림자가 하나 더 진다.'],   // 둘째 해의 흔적(기획서 11-2, ✳ 11/4) — 이름은 아직 모름
  jour2:  ['일지 둘째 권', '계단 셋째 단에 놓여 있었다. 물이 드나드는 자리인데 젖지 않았다. 첫 권에서 뜯겨 나간 뒤쪽이다.'],
  step:   ['계단 한 조각', '닳은 돌. 발에 닳은 쪽이 안을 보고 있다. 내려간 발보다 올라온 발이 많았던 것 같다.'],
  jour3:  ['일지 셋째 권', '문 앞에 놓여 있었다. 문 쪽을 보고 펴져 있었다고 한다. 둘째 권에서 뜯겨 나간 뒤쪽이다.'],
  knob:   ['문고리 하나', '바다 밑 문에서 저절로 떨어졌다. 바깥쪽은 새것 같고 안쪽만 손에 닳아 있다.'],
  gwito:  ['귀토지설(龜兎之說) 다른 판', '토끼와 자라 이야기. 우리가 아는 것과 끝이 다르다고 한다. 물에 불어 지금은 펼 수 없다.'],
};
{ const dr0 = digResult; digResult = function(){
    const cur = S.dig.cur, dest = cur.dest || 'yeoul';
    S.dig.went[dest] = (S.dig.went[dest] || 0) + 1;
    if (dest === 'yeoul') return dr0();
    const pack = cur.pack || {}, lead = cur.lead, D = DEST[dest], first = S.dig.went[dest] === 1;
    const lost = pack.map !== 'in' && Math.random() < (dest === 'rock' ? 0.5 : 0.7) * (typeof lostK === 'function' ? lostK() : 1);
    let got = []; const L = [], late = Object.keys(cur.brave).filter(k => cur.brave[k] && !cur.missing.includes(k)).map(digName);
    S.sea = S.sea || { kelp:0, shell:0 };
    if (lost) L.push(`${josa(D.n, '을', '를')} 찾지 못했습니다.`, '물길이 갈라지는 데서 한나절을 헤맸습니다.', '지도가 있어야겠습니다.');
    else {
      S.dig.n++; L.push(`${D.n}에 다녀왔습니다.`);
      got = D.both ? layerFinds(dest, pack) : first ? (dest === 'rock' ? ['seal13', ...(pack.paper === 'in' ? ['rub'] : [])] : [...(pack.paper === 'in' ? ['jour'] : []), 'gwito']) : [];
      S.deep = S.deep || {}; got.forEach(id => { S.deep[id] = 1; if (id === 'rub') S.sea.rub = 1; });
      if (got.includes('jour')){ ensureLoc(); S.loc.jour = 'box'; }
      if (got.length) L.push(...got.map(id => josa(DEEP_FINDS[id][0].replace(/\(.*\)/, ''), '을', '를') + ' 가져왔습니다.').slice(0, 2), S.relicBox ? '바다 궤에 넣어 두었습니다.' : '궤짝 곁에 두었습니다.');
      if (first && pack.paper !== 'in') L.push('글이 적힌 것이 있었으나', '종이가 없어 그대로 두고 왔습니다.');
      if (!got.length && dest === 'rock' && !first && !S.deep.sun){ S.deep.sun = 1; L.push('바위 밑 웅덩이에서 돌 하나를 건졌습니다.', '물이 찬데 그것만 따뜻했습니다.', S.relicBox ? '바다 궤에 넣어 두었습니다.' : '궤짝 곁에 두었습니다.'); }   // 둘째 해의 흔적(✳ 11/4)
      else if (!got.length && !(first && pack.paper !== 'in')){ S.sea.shell = (S.sea.shell || 0) + 2 + Math.floor(Math.random() * 3); L.push('이번엔 조개껍질뿐이었습니다.'); }
      if (dest === 'cave' && !first && pack.paper === 'in' && !S.deep.jour){ S.deep.jour = 1; ensureLoc(); S.loc.jour = 'box'; L.push('지난번 두고 온 일지를 싸 왔습니다.'); }
    }
    if (pack.food !== 'in') L.push('찬이 없어 일찍 돌아왔습니다.');
    for (const k of cur.missing) L.push(`${josa(digName(k), '이', '가')} 보이지 않습니다.`, '물이 들어 더 찾지 못했습니다.');
    if (late.length) L.push(`${josa(late.join('·'), '은', '는')} 깊이 들어가`, '늦게 나왔습니다.');
    digNote(L, lead === 'sj' ? '한서진 올림.' : '오정림 올림.');
    S.dig.log = (S.dig.log || []).concat([{ t: Date.now(), lead, hands: cur.hands, late, first: false, lost, pack, dest, got: got.map(id => DEEP_FINDS[id][0]), missing: cur.missing.map(digName) }]).slice(-10);
    if (typeof tlog === 'function') tlog(`발굴 돌아옴(${D.n})` + (lost ? '(허탕)' : '') + (cur.missing.length ? ' 실종 ' + cur.missing.length : ''));
  }; }
if (!S.dig.found && S.deep) S.dig.found = [];                     // 바위·굴 유물만 있어도 보퉁이·궤가 보이게

// 실종된 사람: 사흘 뒤
function lostTick(){
  if (!S.lost || !S.lost.length) return;
  const now = Date.now(), due = S.lost.filter(x => now >= x.at + 3 * DAY_MS()); if (!due.length) return;
  S.lost = S.lost.filter(x => !due.includes(x));
  for (const x of due){ const s = S.st[x.k], nm = digName(x.k); if (!s) continue;
    const mine = !allKeys().some(o => o !== x.k && S.st[o] && S.st[o].desk === s.desk && !S.st[o].gone);
    if (x.fate === 'back' && (mine || freeDesk())){ if (!mine) s.desk = freeDesk(); s.gone = false; s.quit = 0; s.missing = false; s.changed = true; s.fear = 0; s.arr = Date.now() - T_PUSH;
      pushNote('<h3>쪽지</h3>' + vlet(['가주께.', `오늘 아침 ${josa(nm, '이', '가')}`, '대문 앞에 혼자 서 있었습니다.', '옷은 말라 있었습니다.', '자리로 돌려보냈습니다.'], S.rArrived ? '한서진 올림.' : '오정림 올림.', 'min(40vh,300px)'));
      S.sideLog = (S.sideLog || []).concat([['sj', `${josa(nm, '이', '가')} 돌아왔다. 어디 있었는지 묻자 웃기만 했다.`]]).slice(-40); }
    else { pushNote('<h3>쪽지</h3>' + vlet(['가주께.', '대문 앞에 짚신 한 켤레와', '붓 한 자루가 놓여 있었습니다.', `${nm}의 것입니다.`, '물가 사람들이 두고 갔다 합니다.'], S.rArrived ? '한서진 올림.' : '오정림 올림.', 'min(40vh,300px)')); }
    if (typeof tlog === 'function') tlog('실종 뒤: ' + nm + ' ' + (x.fate === 'back' ? '돌아옴' : '소실')); }
  save();
}
// 돌아온 사람은 떨지 않음 · 상태 창 한 줄
HOOK.tick.push(() => { for (const k of allKeys()){ const s = S.st[k]; if (s && s.changed) s.fear = 0; } if (S.jin) S.rFear = 0; });
{ const ss = showStaff; showStaff = function(k){ ss(k); const s = k && S.st[k]; if (s && s.changed && !(S.errs[k] && S.errs[k].dig) && ov && !ov.classList.contains('hidden')) ovBody.querySelector('.close').insertAdjacentHTML('beforebegin', '<div style="margin-top:8px;font-size:13px;opacity:.8">눈이 젖어 있다. 떨지 않는다.</div>'); }; }

// ── 궤 목록에 바위·굴 유물 ──
M.jourBook = model(7, 9, 2, (x, y, z) => z === 1 ? ((x === 0 || x === 6 || y === 0 || y === 8) ? '#3a3a2e' : '#4a4a3a') : '#d8d0b8');
M.jourBookD = model(7, 9, 2, (x, y, z) => z === 1 ? inkDot(x, y, (x === 0 || x === 6 || y === 0 || y === 8) ? '#3a3a2e' : '#4a4a3a') : '#d8d0b8');   // 다 푼 일지
{ const rr = relicRows; relicRows = function(sell){ const R = rr(sell), d = S.deep || {}, sp = '<br><span style="font-size:12px;opacity:.6">';
    if (d.seal13) R.push(`<div style="margin:10px 0"><b>${DEEP_FINDS.seal13[0]}</b><br><span style="font-size:13px">${DEEP_FINDS.seal13[1]}</span>${sell ? sp + '물가의 사람들이 도장을 보더니 고개를 젓는다. 그건 그 댁 것입니다.</span>' : ''}</div>`);
    if (S.sea && S.sea.rub) R.push(`<div style="margin:10px 0"><b>${DEEP_FINDS.rub[0]}</b><br><span style="font-size:13px">${DEEP_FINDS.rub[1]}</span>${sell ? '<br>' + rbtn('sell:rub', '판다 — ' + fmtM(SEA_PRICE.rub)) : ''}</div>`);
    if (d.jour){ const w = S.loc && S.loc.jour; let t = '';
      if (S.sideRead.jour) t = sp + (jourMore() ? '다 풀었다. 뒤가 뜯겨 나갔다. 묶었던 실이 남아 있다.</span>' : '다 풀었다. 마지막 장은 비어 있다.</span>');
      t += w === 'desk' ? sp + '지금 서안 위에 있다.</span><br>' + `<button class="btn rec" data-rd="jourBack" style="color:var(--ink);border-color:#00000066;margin:4px 0 0;font-size:13px;padding:4px 10px">궤에 도로 넣는다</button>`
        : sell ? sp + '물가의 사람들이 일지 쪽은 보지도 않는다.</span>' : `<br><button class="btn rec" data-rd="jourUp" style="color:var(--ink);border-color:#00000066;margin:4px 0 0;font-size:13px;padding:4px 10px">서안에 올린다</button>`;
      R.push(`<div style="margin:10px 0"><b>${jourName()}</b><br><span style="font-size:13px">${DEEP_FINDS['jour' + (jVol() > 1 ? jVol() : '')][1]}</span>${t}</div>`); }
    if (d.sun){ notice('warmstone'); if ((S.crawlN || 0) >= K.shedAfter && typeof kitchenDays === 'function' && kitchenDays() >= K.traceDays) notice('scale'); }   // 기이록(19_odd)
    if (d.sun) R.push(`<div style="margin:10px 0"><b>${DEEP_FINDS.sun[0]}</b><br><span style="font-size:13px">${DEEP_FINDS.sun[1]}${(S.crawlN || 0) >= K.shedAfter && typeof kitchenDays === 'function' && kitchenDays() >= K.traceDays ? '<br>돌 밑, 궤 바닥에 손톱만 한 비늘 하나가 떨어져 있다. 재가 묻어 있다.' : ''}</span>${sell ? sp + '물가의 사람들이 그것을 보자 손으로 눈을 가린다. 값은 부르지 않는다.</span>' : ''}</div>`);
    for (const id of ['step', 'knob']) if (d[id]) R.push(`<div style="margin:10px 0"><b>${DEEP_FINDS[id][0]}</b><br><span style="font-size:13px">${DEEP_FINDS[id][1]}</span>${sell ? sp + '물가의 사람들이 뒤로 한 걸음 물러선다.</span>' : ''}</div>`);
    if (d.gwito) R.push(`<div style="margin:10px 0"><b>${DEEP_FINDS.gwito[0]}</b><br><span style="font-size:13px">${DEEP_FINDS.gwito[1]}</span>${sell ? sp + '물가의 사람들이 이것만은 오래 들여다본다. 값은 부르지 않는다.</span>' : ''}</div>`);
    return R; }; }
{ const rb = relicBind; relicBind = function(again){ rb(again);
    ovBody.querySelectorAll('[data-rd]').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); sPlace();
      if (el.dataset.rd === 'jourUp'){ placeItem('jour', 'desk'); ov.classList.add('hidden'); if (typeof tlog === 'function') tlog('일지를 서안에 올림'); }
      else { S.loc.jour = 'box'; save(); again(); } })); }; }

// ── 13세의 반쯤 쓴 일지 (굴) ──
const JOUR_SRC = [
  { o:'窟 안은 마르다. 믈이 들디 아니ᄒᆞᄂᆞᆫ 자리 잇더라.', m:'굴 안은 말라 있었다. 물이 들지 않는 자리가 있다.' },
  { o:'壁에 우리 冊의 글ᄌᆞ가 삭여 잇더라.',             m:'벽에 우리 책의 글자가 새겨져 있었다.' },
  { o:'燈籠을 갓가이 ᄃᆡ니 글ᄌᆞ가 믈러나더라.',          m:'등롱을 가까이 대니 글자가 물러났다.' },
  { o:'닑은 만ᄒᆞᆷ 窟이 깁허지더라.',                    m:'읽은 만큼 굴이 깊어졌다.' },
  { o:'집의 도라오니 房이 ᄒᆞ나 늘어 잇더라.',           m:'집에 돌아오니 방이 하나 늘어 있었다.' },
  { o:'門 업슨 房이라.',                                 m:'문이 없는 방이다.' },
  { o:'冊의 ᄆᆞᄌᆞ막 張은 뷔여 잇다.',                  m:'책의 마지막 장은 비어 있다.' },
  { o:'ᄭᅳᆺᄒᆞᆫ 닑ᄂᆞᆫ 이가 ᄡᅳᄂᆞ니라 壁에 젹혓더라.',   m:'끝은 읽는 이가 쓰는 것이라고 벽에 적혀 있었다.' },
  { o:'나ᄂᆞᆫ ᄡᅳ디 아니ᄒᆞ리라.',                       m:'나는 쓰지 않겠다.' },
  { o:'冊은 櫃에 너코 ᄌᆞᆷ근다. 地圖ᄂᆞᆫ 안감 밋ᄒᆡ 둔다.', m:'책은 궤짝에 넣고 잠근다. 지도는 안감 밑에 둔다.' },
  { o:'남은 張은 窟에 두고 간다.',                        m:'남은 장은 굴에 두고 간다.' },
  { o:'肝도 ᄒᆞᆷᄭᅴ.',                                    m:'간도 함께.' },
];
const JVOLS = [JOUR_SRC, JOUR2_SRC, JOUR3_SRC].map((src, v) => src.map((l, i) => [glyphs(l.m, 600 + v * 20 + i), l.o, l.m]));
const jVol = () => S.jV || 1;                                          // 지금 펴는 권(S.jD·sideRead.jour는 이 권 것) — 다 풀고 다음 권이 있으면 넘어감(아래 tick)
const jourMore = () => jVol() <= (S.depth || 0);                         // 이 대엔 아직 뒤 권이 남아 있음
const BJ = { id:'jour', leaf:true, L:()=>JVOLS[jVol() - 1], start:i => i*30, per:40, D:()=>S.jD||0 };
LEAF.jour = BJ; BOOKCOL.jour = ['#4a4a3a', '#36362a'];
const jourEnd = () => bDone(BJ, JOUR_SRC.length - 1);
function jourRead(v){
  if (S.sideRead.jour) return;
  if ((LINE.jourV || 0) >= jVol()) v *= K.carryRead;                    // 앞 대가 다 푼 권은 빨리(첫 책과 같음)
  const half = jourEnd() / 2, was = S.jD || 0;
  S.jD = Math.min(jourEnd(), was + v);
  if (was < half && S.jD >= half && S.jHalfDay == null){ S.jHalfDay = dayKey(); if (typeof tlog === 'function') tlog('일지를 반쯤 풂'); }
  if (S.rArrived && !isNight() && !S.errs.sj && !S.jin) S.rFear = Math.min(1, (S.rFear || 0) + 0.004);
  if (S.jD < jourEnd()) return;
  S.sideRead.jour = true; S.D += Math.round(T.jEnd / 10); save(); LINE.jourV = Math.max(LINE.jourV || 0, jVol()); saveLine();
  if (typeof tlog === 'function') tlog('일지를 다 풂');
  const h = jourMore() ? `<h3>${jourName()}</h3>다 풀었다.<br>뒤가 뜯겨 나갔다. 묶었던 실이 그대로 남아 있다.${S.deep[JOUR_AT.stair] && jVol() < 2 || S.deep[JOUR_AT.door] ? '' : '<br>지도의 바다 쪽을 다시 펴 보아야 할 것 같다.'}` : '<h3>' + jourName() + '</h3>다 풀었다.<br>뒤로 남은 장은 모두 비어 있다. 맨 끝 장에만 손톱으로 누른 자국이 하나 있다.';   // 글은 지금 정해 둠(곧 다음 권으로 넘어갈 수 있음)
  setTimeout(() => queueOv(h), 1100);
}
{ const lr = labRecs; labRecs = function(recs){ lr(recs); const n = jVol() - (S.sideRead.jour ? 0 : 1); if (n) recs.push(['일지 — 굴에서 나온 것', () => '<h3>일지 — 굴에서 나온 것</h3><div style="font-size:12px;opacity:.6;margin-bottom:8px">젖은 장과 같은 손이다.</div>' + [JOUR_SRC, JOUR2_SRC, JOUR3_SRC].slice(0, n).flat().map(l => `<div style="margin:6px 0">${esc(l.o)}<br><span style="font-size:13px;opacity:.75">${esc(l.m)}</span></div>`).join('')]); }; }
DRAWERS[0][1] = /장부|족보|노트|동의보감|젖은 장|굴에서/;

// ── 한서진 밤의 굴 → 韓瑞津 ──
function caveTick(){
  if (S.sjCave || !S.rArrived || S.errs.sj || S.jHalfDay == null || dayKey() <= S.jHalfDay) return;
  const h = gameHour(); if (h < 7 || h >= 21) return;                                    // 아침에 알게 됨: 간밤에 나간 것
  const HR = DAY_MS() / 24, t0 = Date.now() - ((h - 2 + 24) % 24) * HR, side = homeSide('sj');
  S.sjCave = t0;
  S.errs.sj = { t0, cave: true, steps: [ { k:'up', sc:'seogo' },
    ...walkPts('seogo', [side, [side[0], SGC], [DOOR_POS[0], SGC], DOOR_POS], 'lantern'),
    waitAt('away', DOOR_POS, [0, 1], 3 * DAY_MS()),
    waitAt('gate', [0, -12], [0, 1], 120e3, 'jinGate'),
    waitAt('seogo', DOOR_POS, [0, 1], 300, 'jinIn'),
    ...walkPts('seogo', [DOOR_POS, [DOOR_POS[0], SGC], [side[0], SGC], side]),
    { k:'down', sc:'seogo' } ] };
  if (working('ojr')) pushNote('<h3>쪽지</h3>' + vlet(['가주께.', '간밤에 서진 씨가', '등롱을 들고 뒷문으로 나가는 걸 보았습니다.', '바다 쪽이었습니다.', '아침에 자리가 비어 있습니다.'], '오정림 올림.', 'min(40vh,300px)'));
  else S.sideLog = (S.sideLog || []).concat([['sj', '간밤에 뒷문이 열려 있었다. 아침에 한서진의 자리가 비어 있다.']]).slice(-40);
  if (typeof tlog === 'function') tlog('한서진이 밤에 굴로'); save();
}
ERR_ACT.jinGate = () => knock(S.scene === 'gate' ? 1 : 0.5);
ERR_ACT.jinIn = () => { S.jin = true; S.rFear = 0; S.sideLog = (S.sideLog || []).concat([['sj', '서진 씨가 돌아왔다. 손이 떨리지 않는다. 명부의 이름을 제 손으로 고쳐 썼다.']]).slice(-40); if (typeof tlog === 'function') tlog('韓瑞津'); save(); };
{ const sr = showResearcher; showResearcher = function(){ const er = S.errs.sj; if (er && er.cave && errScene('sj') !== 'seogo') return openOv('<h3>연구원의 자리</h3>비어 있다. 쪽지도 없다.<br>책상 위의 책이 덮여 있다.'); return sr(); }; }
{ const ow = offlineWork; offlineWork = function(){ if (S.errs.sj && S.errs.sj.cave && errScene('sj') !== 'seogo'){ const a = S.rArrived; S.rArrived = 0; const r = ow(); S.rArrived = a; return r; } return ow(); }; }
HOOK.dolls.gate.push(() => { const er = S.errs.sj; if (!er || !er.cave || errScene('sj') !== 'gate') return [];
  const d = digGateDoll('sj'); if (!d._cave){ d._cave = true; const c0 = d.click; d.click = () => (S.errs.sj && S.errs.sj.cave) ? openOv('<h3>한서진</h3>대문 앞에 서 있다. 옷은 말라 있다. 이쪽을 보고 웃는다.') : c0(); } return [d]; });

// ── 엔딩 0차: 일지의 빈 마지막 장(10/28 선생님 — 문 대신) ──
const jourAll = () => (S.D || 0) >= T.jEnd && !!S.sideRead.jour && !jourMore();   // 첫 책과 일지를 이 대의 깊이만큼 다 풂
const endReady = () => jourAll() && myMad() >= K.depthMad[S.depth || 0];           // 두 번째부터는 넋이 그만큼 흩어져야 마지막 장이 읽힘(19_layer)
// 가까워짐이 보이게: 일지를 풀수록 1·2 여백이 젖어 옴 → 3 덮어 둔 일지가 펼쳐져 있음 → 4 빈 마지막 장에 펼쳐져 서안 위로 오고, 붓걸이 밑에 먹이 떨어짐
const nearStage = () => endReady() ? 4 : !(S.deep && S.deep.jour) ? 0 : (S.sideRead.jour || (S.jD || 0) >= jourEnd() * 0.85) ? 3 : (S.jD || 0) >= jourEnd() / 2 ? 2 : (S.jD || 0) > 0 ? 1 : 0;
const jourEdge = (x, y) => x === 0 || x === 6 || y === 0 || y === 8;
for (const k of [1, 2]) M['jourBookW' + k] = model(7, 9, 2, (x, y, z) => { const wet = hash(x * 3 + k, y + 7) < [0, 0.3, 0.7][k] && (jourEdge(x, y) || k === 2 && hash(y, x) < 0.25);
  return z === 1 ? (wet ? '#2c3a38' : jourEdge(x, y) ? '#3a3a2e' : '#4a4a3a') : (wet ? '#8c9c98' : '#d8d0b8'); });
const jourOpenM = last => model(9, 7, 2, (x, y, z) => { const edge = x === 0 || x === 8 || y === 0 || y === 6;
  if (z === 0) return edge ? '#2c3a38' : '#4a4a3a';
  if (x === 4) return '#36362a'; if (edge) return null;
  return (x < 4 || !last) && y % 2 === 1 && (x + y) % 3 !== 0 ? '#8a8070' : hash(x, y) < 0.3 ? '#b4bcb6' : '#e0d8c4'; });   // last: 오른쪽 장이 비어 있음
M.jourOpen = jourOpenM(false); M.jourOpenL = jourOpenM(true);
function jourModel(){ const n = nearStage(); return n === 4 ? 'jourOpenL' : n === 3 ? 'jourOpen' : n ? 'jourBookW' + n : bookDone('jour') ? 'jourBookD' : 'jourBook'; }   // 02 itemModel
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended || bookOpen || !endReady() || !S.owned.desk || itemAt('desk') === 'jour') return;   // 책이 부름: 궤에 넣어 두어도 서안 위에 펼쳐져 있음
  ensureLoc(); placeItem('jour', 'desk'); if (typeof tlog === 'function') tlog('일지가 서안 위에 펼쳐져 있음'); });
M.inkDrop = model(3, 3, 1, (x, y) => (x === 1 || y === 1) && hash(x, y + 3) < 0.9 ? '#120d09' : null);
OBJ.push({ id:'inkDrop', x:2.5, y:-17, rot:0, m:() => 'inkDrop', show:() => !!S.owned.brush && nearStage() >= 3, alpha:() => 0.85,
  click:() => { if (jourAll() && !endReady()) return openOv('<h3>먹</h3>붓걸이 밑 바닥에 먹이 떨어져 있다. 붓 끝이 젖어 있다.<br>손을 가까이 하면 마른다.');
    if (nearStage() === 4) return openOv('<h3>먹</h3>붓걸이 밑 바닥에 먹이 떨어져 있다.<br>쓴 적 없는 붓 끝에 먹이 맺혀 있다. 아무도 먹을 갈지 않았다.');
    openOv('<h3>먹</h3>붓걸이 밑 바닥에 먹이 떨어져 있다. 붓 끝이 젖어 있다.<br>일지는 아직 다 풀지 못했다. 그래도 마지막 장은 비어 있다.'   // 성급한 각성(✳ 11/4): 다 풀기 전에 마지막 장을 씀
      + '<div style="text-align:center;margin-top:14px"><button class="btn rec" id="bHasty" style="color:var(--ink);border-color:#00000066">붓을 든다</button></div>');
    document.getElementById('bHasty').addEventListener('click', ev => { ev.stopPropagation(); closeOv(); endGame('hasty'); }); } });
END.hasty = { name:'서둘러 깨우다', kind:'이야기', n: () => 0, lim: () => 1, omen(){},
  scene: () => ['다 풀지 못한 일지의 마지막 장에 붓을 댔다.',
    '쓰는 글자마다 앞 장의 풀지 못한 글자가 번져 들어왔다.',
    '집 밑으로 무엇이 지나갔다. 이번에는 돌아오지 않고 그 자리에 멈추었다.',
    '그날부터 밤에도 물이 빠지지 않았다.',
    '끝은 읽는 이가 쓴다. 다 읽지 않은 이가 쓴 끝은, 바다가 마저 썼다.'],
  codex: '다 읽기 전에 마지막 장을 썼다.',
  only: () => '<b>번진 장</b> — 마른 뒤에도 만지면 손끝이 젖는다.',
  relics: [], gahun: null };
// 흔적(서둘러 깨우다): 깨어 있는 바다 — 가주의 겁이 더 빨리 참(01_state gahunK) · 아침마다 대문 앞에 조개가 밀려와 있음(물가의 사람들에게 넘길 것)
HOOK.tick.push(() => { if (S.trace !== 'hasty' || S.stage !== 'room' || S.ended || gameHour() < K.hastyShoreHour || S.shoreDay === dayKey()) return;
  S.shoreDay = dayKey(); S.sea = S.sea || { kelp:0, shell:0 }; S.sea.shell += K.hastyShell; ledger(`아침에 보니 대문 앞 모래까지 물이 들어와 있음. 문턱에 조개 ${K.hastyShell}`); save(); });
// 다 풀었는데 넋이 아직 또렷하면(19_layer ③): 하루 한 번은 창, 그 뒤엔 그냥 펴짐 — 손으로 넘기면 광기가 쌓임(19_mad 시조의 흔적)
HOOK.desk.push(() => { if (!jourAll() || endReady() || itemAt('desk') !== 'jour' || S.notYet === dayKey()) return false;
  S.notYet = dayKey(); save();
  openOv(`<h3>${jourName()}</h3>맨 끝 장까지 넘겼다. 무엇이 적혀 있는 것 같은데 눈이 자꾸 미끄러진다.<br>아직 읽히지 않는다.<br><br><span style="font-size:13px;opacity:.75">종이에 비친 가주의 얼굴이 너무 또렷하다.</span>`);
  return true; });
// 다음 권이 있으면 넘어감
HOOK.tick.push(() => { if (bookOpen || !S.sideRead.jour || jVol() > 2 || !(S.deep || {})['jour' + (jVol() + 1)]) return;
  S.jV = jVol() + 1; S.jD = 0; S.sideRead.jour = false; save(); if (typeof tlog === 'function') tlog('일지 ' + S.jV + '권'); });
HOOK.desk.push(() => { if (!endReady() || itemAt('desk') !== 'jour') return false;   // 서안의 일지: 읽는 대신 빈 마지막 장
  openOv('<h3>' + jourName() + '</h3>펼쳐져 있다. 덮어 둔 적이 없는데.<br>장마다 젖어 있는데 마지막 장만 말라 있다. 비어 있다.'
    + '<div style="text-align:center;margin-top:14px"><button class="btn rec" id="bLastPg" style="color:var(--ink);border-color:#00000066">붓을 든다</button></div>');
  document.getElementById('bLastPg').addEventListener('click', ev => { ev.stopPropagation(); ov.classList.add('hidden'); writeLast(); });
  return true; });
END.sea0 = { name:'마지막 장을 잇다', kind:'엔딩', n: () => 0, lim: () => 1, omen(){},
  scene: () => S.depth ? LAYER_SCENE[S.depth] : ['마지막 장에 붓을 대자 먹이 번졌다. 집 밑으로 무엇이 한 번 지나갔다. 물소리가 났다.',
    '명부의 마지막 줄, 읽히지 않던 이름이 풀렸다 — 守津. 그리고 지워졌다.',
    '찻주전자가 말라 있었다. 처음으로.',
    '족보의 먹줄 세 줄이 옅어졌다. 그 밑에 이름이 있었다.',
    '물가의 사람들은 그해, 바다 대신 해를 보았다.',
    '가주는 책을 덮었다. 이번에는 끝까지 읽고서.'],
  codex: '13세가 멈춘 장을 이어 쓰고, 책을 덮었다.',
  only: () => '<b>마른 찻주전자</b> — 뚜껑을 열면 바닥에 소금이 한 겹 앉아 있다.',
  relics: [], gahun: 1 };
function writeLast(){
  if (typeof tlog === 'function') tlog('마지막 장');
  const lines = [`${genHj(LINE.gen)}世 ${josa((S.sur || '') + (S.name || ''), '이', '가')} 이 장을 잇는다.`, '읽은 이는 읽힌다.', '여기서 덮는다.'];
  const all = Array.from(lines.join('\n')); let i = 0, passed = false;
  const el = document.createElement('div'); el.id = 'endScene'; el.style.background = '#0b0907'; document.body.appendChild(el);
  el.innerHTML = `<div class="sh13"><b>${glyphs('바', 13)}</b></div><div class="hanji endRec r13"><h3>마지막 장</h3><p class="el on">13세의 글씨가 멈춘 자리. 그다음 장이 비어 있다.</p><p class="el on">쓴 적 없는 붓 — 먹을 찍지 않았는데 붓 끝이 젖어 있다.</p>
    <div class="bk13"><div class="pg13 old">${alienHtml(glyphs('남은 장은 굴에 두고 간다 간도 함께 나는', 613))}</div><div class="pg13" id="w13"></div></div><div class="el on endTap" id="t13">— 눌러서 쓴다 —</div></div>`;
  const w = el.querySelector('#w13'), tap = el.querySelector('#t13');
  el.addEventListener('click', () => {
    if (i >= all.length) return;
    for (let n = 0; n < 2 && i < all.length; n++){ const ch = all[i++];                     // 한 자씩 붓으로 긋듯 나타남(style.css .bc)
      w.insertAdjacentHTML('beforeend', ch === '\n' ? '<br>' : ch === ' ' ? ' ' : `<span class="bc" style="animation-delay:${n * 0.2}s">${esc(ch)}</span>`); }
    noise(0.12, 900, 0.05, 'bandpass');
    if (!passed && i > all.length / 2){ passed = true;                                       // 예고 하나: 물빛이 한 번 비치고, 책장 너머로 큰 글자 모양의 그림자가 지나감. 물소리
      el.animate([{ background:'#0b0907' }, { background:'#173840' }, { background:'#0b0907' }], { duration: 2600 });
      el.querySelector('.sh13').classList.add('go');
      noise(2.2, 90, 0.3, 'lowpass'); if (typeof waveOne === 'function') { waveOne(0.5); setTimeout(() => waveOne(0.35), 900); } }
    if (i >= all.length){ tap.textContent = ''; setTimeout(() => { el.remove(); LINE.ending.sea = (LINE.ending.sea || 0) + 1; endGame('sea0'); sea0Fx(); }, 1800); }
  });
}
// 끝 장면 여섯 줄에 그림 하나씩: 19_rebirth endScene이 줄(.endRec p.el)에 on을 붙일 때 같은 차례의 그림을 띄움(그 함수는 건드리지 않음)
function sea0Fx(){
  const el = document.getElementById('endScene'), rec = el && el.querySelector('.endRec'); if (!rec || S.ended !== 'sea0') return;
  const rnd = n => Math.round((Math.random() - 0.5) * n);
  const sj = ['守', '津'].map(ch => `<span class="sjc">${[0, 1, 2, 3, 4].map(k => `<i style="--t:${k * 20}%;--b:${80 - k * 20}%;--dx:${rnd(90)}px;--dy:${rnd(60)}px;--r:${rnd(50)}deg">${ch}</i>`).join('')}</span>`).join('');
  const names = [85, 110, 135].map(x => [0, 1, 2, 3].map(k => `M${x - 5} ${22 + k * 22}h10M${x} ${19 + k * 22}v10M${x - 4} ${30 + k * 22}l8 3`).join('')).join('');
  const P = 'fill="#d6cab0"', L = 'fill="none" stroke="#cfc3a8" stroke-width="2.5"';
  rec.insertAdjacentHTML('afterbegin', `<div class="sx" aria-hidden="true">
    <div class="sv s0"><svg viewBox="0 0 220 120"><defs><filter id="sxInk"><feTurbulence baseFrequency=".09" numOctaves="2"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation="1.2"/></filter></defs>
      <rect x="40" y="8" width="140" height="104" ${P}/><g class="ink" fill="#140e09" filter="url(#sxInk)"><circle cx="110" cy="58" r="34"/><circle cx="134" cy="76" r="14"/><circle cx="90" cy="82" r="9"/><circle cx="126" cy="38" r="7"/></g></svg></div>
    <div class="sv s1"><div class="sj">${sj}</div></div>
    <div class="sv s2"><svg viewBox="0 0 220 120"><defs><clipPath id="sxPot"><path d="M78 52Q78 104 110 104Q142 104 142 52Z"/></clipPath></defs>
      <g clip-path="url(#sxPot)"><rect class="wt" x="70" y="56" width="80" height="50" fill="#35565c"/></g><rect class="salt" x="86" y="99" width="48" height="3" fill="#e9e5da"/>
      <path d="M78 52Q78 104 110 104Q142 104 142 52ZM142 64Q164 58 170 40M78 62Q58 62 62 80Q66 92 82 90M90 52Q110 40 130 52" ${L}/><circle cx="110" cy="43" r="3" fill="#cfc3a8"/></svg></div>
    <div class="sv s3"><svg viewBox="0 0 220 120"><rect x="50" y="6" width="120" height="108" ${P}/><path class="nm" d="${names}" fill="none" stroke="#3a2a1c" stroke-width="2" stroke-linecap="round"/>
      <g class="st" fill="#1a120b"><rect x="80" y="14" width="10" height="92" rx="4"/><rect x="105" y="12" width="10" height="94" rx="4"/><rect x="130" y="15" width="10" height="90" rx="4"/></g></svg></div>
    <div class="sv s4"><svg viewBox="0 0 220 120"><defs><radialGradient id="sxSun"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".35" stop-color="#e8a050" stop-opacity=".7"/><stop offset="1" stop-color="#e8a050" stop-opacity="0"/></radialGradient><clipPath id="sxSky"><rect width="220" height="86"/></clipPath></defs>
      <g clip-path="url(#sxSky)"><g class="sun"><circle cx="110" cy="86" r="48" fill="url(#sxSun)"/><circle cx="110" cy="86" r="13" fill="#ffe8b0"/></g></g><path d="M10 86H210" stroke="#cfc3a8" stroke-opacity=".5"/>
      <path class="wv" d="M84 93h22M118 93h22M92 100h36M100 107h20" stroke="#e8b070" stroke-opacity=".6"/>
      <g fill="#0a0806">${[28, 40, 50, 170, 183].map((x, k) => `<rect x="${x - 2}" y="${102 - k % 2 * 3}" width="4" height="12"/><circle cx="${x}" cy="${99 - k % 2 * 3}" r="2.6"/>`).join('')}</g></svg></div>
    <div class="sv s5"><div class="bk"><div class="bl"></div><div class="br"></div></div></div></div>`);
  el.classList.add('sea0'); el.insertAdjacentHTML('afterbegin', '<div class="sxl"></div>');
  const ps = [...rec.querySelectorAll('p.el')], sv = [...rec.querySelectorAll('.sv')], light = el.querySelector('.sxl');
  const mo = new MutationObserver(() => { const n = ps.filter(p => p.classList.contains('on')).length - 1;
    sv.forEach((v, k) => v.classList.toggle('on', k === n)); light.classList.toggle('on', n >= 4);
    if (n === 5){ mo.disconnect(); setTimeout(() => sFlip(), 900); } });
  ps.forEach(p => mo.observe(p, { attributes:true, attributeFilter:['class'] }));
}
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended) return; lostTick(); caveTick(); });
