let lastMissing = new Set(), missingCursor = null, outdatedCursor = null;
function showMissing(all, unit, focusMissing) { const next = new Set(all); for (const section of document.querySelectorAll('details'))
    section.classList.remove('needs-input'); for (const [k, label] of fields) {
    const el = $(k), bad = next.has(k);
    el.classList.toggle('missing-required', bad);
    el.setAttribute('aria-invalid', String(bad));
    let note = $('required-' + k);
    if (bad) {
        if (!note) {
            note = document.createElement('small');
            note.id = 'required-' + k;
            note.className = 'missing-note';
            note.textContent = 'Required: enter a valid value';
            el.after(note);
        }
        const section = el.closest('details');
        if (section) {
            section.classList.add('needs-input');
            if (!lastMissing.has(k) && !section.closest('#prices,#deeperDive'))
                section.open = true;
        }
    }
    else if (note)
        note.remove();
} lastMissing = next; const box = $('validation'); box.hidden = !all.length; box.replaceChildren(); if (!all.length)
    return; const title = document.createElement('strong'); title.textContent = unit.length ? 'Missing inputs for profit calculation' : 'Per-unit profit ready; focus cost needed for session totals'; box.append(title); const list = document.createElement('div'); list.textContent = all.map(k => fields.find(x => x[0] === k)?.[1] || k).join(' • '); box.append(list); const btn = document.createElement('button'); btn.textContent = 'Go to next missing input'; btn.onclick = () => { const index = all.indexOf(missingCursor); missingCursor = all[(index + 1) % all.length]; const el = $(missingCursor); for (let p = el.parentElement; p; p = p.parentElement)
    if (p.tagName === 'DETAILS')
        p.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); }; box.append(btn); }
