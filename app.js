'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'th-sso-salary.language';
const stateStorageKey = 'th-sso-salary.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULTS = Object.freeze({
  grossMonthly: 45000,
  pvdRate: 5,
  extraAllowances: 0,
  ssoRule: 'proposed17500'
});

function loadState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULTS };
    return {
      grossMonthly: Number.isFinite(Number(parsed.grossMonthly)) ? Math.max(0, Math.min(2000000, Number(parsed.grossMonthly))) : DEFAULTS.grossMonthly,
      pvdRate: [0, 3, 5, 10, 15].includes(Number(parsed.pvdRate)) ? Number(parsed.pvdRate) : DEFAULTS.pvdRate,
      extraAllowances: Number.isFinite(Number(parsed.extraAllowances)) ? Math.max(0, Math.min(2000000, Number(parsed.extraAllowances))) : DEFAULTS.extraAllowances,
      ssoRule: parsed.ssoRule === 'standard15000' ? 'standard15000' : 'proposed17500'
    };
  } catch {
    return { ...DEFAULTS };
  }
}

function saveState(next) {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(next));
  } catch {}
}

let state = loadState();
let undoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  const canUndo = typeof options.onUndo === 'function';
  undoBtn.hidden = !canUndo;
  toast.classList.toggle('has-action', canUndo);
  undoBtn.onclick = canUndo ? () => {
    options.onUndo();
    hideToast();
  } : null;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, options.durationMs || (canUndo ? 4200 : 1800));
}

