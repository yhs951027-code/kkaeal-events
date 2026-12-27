/* ==========================================================================
   깨알줍줍 — 앱 로직 (의존성 없음)
   ========================================================================== */
(function () {
  'use strict';

  const DATA = (window.KKAEAL_DATA && Array.isArray(window.KKAEAL_DATA.events))
    ? window.KKAEAL_DATA
    : { updated: '', total: 0, events: [] };

  const PAGE = 24;
  const MS_DAY = 86400000;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const gridEl = $('#grid');
  const emptyEl = $('#empty');
  const moreEl = $('#more');
  const resultEl = $('#result');
  const updatedEl = $('#updated');
  const searchEl = $('#search');
  const searchClearEl = $('#searchClear');
  const sortEl = $('#sort');
  const chipsEl = $('#chips');

  // 'survey'는 예전 extra_events.json 표기 — '퀴즈·설문'(quiz)으로 합쳐 보여준다 (2026-12-27)
  const TYPE_LABEL = { quiz: '퀴즈·설문', survey: '퀴즈·설문', sns: 'SNS·댓글', contest: '공모', trial: '체험단', coupon: '쿠폰·혜택' };
  for (const ev of DATA.events) {
    if (ev.type === 'survey') ev.type = 'quiz';
  }

  const state = { filter: 'all', q: '', sort: 'deadline', shown: PAGE };

  /* ---------- helpers ---------- */
  function todayStart() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function parseDate(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function daysLeft(iso) {
    return Math.round((parseDate(iso) - todayStart()) / MS_DAY);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function norm(s) {
    return String(s || '').toLowerCase().replace(/\s+/g, '').replace(/[()[\]{}·・,.]/g, '');
  }

  function ddayText(n, ev) {
    if (ev && ev.ongoing) return '상시';
    if (n < 0) return '마감';
    if (n === 0) return 'D-DAY';
    return 'D-' + n;
  }

  function ddayClass(n, ev) {
    if (ev && ev.ongoing) return '';
    if (n < 0) return 'd-closed';
    if (n === 0) return 'd-today';
    if (n <= 3) return 'd-soon';
    if (n <= 7) return 'd-week';
    return '';
  }

  function typeTag(type) {
    const label = TYPE_LABEL[type] || '이벤트';
    return `<span class="tag t-${esc(type)}">${esc(label)}</span>`;
  }

  function loginTag(ev) {
    const cls = ev.login === 'no' ? 't-no' : ev.login === 'yes' ? 't-yes' : 't-check';
    return `<span class="tag ${cls}">${esc(ev.loginLabel || '참여 방식 확인')}</span>`;
  }

  /* ---------- filtering ---------- */
  function matchFilter(ev, f, n) {
    if (f === 'global') return ev.scope === 'global';
    // 유형 필터(퀴즈·SNS·공모)는 국내 이벤트만 본다. 글로벌은 자기 칩(🌐)에서 따로 본다.
    // 오늘 마감·무로그인은 성격이 달라 글로벌도 함께 걸린다.
    const domestic = ev.scope !== 'global';
    switch (f) {
      case 'today': return n === 0;
      case 'nologin': return ev.login === 'no';
      case 'sns': return domestic && ev.type === 'sns';
      case 'quiz': return domestic && (ev.type === 'quiz' || ev.type === 'survey');
      case 'contest': return domestic && (ev.type === 'contest' || ev.type === 'trial');
      case 'coupon': return domestic && ev.type === 'coupon';
      default: return true;
    }
  }

  function filtered() {
    const q = norm(state.q);
    const out = [];

    for (const ev of DATA.events) {
      const n = daysLeft(ev.deadline);
      if (!matchFilter(ev, state.filter, n)) continue;
      if (q) {
        const hay = norm([ev.title, ev.org, ev.reward, ev.method, TYPE_LABEL[ev.type]].join(' '));
        if (!hay.includes(q)) continue;
      }
      out.push({ ev, n });
    }

    if (state.sort === 'latest') {
      out.sort((a, b) => {
        const ax = a.ev.added || '';
        const bx = b.ev.added || '';
        if (ax !== bx) return bx.localeCompare(ax);       // 최근 등록 우선, 미상은 뒤로
        return a.ev.deadline.localeCompare(b.ev.deadline);
      });
    } else {
      out.sort((a, b) => {
        if (a.n !== b.n) {
          if (a.n < 0) return 1;                          // 마감된 건 맨 뒤
          if (b.n < 0) return -1;
          return a.n - b.n;
        }
        return a.ev.title.localeCompare(b.ev.title, 'ko');
      });
    }
    return out;
  }

  /* ---------- rendering ---------- */
  function cardHTML(ev, n) {
    const closed = n < 0;
    const isGlobal = ev.scope === 'global';
    const cls = ['card'];
    if (n === 0) cls.push('is-today');
    if (closed) cls.push('is-closed');
    if (isGlobal) cls.push('is-global');

    const glBadge = isGlobal
      ? `<span class="badge-global" title="${esc([ev.region, ev.caution].filter(Boolean).join(' · ') || '해외 사이트 디지털 경품')}">🌐 글로벌</span>`
      : '';
    const glMeta = isGlobal
      ? `<p class="gl-meta"><span class="gl-region"><span class="gl-ico" aria-hidden="true">🌍</span><span class="gl-txt">${esc(ev.region || '지역 제한은 공지 확인')}</span></span><span class="gl-code">디지털 코드</span></p>`
      : '';

    const announce = ev.announce
      ? `<span class="announce"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M5 1v1.2h6V1h1.5v1.2H14a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3.2a1 1 0 0 1 1-1h1.5V1H5Zm8 5.3H3V13h10V6.3Z"/></svg>${esc(ev.announce)}</span>`
      : `<span class="announce">발표일 미정</span>`;

    return `
      <a class="${cls.join(' ')}" href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer"
         aria-label="${esc(ev.title)} — ${esc(ev.org)} 원문 열기">
        <div class="card-top">
          <span class="org">${esc(ev.org)}</span>
          ${glBadge}
          <span class="dday ${ddayClass(n, ev)}">${ddayText(n, ev)}</span>
        </div>
        <h3 class="card-title">${esc(ev.title)}</h3>
        <p class="reward"><span class="ico" aria-hidden="true">${isGlobal ? '🎟️' : '🎁'}</span><span>${esc(ev.reward)}</span></p>
        ${glMeta}
        <div class="tags">
          ${typeTag(ev.type)}
          ${loginTag(ev)}
          <span class="tag">약 ${ev.minutes}분</span>
        </div>
        <div class="card-foot">
          ${announce}
          <span class="go">원문 보기 <span aria-hidden="true">↗</span></span>
        </div>
      </a>`;
  }

  function render() {
    const rows = filtered();
    const visible = rows.slice(0, state.shown);

    gridEl.innerHTML = visible.map(({ ev, n }) => cardHTML(ev, n)).join('');
    emptyEl.hidden = rows.length > 0;
    moreEl.hidden = rows.length <= state.shown;
    if (!moreEl.hidden) {
      moreEl.textContent = `더 보기 (${rows.length - state.shown}개 남음)`;
    }

    const filterName = {
      all: '전체 이벤트', today: '오늘 마감', nologin: '로그인 없이 참여',
      sns: 'SNS·댓글', quiz: '퀴즈·설문', contest: '공모·체험단', coupon: '쿠폰·혜택',
      global: '글로벌 디지털 경품',
    }[state.filter];

    let label = `<b>${rows.length}</b>개 ${esc(filterName)}`;
    if (state.q) label += ` · <span class="q">‘${esc(state.q)}’</span> 검색 결과`;
    resultEl.innerHTML = label;

    document.title = state.filter === 'all' && !state.q
      ? '깨알줍줍 — 오늘 참여할 수 있는 경품 이벤트만'
      : `${filterName} ${rows.length}개 · 깨알줍줍`;
  }

  function renderCounts() {
    const defs = [
      ['all', () => true],
      ['today', (ev, n) => n === 0],
      ['nologin', (ev) => ev.login === 'no'],
      ['sns', (ev) => ev.scope !== 'global' && ev.type === 'sns'],
      ['quiz', (ev) => ev.scope !== 'global' && (ev.type === 'quiz' || ev.type === 'survey')],
      ['contest', (ev) => ev.scope !== 'global' && (ev.type === 'contest' || ev.type === 'trial')],
      ['coupon', (ev) => ev.scope !== 'global' && ev.type === 'coupon'],
      ['global', (ev) => ev.scope === 'global'],
    ];
    const counts = {};
    for (const ev of DATA.events) {
      const n = daysLeft(ev.deadline);
      for (const [key, fn] of defs) if (fn(ev, n)) counts[key] = (counts[key] || 0) + 1;
    }
    for (const btn of chipsEl.querySelectorAll('.chip')) {
      const b = btn.querySelector('b');
      if (b) b.textContent = counts[btn.dataset.filter] || 0;
    }
    const week = DATA.events.filter((ev) => {
      const n = daysLeft(ev.deadline);
      return n >= 0 && n <= 7;
    }).length;
    const stats = { all: DATA.events.length, today: counts.today, nologin: counts.nologin, week };
    for (const [k, v] of Object.entries(stats)) {
      const el = document.querySelector(`[data-stat="${k}"]`);
      if (el) el.innerHTML = `${v}<small>개</small>`;
    }
  }

  function renderPick() {
    const listEl = $('#pickList');
    const headEl = $('#pickCount');
    if (!listEl) return;
    const rows = DATA.events
      .map((ev) => ({ ev, n: daysLeft(ev.deadline) }))
      .filter((x) => x.n >= 0)
      .sort((a, b) => a.n - b.n)
      .slice(0, 3);
    const todayCount = DATA.events.filter((ev) => daysLeft(ev.deadline) === 0).length;
    if (headEl) headEl.textContent = todayCount ? `${todayCount}건` : '';
    listEl.innerHTML = rows.map(({ ev, n }) => `
      <li>
        <a href="${esc(ev.url)}" target="_blank" rel="noopener noreferrer">
          <span class="p-org">${esc(ev.org)}</span>
          <span class="p-title">${esc(ev.title)}</span>
          <span class="p-dday">${ddayText(n, ev)}</span>
        </a>
      </li>`).join('');
  }

  /* ---------- interactions ---------- */
  function setFilter(f, opts) {
    state.filter = f;
    state.shown = PAGE;
    for (const btn of chipsEl.querySelectorAll('.chip')) {
      const on = btn.dataset.filter === f;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    if (!opts || opts.hash !== false) {
      const hash = f === 'all' ? '' : '#' + f;
      history.replaceState(null, '', location.pathname + location.search + hash);
    }
    render();
  }

  chipsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    setFilter(btn.dataset.filter);
    const bar = document.querySelector('.filterbar');
    const offset = (bar ? bar.offsetHeight : 110) + 10;
    const y = document.querySelector('#list').getBoundingClientRect().top + window.scrollY - offset;
    if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  });

  document.querySelectorAll('[data-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      setFilter(btn.dataset.quick);
      document.querySelector('#list').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  let t;
  searchEl.addEventListener('input', () => {
    state.q = searchEl.value;
    state.shown = PAGE;
    searchClearEl.hidden = !searchEl.value;
    clearTimeout(t);
    t = setTimeout(render, 90);
  });

  searchClearEl.addEventListener('click', () => {
    searchEl.value = '';
    state.q = '';
    state.shown = PAGE;
    searchClearEl.hidden = true;
    render();
    searchEl.focus();
  });

  sortEl.addEventListener('change', () => {
    state.sort = sortEl.value;
    state.shown = PAGE;
    render();
  });

  moreEl.addEventListener('click', () => {
    state.shown += PAGE;
    render();
  });

  $('#reset').addEventListener('click', () => {
    searchEl.value = '';
    state.q = '';
    searchClearEl.hidden = true;
    sortEl.value = 'deadline';
    state.sort = 'deadline';
    setFilter('all');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchEl) {
      e.preventDefault();
      searchEl.focus();
    } else if (e.key === 'Escape' && document.activeElement === searchEl) {
      searchEl.blur();
    }
  });

  /* ---------- AD SLOT 2 · 초대코드 복사 ---------- */
  function initInviteCopy() {
    const btn = $('#museCode');
    if (!btn) return;

    const code = (btn.getAttribute('data-copy') || btn.textContent || '').trim();
    const hint = $('.muse-code-hint', btn);
    const baseHint = hint ? hint.textContent : '';
    let hintTimer = 0;

    function toast(msg) {
      let el = $('.toast');
      if (!el) {
        el = document.createElement('p');
        el.className = 'toast';
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        document.body.appendChild(el);
      }
      el.textContent = msg;
      // 재시작해서 연속 클릭에도 잔상이 남지 않게 한다
      el.classList.remove('is-on');
      void el.offsetWidth;
      el.classList.add('is-on');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('is-on'), 1900);
    }

    function legacyCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }

    function feedback(ok) {
      btn.classList.toggle('is-copied', ok);
      if (hint) {
        hint.textContent = ok ? '복사됨!' : '길게 눌러 선택';
        clearTimeout(hintTimer);
        hintTimer = setTimeout(() => {
          hint.textContent = baseHint;
          btn.classList.remove('is-copied');
        }, 1900);
      }
      toast(ok ? `초대코드 ${code} 복사했어요` : '복사가 안 됐어요. 코드를 직접 선택해 주세요');
    }

    btn.addEventListener('click', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code)
          .then(() => feedback(true))
          .catch(() => feedback(legacyCopy(code)));
      } else {
        feedback(legacyCopy(code));
      }
    });
  }

  /* ---------- 오늘 방문 횟수 (실제 카운터 API) ---------- */
  // GitHub Pages는 정적 사이트라 서버 집계가 없다. 무료 공개 카운터 Abacus
  // (abacus.jasoncameron.dev, CORS 허용)로 한국 시간 기준 하루 방문 횟수를 센다.
  //  - 이 세션에서 아직 안 셌으면 /hit 으로 1 증가, 이미 셌으면 /get 으로 값만 읽는다.
  //  - 응답이 없거나 숫자가 아니면 배지를 그대로 숨긴다(깨진 숫자·'-' 표시 없음).
  function initVisitorCount() {
    const badge = $('#visitBadge');
    const countEl = $('#visitCount');
    if (!badge || !countEl) return;

    const NS = 'kkaeal-xyz';
    const API = 'https://abacus.jasoncameron.dev';
    const SKEY = 'kkaeal-visit-day';

    function kstDay() {
      try {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
        }).format(new Date()).replace(/-/g, '');
      } catch (e) {
        return '';
      }
    }

    const day = kstDay();
    if (!day) return;

    let counted = '';
    try { counted = sessionStorage.getItem(SKEY) || ''; } catch (e) {}
    const inc = counted !== day;

    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    // 카운터(abacus)가 느릴 때 4~8초 걸리는 경우가 있어 15초까지 기다린다 (2026-12-21).
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 15000) : null;

    fetch(`${API}/${inc ? 'hit' : 'get'}/${NS}/d-${day}`, {
      cache: 'no-store',
      signal: ctrl ? ctrl.signal : undefined
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        const n = json && json.value;
        if (typeof n !== 'number' || !isFinite(n) || n < 0) return;
        countEl.textContent = n.toLocaleString('ko-KR');
        badge.hidden = false;
        if (inc) { try { sessionStorage.setItem(SKEY, day); } catch (e) {} }
      })
      .catch(() => { /* 실패 시 배지 숨김 유지 */ })
      .then(() => { if (timer) clearTimeout(timer); });
  }

  /* ---------- init ---------- */
  function init() {
    const nbClose = $('#noticeBarClose');
    if (nbClose) {
      nbClose.addEventListener('click', () => {
        const bar = $('#noticeBar');
        if (bar) bar.hidden = true;
      });
    }

    /* 상단 클린 배너: 닫으면 같은 세션에서는 다시 뜨지 않음 */
    const cbClose = $('#cleanBarClose');
    if (cbClose) {
      cbClose.addEventListener('click', () => {
        const bar = $('#cleanBar');
        if (bar) bar.hidden = true;
        try { sessionStorage.setItem('kkj-clean-bar-dismissed', '1'); } catch (e) {}
      });
    }

    const updated = DATA.updated || '';
    if (updated) {
      const [y, m, d] = updated.split('-');
      const label = `${y}.${m}.${d}`;
      updatedEl.textContent = `${label} 기준`;
      const foot = $('#footDate');
      if (foot) foot.textContent = label;
    }

    renderCounts();
    renderPick();
    initInviteCopy();
    initVisitorCount();
    const fromHash = location.hash.replace('#', '');
    if (['today', 'nologin', 'sns', 'quiz', 'contest', 'coupon', 'global'].includes(fromHash)) {
      setFilter(fromHash, { hash: false });
    } else {
      setFilter('all', { hash: false });
    }
  }

  init();
})();