let usedPrices = [];
function priceSeverity(hours) { return hours >= 24 ? 'critical' : hours >= 8 ? 'severe' : hours >= 4 ? 'stale' : 'fresh'; }
let severePriceResult = false;
const severePricePreference = 'albion-severe-price-popup-dismissed';
const severePricePopup = $('severePricePopup');
severePricePopup.checked = read(severePricePreference) !== true;
function saveSeverePricePreference() {
    save(severePricePreference, !severePricePopup.checked);
}
severePricePopup.addEventListener('change', saveSeverePricePreference);
function showSeverePriceWarning() {
    const dialog = $('severePriceDialog');
    if (severePriceResult && severePricePopup.checked && !dialog.open)
        dialog.showModal();
}
$('severePriceOK').onclick = () => $('severePriceDialog').close();
$('severePriceNever').onclick = () => {
    severePricePopup.checked = false;
    saveSeverePricePreference();
    $('severePriceDialog').close();
};
function renderUsedPrices() {
    renderOutdated();
    const host = $('usedItems'), alert = $('marketAlert');
    host.replaceChildren();
    let stale = [], unknown = [], historical = [];
    for (const x of usedPrices) {
        const entry = marketMap.find(y => y[0] === x.k);
        if (!entry)
            continue;
        const m = meta[x.k] || {}, value = Number($(x.k).value), valid = m.stamp && Number.isFinite(Date.parse(m.stamp)) && value === m.value, hours = valid ? Math.max(0, (Date.now() - Date.parse(m.stamp)) / 3600000) : null;
        const label = fields.find(y => y[0] === x.k)?.[1] || x.k;
        const state = hours === null ? 'unknown' : priceSeverity(hours);
        if (state === 'stale' || state === 'severe' || state === 'critical')
            stale.push({ label, hours, k: x.k });
        if (state === 'unknown')
            unknown.push({ label, k: x.k });
        if ((m.source?.includes('historical') || m.source?.includes('opposite-order')) && valid)
            historical.push({ label, k: x.k });
        const card = document.createElement('div');
        card.className = 'used-item ' + state;
        const img = document.createElement('img');
        img.src = 'https://render.albiononline.com/v1/item/' + entry[1] + '.png';
        img.alt = '';
        img.onerror = () => img.hidden = true;
        const body = document.createElement('div'), title = document.createElement('strong'), sub = document.createElement('small'), age = document.createElement('small');
        title.textContent = label;
        title.className = 'e' + (Number(entry[1].split('@')[1]) || 0);
        sub.textContent = x.role + ' · ' + x.qty + ' × · ' + fmt(value) + ' silver' + (m.city ? ' · ' + m.city : '');
        age.className = state;
        age.textContent = valid ? ageText(m.stamp) + (state === 'critical' ? ' · Critically outdated' : state === 'severe' ? ' · Severely outdated' : state === 'stale' ? ' · Stale' : '') + ((m.source?.includes('historical') || m.source?.includes('opposite-order')) ? ' · Historical estimate' : '') : 'Manual / unknown age';
        body.append(title, sub, age);
        card.append(img, body);
        host.append(card);
    }
    const oldest = stale.sort((a, b) => b.hours - a.hours)[0], bad = !!(oldest || unknown.length || historical.length), severe = !!(oldest && oldest.hours >= 8), targets = [...stale, ...historical, ...unknown];
    // Only actual acquisition inputs trigger the blocking modal; output prices retain inline warnings.
    severePriceResult = stale.some(({ k, hours }) => k !== 'sale' && hours >= 8);
    alert.hidden = !bad;
    alert.className = severe ? 'severe' : '';
    alert.replaceChildren();
    const freshness = $('freshnessState');
    freshness.textContent = bad ? ' · ' + (severe ? 'Severely outdated prices' : oldest ? 'Stale prices' : 'Unverified prices') : usedPrices.length ? ' · Recent reported prices' : '';
    freshness.className = bad ? (severe ? 'severe' : 'stale') : 'fresh';
    $('priceProjectHelp').hidden = !bad;
    $('metrics').dataset.unreliable = String(bad);
    document.querySelectorAll('#metrics .reliability-caption, #focusComparisonMetrics .reliability-caption').forEach(x => x.remove());
    document.querySelectorAll('.capital-reliability').forEach(x => x.remove());
    if (bad) {
        const title = document.createElement('strong'), detail = document.createElement('div'), action = document.createElement('strong'), button = document.createElement('button');
        title.textContent = severe ? '⚠ Unreliable market prices — severely outdated' : oldest ? '⚠ Stale market prices' : '⚠ Unverified market prices';
        detail.textContent = (oldest ? stale.length + ' used price(s) at least 4 hours old. Oldest: ' + oldest.label + ' (' + oldest.hours.toFixed(1) + 'h). ' : '') + (historical.length ? historical.length + ' estimated price(s), not live orders. ' : '') + (unknown.length ? unknown.length + ' price(s) with unknown age. ' : '');
        action.textContent = 'Verify market prices in-game before purchasing materials.';
        button.type = 'button';
        button.textContent = 'Review ' + (oldest ? 'outdated' : 'unverified') + ' market prices ↓';
        button.onclick = () => { const el = $(targets[0]?.k); $('prices').open = true; if (!el) {
            $('prices').scrollIntoView({ behavior: 'smooth' });
            return;
        } for (let p = el.parentElement; p; p = p.parentElement)
            if (p.tagName === 'DETAILS')
                p.open = true; setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('outdated-target'); setTimeout(() => el.classList.remove('outdated-target'), 1800); }, 260); };
        alert.append(title, detail, action, button);
        for (const card of document.querySelectorAll('#metrics > .metric, #focusComparisonMetrics > .metric')) {
            const caption = document.createElement('div');
            caption.className = 'reliability-caption';
            caption.textContent = 'Estimate based on ' + (oldest ? 'outdated' : 'unverified') + ' prices';
            card.append(caption);
        }
        const capital = document.querySelector('.purchase-capital');
        if (capital) {
            const warning = document.createElement('div');
            warning.className = 'capital-reliability';
            warning.textContent = '⚠ Verify prices before committing silver — this estimate uses ' + (oldest ? 'outdated' : 'unverified') + ' market data.';
            capital.before(warning);
        }
    }
}
function ageText(stamp) { const mins = Math.max(0, Math.floor((Date.now() - new Date(stamp).getTime()) / 60000)); if (!Number.isFinite(mins))
    return 'Unknown age'; return mins < 1 ? 'Just now' : mins < 60 ? mins + ' min ago' : mins < 1440 ? Math.floor(mins / 60) + 'h ' + mins % 60 + 'm ago' : Math.floor(mins / 1440) + 'd ' + Math.floor(mins % 1440 / 60) + 'h ago'; }
