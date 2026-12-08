function calc() {
    if (!fields.length)
        return;
    $('sellfee').value = $('premiumStatus').value === 'standard' ? 10.5 : 6.5;
    $('sellfee').readOnly = true;
    renderOutdated();
    let v = Object.fromEntries(fields.map(([k]) => [k, $(k).value === '' ? null : Number($(k).value)]));
    v.method = $('method').value;
    v.recipe = $('recipe').value;
    save(key, { ...read(key), ...v });
    const session = sessionSettings(), noFocus = session.focus === 0, returnKey = noFocus ? 'rr0' : 'rr', sessionLabel = noFocus ? 'No focus' : fmt(session.focus) + ' focus';
    const estimate = estimatedFocus();
    $('focus').placeholder = 'Estimated: ' + estimate + ' (optional)';
    $('focusEstimate').textContent = 'Estimated focus per unit: ' + estimate + ' (before manual override).';
    const focusOverridden = v.focus !== null;
    if (!focusOverridden)
        v.focus = estimate;
    $('focusSummary').textContent = noFocus ? 'No focus used — Destiny Board not applied' : 'Focus: ' + v.focus + ' / unit' + (focusOverridden ? ' (manual override — Destiny Board not applied)' : ' (estimated)');
    const activeLevel = $('spec-' + $('family').value + '-' + t).value;
    $('activeCraftName').textContent = t + '.' + e + ' ' + f[3].charAt(0).toUpperCase() + f[3].slice(1);
    const craftIcon = $('activeCraftIcon');
    const craftSrc = 'https://render.albiononline.com/v1/item/' + out + '.png';
    if (craftIcon.getAttribute('src') !== craftSrc) {
        craftIcon.hidden = false;
        craftIcon.src = craftSrc;
    }
    craftIcon.onerror = () => craftIcon.hidden = true;
    $('activeSpec').textContent = 'Specialization: T' + t + ' · ' + activeLevel + ' / 100';
    $('activeSpecFocus').textContent = noFocus ? 'No focus used — Destiny Board not applied' : 'Focus: ' + v.focus + ' / unit' + (focusOverridden ? ' (manual override — Destiny Board not applied)' : ' (estimated)');
    let has = (...ks) => ks.every(k => v[k] != null && Number.isFinite(v[k]) && v[k] >= 0);
    let rates = { buy: has('log', 'buyfee') && v.log > 0 ? v.log * (1 + v.buyfee / 100) : null, instant: $('allowInstant').checked && has('instant') && v.instant > 0 ? v.instant : null }, labels = { buy: ((meta.log?.source?.includes('historical') || meta.log?.source?.includes('opposite-order')) ? 'Estimated buy order' : 'Buy order') + ' (' + cityLabel('log') + ')', instant: (meta.instant?.source === 'Albion Online Data Project historical sales average' ? 'Historical acquisition estimate' : 'Instant purchase') + ' (' + cityLabel('instant') + ')' };
    if (has('multiplier'))
        save('albion-trans-mult', { value: v.multiplier });
    for (const [method, z] of Object.entries(paths)) {
        let [fee, route] = pathCost(z.i, z.j, v.multiplier ?? 1.1574, v.extra ?? 0);
        $(z.override).placeholder = 'Estimated: ' + fmt(fee) + ' (optional)';
        labels[method] = route + ((meta[z.k]?.source?.includes('historical') || meta[z.k]?.source?.includes('opposite-order')) ? ' · estimated buy price' : '') + ' (' + cityLabel(z.k) + ')';
        rates[method] = has(z.k, 'buyfee', 'multiplier', 'extra') && v[z.k] > 0 ? v[z.k] * (1 + v.buyfee / 100) + (v[z.override] ?? fee) : null;
    }
    if (!$('allowInstant').checked) {
        delete rates.instant;
        delete labels.instant;
    }
    const requested = v.method;
    let selected = (v.method === 'auto') ? Object.keys(rates).filter(k => rates[k] !== null).sort((a, b) => rates[a] - rates[b])[0] || 'buy' : v.method;
    v.method = selected;
    let baseReturn = Math.min(100, v[returnKey]) / 100, daily = [10, 20].includes(v.dailyBonus) ? v.dailyBonus : 0, r = daily === 0 ? baseReturn : baseReturn === 1 ? 1 : 1 - 1 / (1 / (1 - baseReturn) + daily / 100), station = v.stationRate * v.nutrition / 100, hr = v.heartReturns === 1 ? r : 0, heart = heartEligible() && (v.recipe === 'heart' || v.recipe === 'auto' && has('heart', 'heartQty', 'heartRaw', 'rawQty') && v.heart > 0 && v.heartQty > 0 && v.heartRaw > 0 && (v.rawQty - v.heartRaw) * (rates[selected] ?? 0) * (1 - r) > v.heart * v.heartQty * (1 - hr)), n = heart ? v.heartRaw : v.rawQty, h = heart ? v.heartQty : 0;
    let ready = has('lowerQty', returnKey, 'stationRate', 'nutrition', 'sale', 'sellfee', heart ? 'heartRaw' : 'rawQty') && v.sale > 0 && n > 0 && (v.lowerQty === 0 || has('lower') && v.lower > 0) && (!heart || has('heartQty', 'heart') && h > 0 && v.heart > 0);
    let required = ['sale', 'sellfee', returnKey, 'stationRate', 'nutrition', 'lowerQty', heart ? 'heartRaw' : 'rawQty'];
    if (v.lowerQty > 0)
        required.push('lower');
    if (heart)
        required.push('heartQty', 'heart');
    required.push(...({ buy: ['log', 'buyfee'], instant: ['instant'], trans: ['raw7', 'buyfee', 'multiplier', 'extra'], trans8: ['raw8', 'buyfee', 'multiplier', 'extra'] }[v.method] || (paths[v.method] ? [paths[v.method].k, 'buyfee', 'multiplier', 'extra'] : [])));
    const positive = new Set([...Object.values(paths).map(z => z.k), 'sale', 'log', 'instant', 'raw7', 'raw8', 'lower', 'heart', 'heartQty', 'rawQty', 'heartRaw', 'focus']);
    const invalid = k => !has(k) || (positive.has(k) && v[k] <= 0) || (['rr', 'rr0', 'sellfee'].includes(k) && v[k] > 100);
    let missing = [...new Set(required)].filter(invalid), focusMissing = !noFocus && invalid('focus');
    let allMissing = [...missing, ...(focusMissing ? ['focus'] : [])];
    ready = ready && !missing.some(k => !['log', 'instant', 'raw7', 'raw8', 'trans', 'trans8', 'buyfee', 'multiplier', 'extra', ...Object.values(paths).map(z => z.k)].includes(k));
    showMissing(allMissing, missing, focusMissing);
    let recipeFor = x => { if (!heartEligible())
        return false; if (v.recipe === 'heart')
        return true; if (v.recipe !== 'auto' || !has('heart', 'heartQty', 'heartRaw', 'rawQty') || v.heart <= 0 || v.heartQty <= 0 || v.heartRaw <= 0)
        return false; return (v.rawQty - v.heartRaw) * x * (1 - r) > v.heartQty * v.heart * (1 - hr); };
    let cost = x => { if (!ready || !Number.isFinite(x))
        return null; let use = recipeFor(x), raw = use ? v.heartRaw : v.rawQty, hearts = use ? v.heartQty : 0; if (!Number.isFinite(raw) || raw <= 0 || use && (!has('heart', 'heartQty') || v.heart <= 0 || hearts <= 0))
        return null; return refiningUnitCost(raw,x,v.lowerQty,v.lower||0,hearts,v.heart||0,r,hr,station); };
    const discount = Math.max(0, Math.min(100, Number($('discount').value) || 0)), directFactor = 1 - discount / 100, primaryDirect = $('sellMode').value === 'direct';
    let c = missing.length ? null : cost(rates[v.method]), rev = v.sale * (1 - Math.min(100, v.sellfee) / 100), p = c === null ? null : rev - c, d = c === null ? null : v.sale * directFactor - c, q = has('focus') && v.focus > 0 ? Math.floor(session.focus / v.focus) : null;
    if (noFocus) q = session.quantity;
    const benchmarkQ = has('focus') && v.focus > 0 ? Math.floor(30000 / v.focus) : null;
    const benchmarkReturn = v.rr == null || v.rr < 0 || v.rr > 100 ? null : (daily === 0 || v.rr === 100 ? v.rr / 100 : 1 - 1 / (1 / (1 - v.rr / 100) + daily / 100));
    const benchmarkCost = !noFocus ? c : c === null || benchmarkReturn === null ? null : (() => { const x = rates[selected], bh = heartEligible() && (v.recipe === 'heart' || v.recipe === 'auto' && has('heart', 'heartQty', 'heartRaw', 'rawQty') && v.heart > 0 && v.heartQty > 0 && v.heartRaw > 0 && (v.rawQty - v.heartRaw) * x * (1 - benchmarkReturn) > v.heart * v.heartQty * (1 - (v.heartReturns === 1 ? benchmarkReturn : 0))); return ((bh ? v.heartRaw : v.rawQty) * x + v.lowerQty * (v.lower || 0)) * (1 - benchmarkReturn) + (bh ? v.heartQty * v.heart * (1 - (v.heartReturns === 1 ? benchmarkReturn : 0)) : 0) + station; })();
    const consumed = q === null ? null : noFocus ? 0 : q * v.focus;
    renderDemand(q);
    let metrics = [['Market: profit per unit', p], ['Market: profit per 30,000 focus', benchmarkCost === null || benchmarkQ === null ? null : (rev - benchmarkCost) * benchmarkQ], ['Direct trade (-' + discount + '%): profit per unit', d], ['Direct trade (-' + discount + '%): profit per 30,000 focus', benchmarkCost === null || benchmarkQ === null ? null : (v.sale * directFactor - benchmarkCost) * benchmarkQ]];
    const renderMetrics = items => items.map(([l, x, badge]) => `<div class="metric"><small>${l}${badge ? ` <span class="selling-method-badge">${badge}</span>` : ''}</small><strong class="${x === null ? '' : x >= 0 ? 'pos' : 'neg'}">${x === null ? '—' : fmt(x)}</strong></div>`).join('');
    const primaryProfit = primaryDirect ? d : p, alternativeProfit = primaryDirect ? p : d, lossAlert = $('lossAlert');
    const resultState = !Number.isFinite(primaryProfit) || !Number.isFinite(c) || c <= 0 ? 'unknown' : primaryProfit < 0 ? 'loss' : primaryProfit / c <= 0.02 ? 'near' : 'profit';
    $('profitOverview').dataset.result = resultState;
    $('profitState').textContent = resultState === 'unknown' ? 'Awaiting valid prices' : `${resultState === 'loss' ? 'Net loss' : resultState === 'near' ? 'Near break-even' : 'Profitable'} · ${noFocus ? 'Non-focus refining · ' : ''}ROI ${(primaryProfit / c * 100).toFixed(2)}%`;
    $('profitOverview').dataset.profitable = String(Number.isFinite(primaryProfit) && primaryProfit > 0);
    lossAlert.hidden = !(Number.isFinite(primaryProfit) && primaryProfit < 0);
    $('lossAmount').textContent = lossAlert.hidden ? '' : `Selected ${heart ? f[6] : 'standard'} recipe · ${primaryDirect ? 'Direct trade' : 'Marketplace'}: estimated loss of ${fmt(-primaryProfit)} silver per unit${q !== null && q > 0 ? ' · ' + fmt(-primaryProfit * q) + ' silver this session' : ''}.`;
    $('lossAdvice').textContent = lossAlert.hidden ? '' : (Number.isFinite(alternativeProfit) && alternativeProfit >= 0 ? 'The alternative selling method is not projected to lose silver. Review it before buying materials. ' : '') + 'Verify market prices, recipe and fees before committing silver.';
    const dailyQuantity = q === null || noFocus ? q : Math.floor(Math.min(session.focus, 10000) / v.focus);
    updatePremiumPayback(primaryProfit === null || dailyQuantity === null ? null : primaryProfit * dailyQuantity);
    const sellingMethod = primaryDirect ? `Direct trade (-${discount}%)` : 'Marketplace';
    const actualMetrics = [['Expected session profit', primaryProfit === null || q === null ? null : primaryProfit * q, sellingMethod], ...(primaryDirect ? [metrics[2], metrics[0]] : [metrics[0], metrics[2]])];
    const projectionMetrics = primaryDirect ? [metrics[3], metrics[1]] : [metrics[1], metrics[3]];
    if (session.focus !== 30000) for (const metric of projectionMetrics) metric[0] = metric[0].replace('profit per 30,000 focus', 'projected profit with 30,000 focus');
    $('metrics').innerHTML = renderMetrics(noFocus ? actualMetrics : [...actualMetrics, ...projectionMetrics]);
    const focusComparison = $('focusComparison');
    if (!noFocus || focusComparison.hidden) focusComparison.open = false;
    focusComparison.hidden = !noFocus;
    $('focusComparisonMetrics').innerHTML = noFocus ? renderMetrics(projectionMetrics) : '';
    const comparison = $('heartOverview');
    $('recipeAlternatives').hidden = !heartEligible();
    comparison.innerHTML = '';
    const recipeIcons = useHeart => {
        const icons = document.createElement('span');
        icons.className = 'recipe-icons';
        const items = [[out, f[3]], ...(useHeart ? [['T1_FACTION_' + f[7] + '_TOKEN_1', f[6]]] : [])];
        for (const [id, label] of items) {
            const image = document.createElement('img');
            image.src = 'https://render.albiononline.com/v1/item/' + id + '.png';
            image.alt = label;
            image.onerror = () => image.hidden = true;
            icons.append(image);
        }
        return icons;
    };
    const recipeCopy = document.createElement('span');
    recipeCopy.className = 'recipe-copy';
    recipeCopy.textContent = (v.recipe === 'auto' ? 'Recommended recipe: ' : 'Selected recipe: ') + (heart ? f[6] + ' recipe' : 'Standard refining (without heart)') + ' · ' + (q === null ? '—' : fmt(q)) + ' ' + f[3] + ' · ' + (noFocus ? 0 : v.focus) + ' focus / unit';
    $('recommendedRecipe').replaceChildren(recipeIcons(heart), recipeCopy);
    if (heartEligible()) {
        const common = has('lowerQty', returnKey, 'stationRate', 'nutrition', 'sale', 'sellfee') && v.sale > 0 && v[returnKey] <= 100 && v.sellfee <= 100 && (v.lowerQty === 0 || has('lower') && v.lower > 0) && Number.isFinite(rates[selected]) && rates[selected] > 0;
        const recipeCost = use => { const raw = use ? v.heartRaw : v.rawQty; return common && Number.isFinite(raw) && raw > 0 && (!use || has('heart', 'heartQty') && v.heart > 0 && v.heartQty > 0) ? (raw * rates[selected] + v.lowerQty * (v.lower || 0)) * (1 - r) + station + (use ? v.heart * v.heartQty * (1 - hr) : 0) : null; };
        const standard = recipeCost(false), withHeart = recipeCost(true);
        const rows = [['Marketplace / unit', rev, 1], ['Marketplace / session', rev, q], ['Direct trade (-' + discount + '%) / unit', v.sale * directFactor, 1], ['Direct trade (-' + discount + '%) / session', v.sale * directFactor, q]];
        if (primaryDirect)
            rows.splice(0, 4, rows[2], rows[0], rows[3], rows[1]);
        else
            rows.splice(0, 4, rows[0], rows[2], rows[1], rows[3]);
        const cell = (cost, revenue, mult) => cost === null || mult === null ? '—' : colored((revenue - cost) * mult);
        const alternative = heart ? standard : withHeart;
        const heading = document.createElement('h3');
        heading.className = 'alternate-recipe-heading';
        const name = document.createElement('span');
        name.textContent = heart ? 'Standard recipe (without heart)' : f[6] + ' recipe';
        heading.append(recipeIcons(!heart), name);
        comparison.append(heading);
        comparison.insertAdjacentHTML('beforeend', '<div class="metrics">' + rows.map(([label, revenue, mult]) => `<div class="metric"><small>${label}</small><strong>${cell(alternative, revenue, mult)}</strong></div>`).join('') + '</div>');
    }
    const audit = $('audit');
    audit.replaceChildren();
    const money = x => Number.isFinite(x) ? fmt(x) + ' silver' : '—', pct = x => Number.isFinite(x) ? (x * 100).toFixed(1) + '%' : '—';
    function auditStep(title, rows) { const section = document.createElement('section'); section.className = 'audit-step'; const heading = document.createElement('h3'); heading.textContent = title; section.append(heading); const dl = document.createElement('dl'); for (const [label, value] of rows) {
        const row = document.createElement('div');
        row.className = 'audit-row';
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = value;
        row.append(dt, dd);
        dl.append(row);
    } section.append(dl); audit.append(section); }
    if (c === null) {
        audit.textContent = 'Calculation breakdown unavailable until required prices and settings are valid.';
    }
    else {
        const sourceKey = selected === 'buy' ? 'log' : selected === 'instant' ? 'instant' : paths[selected]?.k;
        const acquisition = [['Raw acquisition route', labels[selected]], ['Raw sourcing city', cityLabel(sourceKey)], ['Raw quoted price', money(v[sourceKey])]];
        if (paths[selected]) {
            const z = paths[selected];
            acquisition.push(['Transmutation fee per raw material', money(v[z.override] ?? pathCost(z.i, z.j, v.multiplier ?? 1.1574, v.extra ?? 0)[0])]);
        }
        if (selected !== 'instant')
            acquisition.push(['Buy order setup fee', pct(v.buyfee / 100)]);
        acquisition.push(['Effective raw cost per unit', money(rates[selected])]);
        if (v.lowerQty > 0)
            acquisition.push(['Lower-tier sourcing city', cityLabel('lower')], ['Lower-tier price per unit', money(v.lower)]);
        if (heart)
            acquisition.push([f[6] + ' sourcing city', cityLabel('heart')], [f[6] + ' price per unit', money(v.heart)]);
        auditStep('1. Material acquisition', acquisition);
        const recipe = [['Selected recipe', heart ? f[6] : 'Standard'], ['Raw materials per craft', n], ['Lower-tier materials per craft', v.lowerQty], ['Resource return rate', pct(r)]];
        if (daily)
            recipe.push(['Daily production bonus', '+' + daily + '%']);
        if (heart)
            recipe.push(['Faction hearts per craft', h], ['Assumed heart return rate', pct(hr)]);
        recipe.push(['Expected raw cost after returns', money(n * rates[selected] * (1 - r))], ['Expected lower-tier cost after returns', money(v.lowerQty * (v.lower || 0) * (1 - r))]);
        if (heart)
            recipe.push(['Expected heart cost after returns', money(h * v.heart * (1 - hr))]);
        recipe.push(['Station fee per unit', money(station)], ['Total expected cost per unit', money(c)]);
        auditStep('2. Refining recipe', recipe);
        const effectiveRevenue = primaryDirect ? v.sale * directFactor : rev;
        auditStep('3. Selling the refined material', [['Selling method', primaryDirect ? 'Direct player sale' : 'Marketplace'], ['Reference selling city', cityLabel('sale')], ['Reference sale price', money(v.sale)], [primaryDirect ? 'Direct trade discount' : 'Marketplace fees', pct(primaryDirect ? discount / 100 : Math.min(100, v.sellfee) / 100)], ['Effective revenue per unit', money(effectiveRevenue)], ['Profit per unit', money(primaryProfit)]]);
        auditStep('4. Focus consumption', [['Available focus', fmt(session.focus)], ['Focus per unit', noFocus ? '0 (no focus)' : v.focus > 0 ? fmt(v.focus) + (focusOverridden ? ' (manual override)' : ' (estimated)') : '—'], ['Focus consumed', q === null ? '—' : fmt(consumed)], ['Remaining focus', q === null ? '—' : fmt(session.focus - consumed)], ['Expected output', q === null ? '—' : fmt(q)], ['Expected session profit', q === null ? '—' : money(primaryProfit * q)]]);
    }
    const cheapest = Object.keys(rates).filter(k => Number.isFinite(rates[k])).sort((a, b) => rates[a] - rates[b])[0];
    $('compare').innerHTML = Object.entries(rates).map(([k, x]) => { let a = cost(x); return `<tr><td>${labels[k]}${k === cheapest ? ' · Lowest raw cost' : ''}${x !== null && heartEligible() ? ' · ' + (recipeFor(x) ? f[6] : 'Standard') : ''}</td><td>${x === null ? '—' : fmt(x)}</td><td>${a === null ? '—' : colored(rev - a)}</td><td>${a === null ? '—' : colored(v.sale * directFactor - a)}</td></tr>`; }).join('');
    if (c !== null && requested !== 'auto' && requested !== selected)
        audit.append(document.createTextNode('Requested acquisition unavailable; using ' + labels[selected] + '.'));
    $('metrics').title = 'Market estimates may include stale or manual prices. See price timestamps below.';
    const rawKey = selected === 'buy' ? 'log' : selected === 'instant' ? 'instant' : paths[selected]?.k;
    usedPrices = c === null ? [] : [{ k: rawKey, qty: n, role: paths[selected] ? 'Transmutation source' : 'Raw input' }, { k: 'lower', qty: v.lowerQty, role: 'Lower-tier input' }, { k: 'heart', qty: h, role: 'Faction heart' }, { k: 'sale', qty: 1, role: 'Finished output' }].filter(x => x.k && x.qty > 0);
    groupMarket(rawKey, heart);
    $('selectionSummary').textContent = t + '.' + e + ' ' + f[3] + ' · ' + f[5];
    $('materialsSummary').textContent = q === null ? sessionLabel + ' session' : fmt(q) + ' ' + f[3] + ' · ' + sessionLabel;
    renderShopping(c, q, n, h, v, r, selected, rawKey, station, rates);
    renderUsedPrices();
    $('recipecompare').textContent = ready ? ('Selected recipe: ' + (heart ? 'Faction heart' : 'Standard') + '. Selected acquisition: ' + labels[selected] + '. ' + ($('enableTrans').checked ? 'Transmutation fees are estimates unless overridden. ' : 'Transmutation disabled. ') + '' + (heartEligible() && v.heart > 0 && rates[v.method] != null ? 'Standard vs heart market profit: ' + fmt(rev - ((v.rawQty * rates[v.method] + v.lowerQty * v.lower) * (1 - r) + station)) + ' / ' + fmt(rev - ((v.heartRaw * rates[v.method] + v.lowerQty * v.lower) * (1 - r) + v.heartQty * v.heart * (1 - hr) + station)) + ' silver per unit.' : '')) : 'Enter missing prices, recipe quantities and station settings to calculate profit.';
    $('detail').replaceChildren();
    const detail = $('detail'), outputMetrics = $('outputMetrics');
    outputMetrics.replaceChildren();
    $('outputSummary').textContent = q === null ? sessionLabel + ' session' : fmt(q) + ' ' + f[3] + ' · ' + sessionLabel;
    if (c === null || q === null) {
        detail.textContent = 'Complete recipe, price and focus inputs to see material requirements.';
        outputMetrics.textContent = 'Complete recipe, price and focus inputs to see refining output.';
    }
    else {
        const outputHero = document.createElement('div');
        outputHero.className = 'output-hero';
        const outputIcon = document.createElement('img');
        outputIcon.src = craftSrc;
        outputIcon.alt = t + '.' + e + ' ' + f[3];
        outputIcon.onerror = () => outputIcon.hidden = true;
        const outputAmount = document.createElement('strong');
        outputAmount.textContent = fmt(q) + ' × ' + t + '.' + e + ' ' + f[3];
        const outputFocus = document.createElement('small');
        outputFocus.textContent = 'Expected output · ' + fmt(noFocus ? 0 : v.focus) + ' focus per unit · ' + fmt(consumed) + ' / ' + fmt(session.focus) + ' focus used' + (noFocus ? ' (no focus)' : focusOverridden ? ' (manual override)' : ' (estimated)');
        outputHero.append(outputIcon, outputAmount, outputFocus);
        outputMetrics.append(outputHero);
        const metrics = document.createElement('div');
        metrics.className = 'session-metrics';
        for (const [label, value] of [['Profit per crafted material', Number.isFinite(primaryProfit) ? fmt(primaryProfit) + ' silver' : '—'], ['Expected session profit', fmt(q * primaryProfit) + ' silver'], ['Remaining focus', fmt(session.focus - consumed)], ['Expected investment', fmt(q * c) + ' silver'], ['ROI', c ? (100 * (primaryDirect ? d : p) / c).toFixed(2) + '%' : '—'], ['Break-even sale price', (primaryDirect ? directFactor : 1 - v.sellfee / 100) > 0 ? fmt(c / (primaryDirect ? directFactor : 1 - v.sellfee / 100)) + ' silver' : '—'], ['Station fee per unit', fmt(station) + ' silver']]) {
            const tile = document.createElement('div'), caption = document.createElement('small'), amount = document.createElement('strong');
            caption.textContent = label;
            amount.textContent = value;
            if (label === 'Profit per crafted material' && Number.isFinite(primaryProfit)) {
                amount.style.color = primaryProfit < 0 ? '#ff9292' : '#7ed9a4';
                caption.textContent += ' (' + (primaryDirect ? 'Direct trade' : 'Marketplace') + ')';
            }
            tile.append(caption, amount);
            metrics.append(tile);
        }
        outputMetrics.append(metrics);
        const net = document.createElement('p');
        net.textContent = `Expected consumption after returns: ${fmt(q * n * (1 - r))} ${f[2]}, ${fmt(q * v.lowerQty * (1 - r))} lower-tier ${f[3]}${h ? ', ' + fmt(q * h * (1 - hr)) + ' faction hearts' : ''}.`;
        detail.append(net);
        const ref = document.createElement('div');
        ref.className = 'gross-reference';
        ref.textContent = `Reference only — without reusing returns: ${fmt(q * n)} ${f[2]}, ${fmt(q * v.lowerQty)} lower-tier ${f[3]}${h ? ', ' + fmt(q * h) + ' faction hearts' : ''}. Gross capital: ${fmt(q * (n * rates[selected] + v.lowerQty * (v.lower || 0) + h * (v.heart || 0) + station))} silver.`;
        detail.append(ref);
    }
}
function groupMarket(rawKey, heart) { for (const [k] of marketMap) {
    const el = $(k), row = el?.closest('.price-table > div');
    if (!row)
        continue;
    const dest = k === 'sale' ? 'finishedMarket' : k === 'lower' || k === rawKey || k === 'heart' && heart ? 'requiredMarket' : (['log', 'instant', 'heart'].includes(k) ? 'market' : 'source');
    if (row.parentElement.id !== dest)
        $(dest).append(row);
} }
function shoppingQty(gross, net, perCraft) { return refiningShoppingQty(gross,net,perCraft); }
function renderShopping(c, q, n, h, v, r, selected, rawKey, station, rates) {
    const host = $('shoppingRows');
    host.replaceChildren();
    if (c === null || q === null || !Number.isFinite(q) || q <= 0)
        return;
    const rows = [[rawKey, q * n, q * n * (1 - r), paths[selected] ? 'Raw source (transmute before refining)' : 'Raw input'], ['lower', q * v.lowerQty, q * v.lowerQty * (1 - r), 'Lower-tier input'], ['heart', q * h, q * h * (1 - (v.heartReturns === 1 ? r : 0)), 'Faction heart']].filter(x => x[1] > 0);
    const title = document.createElement('h3');
    title.textContent = 'What to buy';
    host.append(title);
    for (const [k, gross, net, role] of rows) {
        const entry = marketMap.find(x => x[0] === k);
        if (!entry)
            continue;
        const label = fields.find(x => x[0] === k)?.[1] || role;
        const city = meta[k]?.city || (fieldCities(k, entry[2]).length === 1 ? fieldCities(k, entry[2])[0] + ' (selected; unverified)' : 'City not verified');
        const row = document.createElement('div'), img = document.createElement('img'), body = document.createElement('div'), name = document.createElement('strong'), location = document.createElement('div'), note = document.createElement('small');
        row.className = 'purchase-row';
        img.className = 'item-icon';
        img.src = 'https://render.albiononline.com/v1/item/' + entry[1] + '.png';
        img.alt = '';
        img.onerror = () => img.hidden = true;
        name.textContent = shoppingQty(gross, net, gross / q).toLocaleString() + ' × ' + label;
        location.textContent = city;
        location.className = 'purchase-city';
        note.textContent = 'Expected net: ' + net.toFixed(2) + ' · Gross: ' + Math.ceil(gross) + (role.startsWith('Raw source') ? ' · Transmute before refining' : '');
        body.append(name, location, note);
        if (k === rawKey && paths[selected]) {
            const source = paths[selected], notice = document.createElement('div'), heading = document.createElement('strong'), detail = document.createElement('p');
            notice.className = 'transmute-shopping-notice';
            heading.textContent = 'Transmutation required: ' + source.i + '.' + source.j + ' → ' + t + '.' + e;
            detail.textContent = 'Buy the listed ' + source.i + '.' + source.j + ' ' + f[2] + ' instead of ' + t + '.' + e + ' ' + f[2] + '. Transmute them to ' + t + '.' + e + ' at the appropriate refining station before refining. ' + (Number.isFinite(rates.buy) && rates[selected] < rates.buy ? 'This route is estimated to cost ' + fmt(rates.buy - rates[selected]) + ' silver less per raw material than buying the target resource by buy order, including modeled transmutation fees.' : 'This is the selected acquisition route; it is not necessarily cheaper than buying the target resource directly.') + ' Verify actual transmutation fees and prices in-game before purchasing.';
            notice.append(heading, detail);
            body.append(notice);
        }
        row.append(img, body);
        host.append(row);
    }
    const capital = shoppingQty(q * n, q * n * (1 - r), n) * rates[selected] + shoppingQty(q * v.lowerQty, q * v.lowerQty * (1 - r), v.lowerQty) * (v.lower || 0) + shoppingQty(q * h, q * h * (1 - (v.heartReturns === 1 ? r : 0)), h) * (v.heart || 0) + q * station;
    const note = document.createElement('div'), amount = document.createElement('strong'), caption = document.createElement('small');
    note.className = 'purchase-capital';
    amount.textContent = fmt(capital) + ' silver';
    caption.textContent = 'Includes fees and a 5% material buffer. Reuse returns between batches; buffer is not guaranteed.';
    const heading = document.createElement('span');
    heading.className = 'capital-heading';
    heading.textContent = 'Recommended starting capital';
    note.append(heading, amount, caption);
    host.append(note);
}