function hideToast() {
  clearTimeout(toastTimer);
  if (!toast) return;
  toast.classList.remove('show', 'has-action');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtBaht(n, decimals = 0) {
  return '฿' + Number(n || 0).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function fmtCompactBaht(n) {
  if (n >= 1000000) return '฿' + (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1000) return '฿' + Math.round(n / 1000) + 'k';
  return '฿' + Math.round(n);
}

function updateLawNotice() {
  const banner = el('lawWarning');
  banner.hidden = !needsLawReview();
  banner.textContent = currentLang() === 'en'
    ? 'Review due. Check the latest official guidance before using these estimates.'
    : 'ถึงเวลาทบทวนข้อมูล โปรดตรวจสอบประกาศล่าสุดของทางการก่อนใช้ผลคำนวณ';
  for (const node of document.querySelectorAll('.law-source')) {
    node.textContent = LAW_META.taxYear + ' · ' + LAW_META.authority;
    node.title = LAW_META.officialUrl;
  }
}
document.addEventListener('visibilitychange', updateLawNotice);
window.addEventListener('pageshow', updateLawNotice);

function translate() {
  updateLawNotice();
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    if (Object.hasOwn(t, node.dataset.text)) node.textContent = t[node.dataset.text];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'th-sso-salary', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function renderBracketChart(res, t) {
  const svg = el('taxSvg');
  if (!svg) return;
  svg.replaceChildren();

  const W = 640, H = 184;
  const padL = 16, padR = 16, padT = 22, padB = 34;
  const chartW = W - padL - padR;
  const chartH = H - padT - padB;
  const brackets = res.bracketDetails;
  const colW = chartW / brackets.length;
  const gap = 6;
  const barW = colW - gap;
  const maxRate = 0.35;

  brackets.forEach((b, idx) => {
    const x = padL + idx * colW + gap / 2;
    const h = Math.max(8, (b.rate / maxRate) * (chartH - 18) + (b.rate === 0 ? 10 : 0));
    const y = padT + chartH - h;
    const isActive = idx === res.bracketIndex && res.annualGross > 0;
    const isPassed = idx < res.bracketIndex && res.annualGross > 0;

    let fill = '#e2e0d5';
    let stroke = '#c9c5b4';
    if (isActive) {
      fill = b.rate === 0 ? '#2f5746' : '#a64438';
      stroke = fill;
    } else if (isPassed) {
      fill = '#d9b5ae';
      stroke = '#c48f87';
    }

    svg.append(svgEl('rect', {
      x: x.toFixed(1),
      y: y.toFixed(1),
      width: barW.toFixed(1),
      height: h.toFixed(1),
      rx: 6,
      fill,
      stroke,
      'stroke-width': isActive ? 2 : 1
    }));

    const rateLabel = svgEl('text', {
      x: (x + barW / 2).toFixed(1),
      y: (y - 6).toFixed(1),
      'text-anchor': 'middle',
      fill: isActive ? '#252f28' : '#5b665e',
      'font-size': 12,
      'font-weight': isActive ? 700 : 600
    });
    rateLabel.textContent = Math.round(b.rate * 100) + '%';
    svg.append(rateLabel);

    const capLabel = svgEl('text', {
      x: (x + barW / 2).toFixed(1),
      y: (H - 12).toFixed(1),
      'text-anchor': 'middle',
      fill: isActive ? '#252f28' : '#5b665e',
      'font-size': 10.5,
      'font-weight': isActive ? 700 : 400
    });
    capLabel.textContent = b.max === Infinity ? '>5M' : fmtCompactBaht(b.max).replace('฿', '');
    svg.append(capLabel);
  });

  if (el('chartSub')) {
    const headroomStr = res.headroomToNextBracket === Infinity
      ? t.chartTopTier
      : fmtBaht(Math.round(res.headroomToNextBracket));
    el('chartSub').textContent = t.chartSub
      .replace('{taxable}', fmtBaht(Math.round(res.netTaxable)))
      .replace('{headroom}', headroomStr);
  }
}

function render() {
  const t = messages[currentLang()];
  const res = calculatePayroll(state);

  el('netPayValue').textContent = fmtBaht(Math.round(res.netMonthly));
  el('netRatioPill').textContent = t.netRatioLabel.replace('{pct}', (res.netRatio * 100).toFixed(1));
  el('annualNetSub').textContent = t.annualNetSub
    .replace('{amt}', fmtBaht(Math.round(res.annualNet)))
    .replace('{taxPct}', (res.effectiveTaxRate * 100).toFixed(1));

  el('ssoValue').textContent = fmtBaht(Math.round(res.ssoMonthly)) + (state.ssoRule === 'standard15000' ? ' · 2025' : ' · 2026');
  el('pvdValue').textContent = fmtBaht(Math.round(res.pvdMonthly));
  el('taxValue').textContent = fmtBaht(Math.round(res.pnd1Monthly));

  el('segNet').style.width = (res.netRatio * 100).toFixed(2) + '%';
  el('segSso').style.width = (res.ssoRatio * 100).toFixed(2) + '%';
  el('segPvd').style.width = (res.pvdRatio * 100).toFixed(2) + '%';
  el('segTax').style.width = (res.taxRatio * 100).toFixed(2) + '%';

  el('bdAnnualGross').textContent = fmtBaht(Math.round(res.annualGross));
  el('bdTaxable').textContent = fmtBaht(Math.round(res.netTaxable));
  el('bdMarginal').textContent = Math.round(res.marginalRate * 100) + '%';
  el('bdEmployerSso').textContent = fmtBaht(Math.round(res.employerSsoMonthly));

  if (document.activeElement !== el('gross')) el('gross').value = String(state.grossMonthly);
  const slider = el('grossRange');
  const bounds = sliderBounds(state.grossMonthly);
  slider.min = String(bounds.min);
  slider.max = String(Math.max(Number(slider.max), bounds.max));
  slider.value = String(state.grossMonthly);
  if (document.activeElement !== el('allowances')) el('allowances').value = String(state.extraAllowances);

  for (const btn of document.querySelectorAll('[data-gross]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.gross) === state.grossMonthly));
  }
  for (const btn of document.querySelectorAll('[data-pvd]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.pvd) === state.pvdRate));
  }
  for (const btn of document.querySelectorAll('[data-sso-rule]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.ssoRule === state.ssoRule));
  }

  renderBracketChart(res, t);
}

function updateState(patch) {
  state = { ...state, ...patch };
  saveState(state);
  render();
}

for (const btn of document.querySelectorAll('[data-gross]')) {
  btn.onclick = () => updateState({ grossMonthly: Number(btn.dataset.gross) });
}
for (const btn of document.querySelectorAll('[data-pvd]')) {
  btn.onclick = () => updateState({ pvdRate: Number(btn.dataset.pvd) });
}
for (const btn of document.querySelectorAll('[data-sso-rule]')) {
  btn.onclick = () => updateState({ ssoRule: btn.dataset.ssoRule });
}

el('grossDown').onclick = () => updateState({ grossMonthly: Math.max(0, state.grossMonthly - 1000) });
el('grossUp').onclick = () => updateState({ grossMonthly: Math.min(2000000, state.grossMonthly + 1000) });
el('gross').onblur = () => { el('gross').value = String(state.grossMonthly); };
el('gross').oninput = () => {
  const v = Number(el('gross').value);
  if (Number.isFinite(v) && v >= 0) updateState({ grossMonthly: Math.min(2000000, Math.round(v)) });
};
el('grossRange').oninput = () => updateState({ grossMonthly: Number(el('grossRange').value) });

el('allowDown').onclick = () => updateState({ extraAllowances: Math.max(0, state.extraAllowances - 10000) });
el('allowUp').onclick = () => updateState({ extraAllowances: Math.min(2000000, state.extraAllowances + 10000) });
el('allowances').onblur = () => { el('allowances').value = String(state.extraAllowances); };
el('allowances').oninput = () => {
  const v = Number(el('allowances').value);
  if (Number.isFinite(v) && v >= 0) updateState({ extraAllowances: Math.min(2000000, Math.round(v)) });
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculatePayroll(state);
  const ssoLabel = state.ssoRule === 'proposed17500' ? 'SSO ฿17.5k cap' : 'SSO ฿15k cap';
  const text = t.summaryTemplate
    .replace('{ssoLabel}', ssoLabel)
    .replace('{gross}', Math.round(res.grossMonthly).toLocaleString('en-US'))
    .replace('{pvdRate}', String(res.pvdRate))
    .replace('{pvd}', Math.round(res.pvdMonthly).toLocaleString('en-US'))
    .replace('{sso}', Math.round(res.ssoMonthly).toLocaleString('en-US'))
    .replace('{tax}', Math.round(res.pnd1Monthly).toLocaleString('en-US'))
    .replace('{net}', Math.round(res.netMonthly).toLocaleString('en-US'))
    .replace('{netPct}', (res.netRatio * 100).toFixed(1))
    .replace('{annualNet}', Math.round(res.annualNet).toLocaleString('en-US'))
    .replace('{marginal}', String(Math.round(res.marginalRate * 100)));

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  state = { ...DEFAULTS };
  saveState(state);
  render();
  showToast(t.resetDone, {
    onUndo: () => {
      if (!undoSnapshot) return;
      state = { ...undoSnapshot };
      undoSnapshot = null;
      saveState(state);
      render();
    }
  });
};

translate();
