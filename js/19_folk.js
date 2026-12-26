'use strict';
// ───────── 승인됐는데 빠져 있던 사람·편지·빚 (아이디어 제안(페이블) ①-2 ②-1 ③-3 ③-4 ③-6 ④-1 ④-2 ④-3 ④-4, 12/26 — 숫자·문구는 ✳) ─────────
const folkBtn = (id, t) => `<button class="btn rec" id="${id}" style="color:var(--ink);border-color:#00000066;margin:4px">${t}</button>`;
const sjSoft = () => (S.replyPick || {}).sj === 'b';   // 한서진 답장 끝 줄 「서두르지 말고 읽으시오.」: 덜 겁먹고 조금 느림(다른 메인과 같은 몫, 08_researcher)

// ── 의원은 부르는 사람: 누군가 눈이 뒤집히면(4단계) 반장이 권함 → 대문에 의원을 청하는 글 → 며칠 뒤 옴 ──
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended || window.BOOTING || S.docFrom != null || S.docAsk) return;
  const k = docWho().find(j => rMadSt(j) >= 4); if (!k) return;
  S.docAsk = 'want'; save();
  pushNote('<h3>쪽지</h3>' + vlet(['가주께.', `${docNm(k)}의 눈이 이상합니다.`, '흰자만 보일 때가 있습니다.', '의원을 불러야 할 것 같습니다.', '방은 의원이 보지 않습니다.', '대문에 따로 글을 붙여야 옵니다.'], k !== 'sj' && S.rArrived ? '한서진 올림.' : arrived('ojr') ? '오정림 올림.' : '별채 사람들 올림.', 'min(44vh,320px)')); });
{ const g = GATE_OBJ.filter(o => o.id === 'gBang' || o.id === 'gBangSpot'); for (const o of g) o.glow = () => S.docAsk === 'want'; }
HOOK.ov.push(() => { const h = ovHead(); if (!S.docAsk || S.docFrom != null && S.docAsk !== 'post' || !(document.getElementById('bUnpost') || document.getElementById('bRepost')) || !ovEnd()) return;
  if (S.docAsk === 'post') return void addLine(ovEnd(), docHere() || S.docSeen ? '' : '곁에 의원을 청하는 글이 붙어 있다. 「눈을 보는 의원을 구함.」');
  const d = addLine(ovEnd(), '<div style="text-align:center">' + folkBtn('bDocAsk', '곁에 의원을 청하는 글을 붙인다') + '</div>'); d.style.opacity = 1;
  document.getElementById('bDocAsk').addEventListener('click', ev => { ev.stopPropagation(); S.docAsk = 'post'; S.docFrom = dayKey() + K.docCome; save(); ov.classList.add('hidden'); noise(0.25, 900, 0.06); if (typeof tlog === 'function') tlog('의원을 청하는 글을 붙임'); }); });

// ── 일반 지원자 답장에 덧붙이는 한 줄: 「밤에도 남아 주시오」면 밤에 남음(별채 창 '남게 한다'와 같은 값) ──
HOOK.ov.push(() => { const k = curApplicant(), b = document.getElementById('bHire'); if (!ovHead().startsWith('지원서 — ') || !b || !k || !isGen(k) || DEF(k).night || DEF(k).early) return;
  const d = document.createElement('div'); d.style.cssText = 'font-size:13px;margin-bottom:6px'; const s = S.st[k];
  d.innerHTML = '<span style="opacity:.6">답장 끝에 한 줄</span><br>' + [['0', '해 지면 돌아가시오.'], ['1', '밤에도 남아 주시오.']].map(([v, t]) => `<span class="rec" data-nl="${v}" style="cursor:pointer;margin:0 6px;opacity:${(v === '1') === !!s.nightKeep ? 1 : .4}">「${t}」</span>`).join('');
  b.parentNode.prepend(d);
  d.querySelectorAll('[data-nl]').forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); s.nightKeep = e.dataset.nl === '1'; save(); d.querySelectorAll('[data-nl]').forEach(x => x.style.opacity = x === e ? 1 : .4); })); });

// ── 녹은 사본으로 받겠습니다: 녹봉 대신 하루에 쪽이 빠져나감(19_money payTick) · 밤에 그 사본을 읽어 광기가 빨리 참(19_mad) ──
HOOK.tick.push(() => { const k = S.stage === 'room' && curApplicant(); if (!k || !isGen(k) || S.st[k].paper != null || S.st[k].odd == null) return;
  const s = S.st[k]; s.paper = !s.odd && !s.kin && !s.back && mulberry(+k.slice(1) * 104729 + LINE.gen)() < K.paperP; save(); });
