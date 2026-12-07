const sessionPrefs = read('albion-refining-session');
function boundedSessionValue(value, fallback, min, max) {
    if (value === '' || value == null || !Number.isFinite(Number(value))) return fallback;
    return Math.max(min, Math.min(max, Math.floor(Number(value))));
}
function sessionSettings() {
    return { focus: boundedSessionValue($('sessionFocus').value, 30000, 0, 30000), quantity: boundedSessionValue($('noFocusQuantity').value, 100, 1, 1000000) };
}
function syncSession() {
    const session = sessionSettings();
    $('sessionFocusSlider').value = session.focus;
    $('noFocusQuantityWrap').hidden = session.focus !== 0;
    save('albion-refining-session', session);
}
$('sessionFocus').value = boundedSessionValue(sessionPrefs.focus, 30000, 0, 30000);
$('noFocusQuantity').value = boundedSessionValue(sessionPrefs.quantity, 100, 1, 1000000);
$('sessionFocusSlider').addEventListener('input', () => { $('sessionFocus').value = $('sessionFocusSlider').value; syncSession(); });
for (const id of ['sessionFocus', 'noFocusQuantity']) {
    $(id).addEventListener('input', syncSession);
    $(id).addEventListener('change', () => { const session = sessionSettings(); $(id).value = id === 'sessionFocus' ? session.focus : session.quantity; syncSession(); });
}
for (const button of document.querySelectorAll('[data-session-focus]')) button.addEventListener('click', () => { $('sessionFocus').value = button.dataset.sessionFocus; syncSession(); calc(); });
syncSession();
const trade = read('albion-trade-preferences');
$('allowInstant').checked = trade.instant === true;
$('sellMode').value = trade.mode === 'market' ? 'market' : 'direct';
$('discount').value = trade.discount ?? 5;
$('premiumStatus').value = trade.premium === false ? 'standard' : 'premium';
function saveTrade() { save('albion-trade-preferences', { instant: $('allowInstant').checked, mode: $('sellMode').value, premium: $('premiumStatus').value === 'premium', discount: Math.max(0, Math.min(100, Number($('discount').value) || 0)) }); }
$('allowInstant').addEventListener('change', () => { saveTrade(); setup(); $('refresh').click(); });
for (const id of ['sellMode', 'discount', 'premiumStatus'])
    $(id).addEventListener('input', () => { saveTrade(); calc(); });
$('enableTrans').checked = read('albion-trans-toggle').enabled !== false;
$('enableTrans').addEventListener('change', () => { save('albion-trans-toggle', { enabled: $('enableTrans').checked }); setup(); $('refresh').click(); });
let selection = read('albion-universal-selection');
if (!Array.isArray(selection))
    selection = ['wood', 8, 3];
selectors.forEach((x, i) => { x.value = selection[i]; x.addEventListener('change', () => { setup(); $('refresh').click(); }); });
document.addEventListener('input', ev => { if (!selectors.includes(ev.target) && !['enableTrans', 'buyCity', 'lowerCity', 'sellCity'].includes(ev.target.id))
    calc(); });
document.addEventListener('change', ev => { if (!selectors.includes(ev.target) && !['enableTrans', 'buyCity', 'lowerCity', 'sellCity'].includes(ev.target.id))
    calc(); });
$('reset').onclick = () => { fields.forEach(([k, l, v]) => $(k).value = v ?? ''); $('stationRate').dispatchEvent(new Event('input')); meta = {}; saveMeta(); renderAges(); calc(); };
function openResultSection(id) { const panel = $(id); panel.open = true; requestAnimationFrame(() => panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })); }
$('seeRefiningOutput').addEventListener('click', () => openResultSection('refiningOutput'));
$('seeMarketDemand').addEventListener('click', () => openResultSection('marketDemand'));
$('seeShoppingList').addEventListener('click', () => openResultSection('materials'));
$('viewMarketPrices').addEventListener('click', () => openResultSection('prices'));
$('takeDeeperDive').addEventListener('click', () => openResultSection('deeperDive'));
$('aboutApp').addEventListener('click', () => $('appFooter').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
function backToMaterialSelection() { const top = $('materialSelection'); for (const section of document.querySelectorAll('details')) {
    section.open = section === top;
    try {
        if (section.id)
            localStorage.setItem('albion-section-' + section.id, String(section.open));
    }
    catch (e) { }
} top.querySelector('summary').focus({ preventScroll: true }); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })); }
for (const panel of document.querySelectorAll('details.panel:not(#materialSelection)')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'back-top';
    btn.textContent = '↑ Back to top';
    btn.addEventListener('click', backToMaterialSelection);
    panel.append(btn);
}
$('footerBackTop').addEventListener('click', backToMaterialSelection);
setup();
setInterval(() => { renderAges(); renderUsedPrices(); }, 15000);
