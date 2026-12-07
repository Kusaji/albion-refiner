const specFamilies = {wood:'Planks', ore:'Metal bars', hide:'Leather', fiber:'Cloth', rock:'Stone blocks'};
const specKey = 'albion-spec-profiles-v1';
const legacyWarning = read('albion-spec-warning');
const legacyLevels = Object.fromEntries(Object.keys(specFamilies).map(k => [k, read('albion-spec-' + k)]));
let specState = read(specKey);
if (!Array.isArray(specState.profiles) || !specState.profiles.length) {
    specState = {mode:'current', active:'default', profiles:[{id:'default', name:'My character', levels:legacyLevels, reviewed:!!legacyWarning.reviewed, dismissed:!!legacyWarning.dismissed}]};
}
if (!specState.profiles.some(p => p.id === specState.active)) specState.active = specState.profiles[0].id;
const activeProfile = () => specState.profiles.find(p => p.id === specState.active);
const maxSpec = () => specState.mode === 'max';
const clampSpec = v => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
function persistSpecs() {
    save(specKey, specState);
    updateSpecSaved();
}
function renderSpecControls() {
    $('specMode').value = maxSpec() ? 'max' : 'current';
    const picker = $('specCharacter');
    picker.replaceChildren();
    for (const profile of specState.profiles) {
        const option = document.createElement('option');
        option.value = profile.id;
        option.textContent = profile.name;
        picker.append(option);
    }
    picker.value = specState.active;
    for (const id of ['specCharacter','newCharacter','renameCharacter','deleteCharacter','saveSpec']) $(id).disabled = maxSpec();
    $('deleteCharacter').disabled ||= specState.profiles.length === 1;
    $('specWarning').hidden = maxSpec() || !!activeProfile().dismissed;
}
function buildSpecs(family) {
    renderSpecControls();
    const host = $('specs');
    host.replaceChildren();
    const table = document.createElement('table');
    table.className = 'spec-table';
    table.innerHTML = '<thead><tr><th>Refining</th>' + [4,5,6,7,8].map(t => '<th>T'+t+'</th>').join('') + '</tr></thead>';
    const body = document.createElement('tbody');
    for (const [key,name] of Object.entries(specFamilies)) {
        const row = document.createElement('tr');
        row.className = key === family ? 'active-spec' : '';
        const title = document.createElement('td');
        title.textContent = name;
        row.append(title);
        for (let tier=4; tier<=8; tier++) {
            const cell = document.createElement('td'), input = document.createElement('input');
            Object.assign(input,{type:'number',min:0,max:100,step:1,value:maxSpec()?100:(activeProfile().levels[key]?.[tier] ?? 100),id:'spec-'+key+'-'+tier,disabled:maxSpec()});
            input.setAttribute('aria-label',name+' tier '+tier+' specialization');
            input.addEventListener('change',()=>{
                if (maxSpec()) return;
                input.value = clampSpec(input.value);
                activeProfile().levels[key] ??= {};
                activeProfile().levels[key][tier] = Number(input.value);
                confirmSpecs(); calc();
            });
            cell.append(input); row.append(cell);
        }
        body.append(row);
    }
    table.append(body); host.append(table); updateSpecSaved();
}
function updateSpecSaved() {
    let saved = false;
    try { saved = !!activeProfile().reviewed && JSON.stringify(JSON.parse(localStorage.getItem(specKey))) === JSON.stringify(specState); } catch(e) {}
    $('profile').dataset.saved = String(saved && !maxSpec());
    $('specSavedBadge').hidden = !saved || maxSpec();
    $('profileStatus').textContent = maxSpec() ? 'Max spec simulation — character levels are unchanged.' : saved ? 'Character specialization saved locally. Changes save automatically.' : 'Changes save automatically when browser storage is available.';
}
function confirmSpecs() {
    activeProfile().reviewed = true;
    activeProfile().dismissed = true;
    $('specWarning').hidden = true;
    persistSpecs();
}
function switchSpecs() { persistSpecs(); buildSpecs($('family').value); calc(); }
$('specMode').onchange = () => { specState.mode = $('specMode').value; switchSpecs(); };
$('specCharacter').onchange = () => { specState.active = $('specCharacter').value; switchSpecs(); };
function characterName(initial='') {
    const name = window.prompt('Character name:',initial)?.trim();
    if (!name) return null;
    if (name.length > 60 || specState.profiles.some(p => p.id !== (initial ? specState.active : '') && p.name.toLowerCase() === name.toLowerCase())) { alert('Use a unique character name of up to 60 characters.'); return null; }
    return name;
}
$('newCharacter').onclick = () => {
    const name = characterName(); if (!name) return;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
    const levels = Object.fromEntries(Object.keys(specFamilies).map(k=>[k,Object.fromEntries([4,5,6,7,8].map(t=>[t,0]))]));
    specState.profiles.push({id,name,levels,reviewed:false,dismissed:false}); specState.active=id; switchSpecs();
};
$('renameCharacter').onclick = () => { const name=characterName(activeProfile().name); if(name){activeProfile().name=name;switchSpecs();} };
$('deleteCharacter').onclick = () => {
    if(specState.profiles.length<=1 || !confirm('Delete '+activeProfile().name+' and its saved specialization?')) return;
    specState.profiles=specState.profiles.filter(p=>p.id!==specState.active); specState.active=specState.profiles[0].id; switchSpecs();
};
$('editActiveSpec').onclick = () => { const p=$('profile'); p.open=true; p.scrollIntoView({behavior:'smooth',block:'start'}); (maxSpec()?$('specMode'):$('spec-'+$('family').value+'-'+t))?.focus({preventScroll:true}); };
$('saveSpec').onclick = () => {
    if(maxSpec()) return;
    for(const key of Object.keys(specFamilies)) {
        activeProfile().levels[key]={};
        for(let tier=4;tier<=8;tier++) { const input=$('spec-'+key+'-'+tier); input.value=clampSpec(input.value); activeProfile().levels[key][tier]=Number(input.value); }
    }
    confirmSpecs(); calc(); $('profile').open=false;
};
$('okSpec').onclick=()=>{$('specWarning').hidden=true;};
$('goSpec').onclick=()=>{const p=$('profile');p.open=true;p.scrollIntoView({behavior:'smooth',block:'start'});};
$('dismissSpec').onclick=()=>{activeProfile().dismissed=true;$('specWarning').hidden=true;persistSpecs();};
persistSpecs();
function estimatedFocus() { const levels = [4, 5, 6, 7, 8].map(i => Math.max(0, Math.min(100, Number($('spec-' + $('family').value + '-' + i)?.value) || 0))); const efficiency = 30 * levels.reduce((a, b) => a + b, 0) + 250 * levels[t - 4]; return Math.max(1, Math.round([54, 94, 164, 287, 503, 880, 1539, 2694, 4714][t + e - 4] / 2 ** (efficiency / 10000))); }