HOOK.ov.push(() => { const k = curApplicant(), v = ovBody.querySelector('.vletter'); if (!ovHead().startsWith('지원서 — ') || !v || !k || !isGen(k) || !S.st[k].paper) return;
  const d = document.createElement('div'); d.style.cssText = 'font-size:13px;opacity:.75;margin-top:8px'; d.textContent = '끝에 한 줄. 「녹은 쌀 대신 사본으로 받겠습니다.」'; v.after(d); });

// ── 형제 가운데 하나가 바다에서 돌아오지 않으면 ──
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended) return;
  for (const k of genKeys()){ const s = S.st[k], o = s.kin && S.st[s.kin]; if (!o) continue;
    for (const [a, b, bk] of [[s, o, s.kin], [o, s, k]]) if (a.missing && b.arr && !b.gone && b.kinSea == null && Date.now() - a.quit > DAY_MS() / 2){ b.kinSea = true;
      S.sideLog = (S.sideLog || []).concat([['sj', `${josa(DEF(bk).name, '이', '가')} 날마다 대문 앞에 서서 바다 쪽을 본다.`]]).slice(-40); save(); } } });

// ── 글을 배운 일꾼: 사본이 나도는 집에서 며칠 지나면 서안에 서툰 쪽지 ──
const CLUMSY = [['가주 어룬.', '저도 글을 조금 압니다.', '밤에 벅에서', '누가 책을 넘깁니다.', '사람이 아닙니다.'], ['가주 어룬.', '글은 인제 안 배울람니다.', '배우고 나니', '벽에 그은 금이', '글로 보입니다.']];
HOOK.tick.push(() => { const n = S.clumsy || 0; if (S.stage !== 'room' || S.ended || window.BOOTING || !S.worker || n >= CLUMSY.length || !S.soldN || Date.now() - S.worker.at < K.clumsyDays[n] * DAY_MS()) return;
  S.clumsy = n + 1; pushNote('<h3>서툰 쪽지</h3>' + vlet(CLUMSY[n].map((t, i) => `<span style="font-size:${[19, 15, 21, 16, 18][i]}px;letter-spacing:${[3, 0, 5, 1, 2][i]}px">${t}</span>`), '행낭채', 'min(44vh,320px)')); save(); });

// ── 수집가 한 사람의 편지 셋: 갈수록 글씨가 젖은 듯 번짐 ──
const SOJEONG = [
  [() => seaSoldN() >= 1, ['윤 가주께.', '보내신 것은 잘 받았습니다.', '값이 섭섭지 않으셨는지요.', '귀한 것을 알아보는 댁이라', '글을 따로 올립니다.']],
  [() => seaSoldN() >= 2, ['윤 가주께.', '같은 것이 더 있습니까.', '여울의 것 말고', '더 아래의 것 말입니다.', '값은 부르시는 대로 하겠습니다.']],
  [() => !!S.eyeJar, ['윤 가주께.', '눈을 감고도 읽는 분이', '댁에 계시다 들었습니다.', '한번 뵙게 해 주십시오.', '저희는 모두', '그렇게 되고 싶은 사람들입니다.']],
];
HOOK.tick.push(() => { const n = S.sojeong || 0; if (S.stage !== 'room' || S.ended || window.BOOTING || n >= SOJEONG.length || !SOJEONG[n][0]()) return;
  if (S.sojeongDay == null){ S.sojeongDay = dayKey(); save(); return; } if (dayKey() <= S.sojeongDay) return;   // 다음 날 아침에 옴
  S.sojeong = n + 1; S.sojeongDay = null;
  pushNote('<h3>편지</h3>' + vlet(SOJEONG[n][1].map(t => `<span style="text-shadow:${n}px ${n * 2}px ${n * 2}px #1a140f88">${t.replace('윤', esc(LINE.sur || S.sur))}</span>`), '沼汀(소정) 올림.', 'min(46vh,340px)')); save(); });

