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
$('viewPremiumPayback').addEventListener('click', () => openResultSection('premiumPayback'));
$('takeDeeperDive').addEventListener('click', () => openResultSection('deeperDive'));
$('aboutApp').addEventListener('click', () => $('appFooter').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }));
function backToMaterialSelection() { window.animateScrollTop(() => { const top = $('materialSelection'); for (const section of document.querySelectorAll('details')) {
    section.open = section === top;
    try {
        if (section.id)
            localStorage.setItem('albion-section-' + section.id, String(section.open));
    }
    catch (e) { }
} top.querySelector('summary').focus({ preventScroll: true }); }); }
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
const handoff=read('albion-opportunity-handoff');
try { localStorage.removeItem('albion-opportunity-handoff'); } catch {}
if (JSON.stringify(handoff.selection)===JSON.stringify(selectors.map((el,i)=>i?Number(el.value):el.value))) {
    const applyQuote=(id,q,price=q?.price)=>{if(!$(id))return;$(id).value=q?price:'';delete meta[id];if(q)meta[id]={value:Number($(id).value),city:q.city,stamp:new Date(Date.parse(q.stamp?.replace(/(?<!Z)(?<![+-]\d\d:\d\d)$/,'Z'))).toISOString(),source:'Albion Online Data Project'};};
    for(const [id] of marketMap) { $(id).value='';delete meta[id]; }
    applyQuote(handoff.raw.method==='instant'?'instant':'log',handoff.raw,handoff.raw.method==='instant'?handoff.raw.price:handoff.raw.price/1.025);
    applyQuote('lower',handoff.lower);applyQuote('sale',handoff.sale);applyQuote('heart',handoff.heart);
    const settings={method:handoff.raw.method,recipe:handoff.h?'heart':'standard',buyfee:2.5,dailyBonus:0,rr:53.9,rr0:36.7,focus:handoff.focus,rawQty:handoff.rawN+Number(handoff.h),lowerQty:1,heartReturns:1,heartQty:1,heartRaw:handoff.rawN+Number(handoff.h)-1,nutrition:2**(Number(selectors[1].value)+Number(selectors[2].value))*.1125};
    for(const [id,value] of Object.entries(settings))if($(id))$(id).value=value;
    $('stationRate').value=handoff.station*100/Number($('nutrition').value);
    saveMeta();renderAges();calc();
    $('refreshCount').textContent='Finder snapshot';$('refreshTime').textContent=new Date(handoff.at).toLocaleString();
    $('status').textContent='Using Opportunity Finder price snapshot and baseline settings. Calculate to refresh market prices. Saved prices and settings for this material have been replaced.';
}
setInterval(() => { renderAges(); renderUsedPrices(); }, 15000);
