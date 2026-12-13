'use strict';
// ───────── 족보가 가지를 침 (기획서 💡 '게임의 깊이도' — 선생님 11/10 "와 이건 진짜 좋다", 12/6 "추가하기로 한 것") ─────────
// 둘째 대부터 이름 짓는 족보 장에 형제 셋이 흐리게 적혀 있음 — 누가 잇느냐에 따라 성향이 다름(S.sib, gahunK에 곱함). 1대는 없음.
const SIB = [   // [자리, 족보 곁 글, 곱하는 것]
  ['맏이', '글을 일찍 깨쳤으나 밤에 자주 깼다.', { read: 1.1, fear: 1.15 }],
  ['둘째', '셈이 밝아 장터 사람들이 알아보았다.', { copy: 1.25, read: 0.95 }],
  ['막내', '어려서부터 바닷가에서 놀았다. 무서운 것을 몰랐다.', { fear: 0.85, mad: 1.2 }],
];
const sibK = k => ((SIB[S.sib] || [])[2] || {})[k] || 1;
(() => { if (LINE.gen <= 17 || !document.getElementById('bReName')) return;
  const names = SIB.map((b, i) => i === 0 && LINE.nextName && LINE.nextName.gen === LINE.gen ? LINE.nextName.n : pickName()), row = iName.closest('.row');   // 맏이 = 족보에 흐리게 먼저 적혀 있던 이름(19_jokbo unbornRow)
  if (S.sib == null){ S.sib = 0; save(); }
  row.insertAdjacentHTML('afterend', '<div class="row" id="sibRow" style="flex-wrap:wrap;gap:4px 10px">' + SIB.map((b, i) =>
    `<span class="rec" data-sib="${i}" style="font-size:13px;cursor:pointer;opacity:${i === S.sib ? 1 : .5}">${b[0]} ${esc(names[i])}<span style="display:block;font-size:11px;opacity:.7">${b[1]}</span></span>`).join('') + '</div>');
  iName.placeholder = names[S.sib];
  document.querySelectorAll('[data-sib]').forEach(el => el.addEventListener('click', () => { S.sib = +el.dataset.sib; save(); iName.value = ''; iName.placeholder = names[S.sib];
    document.querySelectorAll('[data-sib]').forEach(e => e.style.opacity = +e.dataset.sib === S.sib ? 1 : .5); }));
  document.getElementById('bReName').remove();   // 이름은 형제 중에서(직접 적는 것은 그대로 됨)
})();