function outdatedFields() { return [...new Set(marketMap.map(([k]) => k))].map(k => { const el = $(k), m = meta[k] || {}, stamp = Date.parse(m.stamp); return { k, el, hours: el && Number(el.value) > 0 && Number(el.value) === m.value && Number.isFinite(stamp) ? (Date.now() - stamp) / 3600000 : -1 }; }).filter(x => x.hours >= 4).sort((a, b) => a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1); }
function renderOutdated() {
    const rows = outdatedFields(), severe = rows.filter(x => x.hours >= 8).length;
    const required = new Set(usedPrices.filter(x => x.k !== 'sale').map(x => x.k));
    const trans = new Set(Object.values(paths).map(x => x.k));
    const groups = [
        ['Required materials', rows.filter(x => required.has(x.k))],
        ['Finished product', rows.filter(x => x.k === 'sale')],
        ['Alternative transmutation', rows.filter(x => trans.has(x.k) && !required.has(x.k))],
        ['Other / not selected', rows.filter(x => !required.has(x.k) && x.k !== 'sale' && !trans.has(x.k))]
    ];
    $('outdatedCount').textContent = String(rows.length);
    $('outdatedCount').className = 'outdated-count ' + (severe ? 'severe' : rows.length ? 'stale' : '');
    $('outdatedSevere').textContent = severe ? severe + ' severely outdated (8+ hours)' : '';
    const host = $('outdatedBreakdown');
    host.replaceChildren();
    for (const [label, items] of groups) {
        if (!items.length) continue;
        const count = items.filter(x => x.hours >= 8).length;
        const line = document.createElement('small');
        line.className = 'outdated-count ' + (count ? 'severe' : 'stale');
        line.textContent = label + ': ' + items.length + (count ? ' (' + count + ' severe)' : '') + (label === 'Required materials' && items.some(x => trans.has(x.k)) ? ' · includes transmutation' : '');
        host.append(line);
    }
    $('jumpOutdated').disabled = !rows.length;
}
$('jumpOutdated').onclick = () => { const rows = outdatedFields(); if (!rows.length)
    return; const first = rows[(rows.findIndex(x => x.k === outdatedCursor) + 1) % rows.length]; outdatedCursor = first.k; const el = first.el; for (let parent = el.parentElement; parent; parent = parent.parentElement)
    if (parent.tagName === 'DETAILS')
        parent.open = true; setTimeout(() => { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.focus({ preventScroll: true }); el.classList.add('outdated-target'); setTimeout(() => el.classList.remove('outdated-target'), 1800); }, 260); };
function renderAges() { renderOutdated(); for (const [key] of marketMap) {
    const m = meta[key] || {}, el = $('age-' + key);
    const lock = $('lock-' + key);
    if (lock) {
        lock.textContent = m.locked ? '🔒' : '🔓';
        lock.title = m.locked ? 'Unlock price' : 'Lock price';
        lock.setAttribute('aria-label', lock.title);
        lock.disabled = !(Number($(key).value) > 0);
        lock.setAttribute('aria-pressed', String(!!m.locked));
    }
    const valid = m.stamp && Number.isFinite(new Date(m.stamp).getTime()) && Number($(key).value) === m.value;
    const stale = valid && Date.now() - new Date(m.stamp).getTime() >= 14400000;
    const severity = valid ? priceSeverity((Date.now() - Date.parse(m.stamp)) / 3600000) : 'unknown';
    el.className = 'price-age ' + severity;
    $(key).classList.remove('age-fresh', 'age-stale', 'age-severe', 'age-critical');
    if (valid)
        $(key).classList.add('age-' + severity);
    el.textContent = valid ? (m.source?.includes('historical') ? 'Historical estimate · ' : m.source?.includes('opposite-order') ? 'Opposite-order estimate · ' : '') + (m.city ? m.city + ' · ' : '') + ageText(m.stamp) + (severity === 'critical' ? ' · Critically outdated' : severity === 'severe' ? ' · Severely outdated' : stale ? ' · Stale' : '') : Number($(key).value) > 0 ? 'Manual / saved price · Market age unknown' : (key === 'log' && $('allowInstant').checked && Number($('instant')?.value) > 0 ? 'No buy order — alternative acquisition available' : 'No price available');
    el.title = valid ? new Date(m.stamp).toLocaleString() : '';
    const w = $('warning-' + key);
    w.hidden = Number($(key).value) > 0 || !m.rejected;
    w.textContent = m.rejected ? '⚠ Price not updated — ' + (m.rejected.reason || (m.rejected.stamp ? 'API data too old' : 'No valid API price')) + (m.rejected.stamp ? ' (' + ageText(m.rejected.stamp) + ')' : '') + (Number($(key).value) > 0 ? '. Previous price retained.' : '. No saved price available.') : '';
} }