// ── 물가의 사람들의 빚: 이자도 재촉도 없음. 다만 갚지 않은 동안 부적·대문의 얼굴이 하루걸러 듣지 않음(19_sosil guarded) ──
HOOK.ov.push(() => { if (ovHead() !== '물가의 사람들' || !ovEnd() || !S.seaDebt && (S.money || 0) >= K.seaLoanAt) return;
  const d = addLine(ovEnd(), S.seaDebt ? '꾸어 준 돈 이야기는 꺼내지 않는다.<div style="text-align:center">' + folkBtn('bSeaBack', `갚는다 — ${fmtM(S.seaDebt)}`) + '</div>'
    : '급하시면 빌려 드리지요, 한다. 갚을 날은 정하지 않겠다고 한다.<div style="text-align:center">' + folkBtn('bSeaLoan', `빌린다 — ${fmtM(K.seaLoan)}`) + '</div>'); d.style.opacity = 1;
  const l = document.getElementById('bSeaLoan'), b = document.getElementById('bSeaBack');
  if (l) l.addEventListener('click', ev => { ev.stopPropagation(); S.seaDebt = K.seaLoan; S.seaDebtEver = true; S.money = (S.money || 0) + K.seaLoan; ledger(`물가에서 꾼 돈 + ${fmtM(K.seaLoan)}`); sCoin(); save(); openOv('<h3>대문 앞</h3>엽전 꾸러미가 젖어 있다. 문서는 쓰지 않았다.<br>한 사람이 문턱 안쪽을 한 번 들여다보고 갔다.'); });
  if (b) b.addEventListener('click', ev => { ev.stopPropagation(); if ((S.money || 0) < S.seaDebt) return openOv('<h3>대문 앞</h3>궤짝에 엽전이 모자란다. 괜찮다고, 천천히 하라고 한다.');
    S.money -= S.seaDebt; ledger(`물가에 갚음 - ${fmtM(S.seaDebt)}`); S.seaDebt = 0; sCoin(); save(); openOv('<h3>대문 앞</h3>엽전을 세지 않고 받는다. 아쉬운 얼굴이다.'); }); });

// ── 곳간의 쥐: 행랑채가 선 지 며칠 뒤부터 쌀이 하루 한 줌씩 줆. 부적이나 대문의 얼굴이 있으면 멎음 ──
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended || !S.worker || Date.now() - S.worker.at < K.ratDays * DAY_MS() || S.ratDay === dayKey()) return;
  S.ratDay = dayKey(); if (!guarded(dayKey()) && (S.money || 0) > 0){ S.money--; S.ratN = (S.ratN || 0) + 1; ledger((S.ratN < 3 ? '쌀이 한 줌 빔. 쥐인 듯함' : S.ratN === 3 ? '쌀이 한 줌 빔. 쥐가 아니다. 발자국이 젖어 있다' : '쌀이 한 줌 빔') + ` - ${fmtM(1)}`); } save(); });

// ── 판 사본의 소문(방 앞에서 들은 말): 많이 팔수록 며칠에 한 번 ──
const COPY_RUMOR = ['그 집 책을 읽은 아이가 물가에 나가 서 있더라.', '그 집 책은 덮어도 다음 줄이 생각난다더라.', '세책점에서 그 집 책만 표지가 눅눅하더라.', '그 집 책을 베껴 썼더니 제 글씨가 아니더라.'];
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended || (S.soldN || 0) < K.copyRumorAt) return; if (S.copyRumorDay != null && dayKey() - S.copyRumorDay < K.copyRumorEvery) return;
  S.copyRumorDay = dayKey(); S.copyRumorN = (S.copyRumorN || 0) + 1; S.rumors = (S.rumors || []).concat([COPY_RUMOR[(S.copyRumorN - 1) % COPY_RUMOR.length]]).slice(-12); save(); });

// ── 바다 지도의 조사단: 나가 있는 동안 붉은 점이 길을 따라감(05_map drawMap이 부름) ──
function digDots(g){
  const cur = S.dig && S.dig.cur, er = digOn() && cur && S.errs[cur.lead]; if (!er || !er.steps) return;
  const at = er.steps.findIndex(s => s.k === 'wait' && s.sc === 'away'), wait = at >= 0 ? er.steps[at].ms : 1, before = er.steps.slice(0, Math.max(0, at)).reduce((a, s) => a + (s.ms || 0), 0);
  const f = Math.max(0, Math.min(1, (Date.now() - er.t0 - before) / wait)), P = [[200, 340], [360, 420], [520, 470], [700, 520], DEST_PT[cur.dest || 'yeoul'].slice(0, 2)];
  const u = (f < 0.35 ? f / 0.35 : f > 0.65 ? (1 - f) / 0.35 : 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), x = P[i][0] + (P[i + 1][0] - P[i][0]) * (u - i), y = P[i][1] + (P[i + 1][1] - P[i][1]) * (u - i);
  g.fillStyle = '#9a2a1c'; for (let k = 0; k <= cur.hands.length + (cur.workers || 0); k++){ g.beginPath(); g.arc(x - 9 + k * 9, y - 16 - (k % 2) * 6, 4.5, 0, Math.PI * 2); g.fill(); }
}
