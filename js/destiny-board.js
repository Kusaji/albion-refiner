function buildSpecs(family) { const host = $('specs'); host.replaceChildren(); const table = document.createElement('table'); table.className = 'spec-table'; table.innerHTML = '<thead><tr><th>Refining</th>' + [4, 5, 6, 7, 8].map(t => '<th>T' + t + '</th>').join('') + '</tr></thead>'; const body = document.createElement('tbody'); for (const [key, name] of Object.entries({ wood: 'Planks', ore: 'Metal bars', hide: 'Leather', fiber: 'Cloth', rock: 'Stone blocks' })) {
    const profile = read('albion-spec-' + key), row = document.createElement('tr');
    row.className = key === family ? 'active-spec' : '';
    const title = document.createElement('td');
    title.textContent = name;
    row.append(title);
    for (let tier = 4; tier <= 8; tier++) {
        const cell = document.createElement('td'), input = document.createElement('input');
        input.type = 'number';
        input.min = 0;
        input.max = 100;
        input.step = 1;
        input.value = profile[tier] ?? 100;
        input.id = 'spec-' + key + '-' + tier;
        input.setAttribute('aria-label', name + ' tier ' + tier + ' specialization');
        cell.append(input);
        row.append(cell);
        input.addEventListener('change', () => { input.value = Math.max(0, Math.min(100, Math.round(Number(input.value) || 0))); profile[tier] = Number(input.value); save('albion-spec-' + key, profile); confirmSpecs(); calc(); });
    }
    body.append(row);
} table.append(body); host.append(table); updateSpecSaved(); }
$('editActiveSpec').onclick = () => { const p = $('profile'); p.open = true; p.scrollIntoView({ behavior: 'smooth', block: 'start' }); $('spec-' + $('family').value + '-' + t)?.focus({ preventScroll: true }); };
function updateSpecSaved() { let saved = false; try {
    const reviewed = JSON.parse(localStorage.getItem('albion-spec-warning') || '{}').reviewed;
    const keys = ['wood', 'ore', 'hide', 'fiber', 'rock'];
    saved = !!reviewed && keys.some(k => Object.keys(JSON.parse(localStorage.getItem('albion-spec-' + k) || '{}')).length > 0) && keys.every(k => { const profile = JSON.parse(localStorage.getItem('albion-spec-' + k) || '{}'); return [4, 5, 6, 7, 8].every(t => { const input = $('spec-' + k + '-' + t); return !input || Number(input.value) === (profile[t] ?? 100); }); });
}
catch (e) { } $('profile').dataset.saved = String(saved); $('specSavedBadge').hidden = !saved; $('profileStatus').textContent = saved ? 'Destiny Board saved locally. Changes save automatically.' : 'Changes save automatically when browser storage is available.'; }
function confirmSpecs() { save('albion-spec-warning', { dismissed: true, reviewed: true }); $('specWarning').hidden = true; updateSpecSaved(); }
$('saveSpec').onclick = () => { for (const key of ['wood', 'ore', 'hide', 'fiber', 'rock']) {
    const profile = {};
    for (let tier = 4; tier <= 8; tier++) {
        const input = $('spec-' + key + '-' + tier);
        input.value = Math.max(0, Math.min(100, Math.round(Number(input.value) || 0)));
        profile[tier] = Number(input.value);
    }
    save('albion-spec-' + key, profile);
} confirmSpecs(); calc(); $('profile').open = false; };
$('specWarning').hidden = !!read('albion-spec-warning').dismissed;
$('okSpec').onclick = () => { $('specWarning').hidden = true; };
$('goSpec').onclick = () => { const p = $('profile'); p.open = true; p.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
$('dismissSpec').onclick = () => { save('albion-spec-warning', { dismissed: true, reviewed: !!read('albion-spec-warning').reviewed }); $('specWarning').hidden = true; updateSpecSaved(); };
function estimatedFocus() { const levels = [4, 5, 6, 7, 8].map(i => Math.max(0, Math.min(100, Number($('spec-' + $('family').value + '-' + i)?.value) || 0))); const efficiency = 30 * levels.reduce((a, b) => a + b, 0) + 250 * levels[t - 4]; return Math.max(1, Math.round([54, 94, 164, 287, 503, 880, 1539, 2694, 4714][t + e - 4] / 2 ** (efficiency / 10000))); }
