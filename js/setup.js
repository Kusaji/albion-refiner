function pathCost(a, b, m, extra) { let dp = {}, routes = {}; for (let i = a; i <= t; i++)
    for (let j = b; j <= e; j++) {
        let k = i + '.' + j;
        if (i === a && j === b) {
            dp[k] = 0;
            routes[k] = [k];
            continue;
        }
        let opts = [];
        if (i > a)
            opts.push([i - 1 + '.' + j, (f[0] === 'ROCK' ? stoneTierFees[i] : tierFees[i][j])]);
        if (j > b)
            opts.push([i + '.' + (j - 1), enchantFees[i][j]]);
        let best = opts.map(([prev, fee]) => [dp[prev] + Math.round(fee * m + extra), prev]).sort((x, y) => x[0] - y[0])[0];
        dp[k] = best[0];
        routes[k] = [...routes[best[1]], k];
    } return [dp[t + '.' + e], routes[t + '.' + e].join(' → ')]; }
function setup() {
    $('enableTrans').disabled = false;
    lastMissing = new Set();
    let [family, ts, es] = selectors.map(x => x.value);
    f = families[family];
    const prefs = read('albion-city-selection-' + family);
    cityControls.forEach((el, i) => { el.replaceChildren(new Option(i === 1 ? 'Refining city — ' + f[5] : 'Auto — best price', i === 1 ? 'refining' : 'auto'), ...cities.map(c => new Option(c, c))); el.value = i === 1 ? (cities.includes(prefs[el.id]) && prefs[el.id] !== f[5] ? prefs[el.id] : 'refining') : (prefs[el.id] ?? 'auto'); if (!el.value)
        el.value = i === 1 ? 'refining' : 'auto'; });
    t = +ts;
    e = +es;
    if (family === 'rock') {
        e = 0;
        $('enchant').value = '0';
        $('enchant').disabled = true;
    }
    else
        $('enchant').disabled = false;
    key = `albion-universal-${family}-${t}-${e}`;
    ageKey = key + '-meta';
    let legacy = family === 'wood' && t === 8 && e === 3;
    let saved = read(key);
    if (legacy && !Object.keys(saved).length)
        saved = read('albion-refine-v1');
    meta = read(ageKey);
    if (legacy && !Object.keys(meta).length)
        meta = read('albion-refine-price-meta-v1');
    if (legacy) {
        // Remove old example prices saved before a market quote or manual entry.
        const examples = { log: 235033, instant: 274948, lower: 274486, heart: 31980, sale: 714997, raw7: 73195, raw8: 62014 };
        for (const [field, value] of Object.entries(examples)) {
            const price = meta[field];
            if (Number(saved[field]) === value && !price?.stamp && !price?.manual && !price?.locked)
                delete saved[field];
        }
    }
    for (const m of Object.values(meta)) {
        if (m && typeof m.source === 'string')
            m.source = m.source.replace('A' + 'ODP', 'Albion Online Data Project');
    }
    save('albion-universal-selection', [family, t, e]);
    raw = item(t, f[0], e);
    out = item(t, f[1], e);
    lowerTier = t - 1;
    lowerEnchant = t === 4 ? 0 : e;
    let lower = item(lowerTier, f[1], lowerEnchant), heart = 'T1_FACTION_' + f[7] + '_TOKEN_1';
    let name = `${t}.${e} ${f[3]}`, prev = `${lowerTier}.${lowerEnchant} ${f[3]}`;
    document.querySelector('.hero p').textContent = `${$('buyCity').value === 'auto' ? 'All royal cities' : $('buyCity').value} sourcing · ${f[5]} refining`;
    let badge = document.querySelector('.tier');
    badge.textContent = name.toUpperCase();
    badge.className = 'tier e' + e;
    let img = document.querySelector('.hero-item');
    img.src = 'https://render.albiononline.com/v1/item/' + out + '.png';
    img.alt = name;
    window.updateMaterialFavicon([family, t, e]);
    fields = [];
    marketMap = [];
    for (let id of ['market', 'requiredMarket', 'finishedMarket', 'source', 'settings', 'freshness'])
        $(id).replaceChildren();
    function add(k, label, def, section, icon, ench) { fields.push([k, label, def]); let row = document.createElement('div'), l = document.createElement('label'); l.htmlFor = k; l.textContent = label; if (icon) {
        l.className = 'e' + ench;
        let im = document.createElement('img');
        im.className = 'item-icon';
        im.src = 'https://render.albiononline.com/v1/item/' + icon + '.png';
        im.alt = '';
        im.onerror = () => im.hidden = true;
        l.prepend(im);
    } let input = document.createElement('input'); input.id = k; input.type = 'number'; input.min = 0; input.step = 'any'; input.placeholder = 'Enter value'; input.value = (saved[k] === '' ? null : saved[k]) ?? def ?? ''; if (k === 'dailyBonus') {
        const sel = document.createElement('select');
        sel.id = k;
        for (const n of [0, 10, 20])
            sel.add(new Option(n === 0 ? 'None' : n + '% production bonus', String(n)));
        sel.value = ['0', '10', '20'].includes(input.value) ? input.value : '0';
        row.append(l, sel);
    }
    else
        row.append(l, input); $(section).append(row); }
    function market(k, label, section, id, city, side, offset, ench) { add(k, label, null, section, id, ench); marketMap.push([k, id, city, side, offset]); }
    market('log', `${t}.${e} ${f[2]} buy order`, 'market', raw, f[4], 'buy', 1, e);
    if ($('allowInstant').checked)
        market('instant', `${t}.${e} ${f[2]} instant purchase`, 'market', raw, f[4], 'sell', 0, e);
    market('lower', `${prev} instant purchase`, 'market', lower, f[5], 'sell', 0, lowerEnchant);
    if (heartEligible())
        market('heart', `${f[6]} instant purchase (${f[4]})`, 'market', heart, f[4], 'sell', 0, 0);
    market('sale', `${name} sell order`, 'market', out, f[5], 'sell', -1, e);
    let methods = [['auto', 'Automatically choose cheapest'], ['buy', 'Buy order'], ...($('allowInstant').checked ? [['instant', 'Instant purchase']] : [])];
    paths = {};
    if ($('enableTrans').checked) {
        add('multiplier', 'Effective transmutation multiplier (includes estimated station charges)', read('albion-trans-mult').value ?? 1.1574, 'source');
        add('extra', 'Additional station charge per transmutation (silver)', 0, 'source');
        for (let i = 4; i <= t; i++)
            for (let j = 0; j <= e; j++) {
                if (i === t && j === e)
                    continue;
                let k = i === t - 1 && j === e ? 'raw7' : i === t && j === e - 1 ? 'raw8' : `raw_${i}_${j}`, method = k === 'raw7' ? 'trans' : k === 'raw8' ? 'trans8' : k, override = method === 'trans' ? 'trans' : method === 'trans8' ? 'trans8' : 'fee_' + k;
                market(k, `${i}.${j} ${f[2]} buy order`, 'source', item(i, f[0], j), f[4], 'buy', 1, j);
                add(override, `${i}.${j} → ${t}.${e} total fee override (optional)`, null, 'source');
                paths[method] = { i, j, k, override };
                methods.push([method, `Transmute ${i}.${j}`]);
            }
    }
    function select(id, label, options, defaultValue) { let l = document.createElement('label'); l.htmlFor = id; l.textContent = label; let el = document.createElement('select'); el.id = id; for (let [v, n] of options)
        el.add(new Option(n, v)); el.value = saved[id] ?? defaultValue; if (!el.value)
        el.value = defaultValue; $('source').append(l, el); }
    select('method', 'Raw material acquisition', methods, 'auto');
    select('recipe', 'Recipe', [['standard', 'Standard recipe'], ...(heartEligible() ? [['heart', 'Faction heart recipe']] : []), ...(heartEligible() ? [['auto', 'Automatically choose cheapest recipe']] : [])], heartEligible() ? 'auto' : 'standard');
    if (!heartEligible())
        $('recipe').value = 'standard';
    for (let [k, l, d] of [['buyfee', 'Buy-order setup fee (%)', 2.5], ['sellfee', 'Total sell-order fees (%) — automatic from Premium status', 6.5], ['dailyBonus', 'Daily production bonus (0, 10 or 20%; reset after event)', 0], ['rr', 'Base resource return with focus (%)', 53.9], ['rr0', 'Resource return without focus (%)', 36.7], ['focus', 'Focus per output override (optional)', null], ['stationRate', 'Regular user fee per 100 nutrition (verify at station)', read('albion-city-fees')[f[5]] ?? 950], ['nutrition', 'Nutrition per output (formula estimate)', 2 ** (t + e) * .1125], ['rawQty', 'Standard raw quantity', [2, 3, 4, 5, 5][t - 4]], ['lowerQty', 'Lower-tier refined quantity', 1], ['heartReturns', 'Apply resource returns to faction hearts (1 = yes, 0 = no; verify in game)', 1], ['heartQty', 'Faction hearts per output', 1], ['heartRaw', 'Raw quantity with faction heart', [1, 2, 3, 4, 4][t - 4]]])
        if (heartEligible() || !['heartReturns', 'heartQty', 'heartRaw'].includes(k))
            add(k, l, d, 'settings');
    $('stationRate').value = read('albion-city-fees')[f[5]] ?? saved.stationRate ?? 950;
    $('stationRate').addEventListener('input', () => { if ($('stationRate').value !== '') {
        let fees = read('albion-city-fees');
        fees[f[5]] = Number($('stationRate').value);
        save('albion-city-fees', fees);
    } });
    buildSpecs(family);
    for (const [k] of marketMap) {
        let el = document.createElement('small');
        el.id = 'age-' + k;
        el.className = 'price-age';
        $(k).after(el);
        let w = document.createElement('small');
        w.id = 'warning-' + k;
        w.className = 'price-warning';
        w.hidden = true;
        el.after(w);
        const lock = document.createElement('button');
        lock.type = 'button';
        lock.id = 'lock-' + k;
        lock.className = 'price-lock';
        lock.onclick = () => { if (!Number($(k).value))
            return; meta[k] = { ...meta[k], locked: !meta[k]?.locked }; saveMeta(); renderAges(); };
        w.after(lock);
        $(k).addEventListener('input', () => { meta[k] = { manual: true, locked: Number($(k).value) > 0 }; saveMeta(); renderAges(); });
    }
    if (meta.lower?.city && !fieldCities('lower', f[5]).includes(meta.lower.city)) {
        $('lower').value = '';
        delete meta.lower;
        saveMeta();
    }
    renderAges();
    const stats = read(key + '-refresh');
    $('refreshCount').textContent = stats.count ?? '—';
    $('refreshTime').textContent = stats.at ? new Date(stats.at).toLocaleString() : '—';
    $('refreshTime').title = stats.at ? 'Last successful refresh for this material' : '';
    $('status').textContent = 'Refresh prices or enter values manually.';
    calc();
}
