const demandCache = new Map();
let demandPending = new Set(), demandError = new Map();
function demandStats(rows, city, now = Date.now()) {
    const today = Math.floor(now / 86400000) * 86400000, days = new Map();
    for (const row of rows) {
        if (row.location !== city || Number(row.quality) !== 1)
            continue;
        for (const p of row.data || []) {
            const ts = Date.parse(p.timestamp && (/Z$|[+-]\d\d:\d\d$/.test(p.timestamp) ? p.timestamp : p.timestamp + 'Z'));
            const day = Math.floor(ts / 86400000) * 86400000;
            const n = p.item_count;
            if (!Number.isFinite(day) || n == null || !Number.isFinite(Number(n)) || Number(n) < 0 || day >= today || day < today - 30 * 86400000)
                continue;
            days.set(day, Math.max(days.get(day) ?? 0, Number(n)));
        }
    }
    const period = n => { const a = [...days].filter(([d]) => d >= today - n * 86400000); return { sum: a.reduce((s, [, v]) => s + v, 0), count: a.length }; };
    return { one: period(1), seven: period(7), month: period(30), days, today };
}
function renderDemand(q) {
    const host = $('demandBody');
    if (!host)
        return;
    host.replaceChildren();
    const cached = demandCache.get(out);
    const add = (tag, txt, parent = host) => { const el = document.createElement(tag); el.textContent = txt; parent.append(el); return el; };
    const failure = demandError.get(out);
    if (failure) {
        const warning = add('div', '');
        warning.className = 'demand-assessment moderate';
        warning.setAttribute('role', 'status');
        add('h3', failure.title, warning);
        add('p', failure.message, warning);
        add('p', cached ? 'Showing previously retrieved sales history. Demand estimates may be outdated.' : 'No historical sales data is available for this material. Demand cannot be assessed yet.', warning);
    }
    if (!cached) {
        if (!failure) add('p', demandPending.has(out) ? 'Fetching historical sales volume…' : 'Select Calculate to retrieve historical sales volume.');
        return;
    }
    const city = meta.sale?.city || ($('sellCity').value !== 'auto' ? $('sellCity').value : null);
    const refining = f[5];
    const stats = demandStats(cached.rows, refining);
    const all = cities.map(c => demandStats(cached.rows, c).seven);
    const reported = all.filter(x => x.count);
    const combined = reported.length ? reported.reduce((sum, x) => sum + x.sum / x.count, 0) : null;
    const coverage = all.reduce((sum, x) => sum + x.count, 0);
    add('h3', `${t}.${e} ${f[3]} · Market demand`);
    const assess = (label, avg, coverage, parent = host) => { const known = avg !== null && Number.isFinite(q) && q > 0; const share = known ? (avg > 0 ? q / avg * 100 : Infinity) : null; const state = !known ? 'unknown' : share <= 25 ? 'good' : share < 100 ? 'moderate' : 'poor'; const assessment = add('div', '', parent); assessment.className = 'demand-assessment ' + state; add('small', label, assessment); add('h3', ({ good: 'Good market demand', moderate: 'Moderate market demand', poor: 'Insufficient market demand', unknown: 'Unknown market demand' })[state], assessment); add('strong', !known ? 'Unavailable' : Number.isFinite(share) ? share.toFixed(1) + '%' : 'No reported sales', assessment).className = 'demand-share'; add('p', known ? `${fmt(q)} expected units · ${fmt(avg)} average reported units sold per day (7d).` : 'Not enough information to compare your output with reported sales.', assessment); add('p', ({ good: 'Your output is a relatively small share of reported daily sales.', moderate: 'Your output represents a substantial share of reported daily sales. Consider selling in smaller batches.', poor: 'Your output meets or exceeds a full reported average day of sales. Consider a smaller batch or another market. You may also find bulk buyers through Albion Online trading and marketplace Discord communities. Direct trades are not included in reported market demand.', unknown: 'Check market history in-game before purchasing.' })[state], assessment); if (coverage)
        add('p', coverage, assessment).className = 'demand-coverage'; };
    const average = x => x.seven.count ? x.seven.sum / x.seven.count : null;
    assess('Refining city · ' + refining, average(stats), stats.seven.count < 7 ? `Incomplete coverage: ${stats.seven.count}/7 days reported. Interpret cautiously.` : '');
    if (city && city !== refining) {
        const sell = demandStats(cached.rows, city);
        assess('Selected selling city · ' + city, average(sell), sell.seven.count < 7 ? `Incomplete coverage: ${sell.seven.count}/7 days reported. Interpret cautiously.` : '');
    }
    else if (city === refining) {
        add('p', 'The refining city is also your selected selling city.');
    }
    else {
        add('p', 'Selected selling city not verified.');
    }
    assess('Combined Royal Cities', combined, `Coverage: ${coverage}/35 city-days · ${reported.length}/5 cities. Combined estimate sums each city’s average per reported day; missing days are not treated as zero. Selling across cities may require transport.`);
    add('h3', refining + ' · Historical sales');
    {
        const avg = average(stats);
        const grid = add('div', '');
        grid.className = 'demand-grid';
        for (const [label, value] of [['Last complete UTC day', stats.one.count ? fmt(stats.one.sum) : 'Unavailable'], ['7-day reported sales', stats.seven.count ? fmt(stats.seven.sum) : 'Unavailable'], ['30-day reported sales', stats.month.count ? fmt(stats.month.sum) : 'Unavailable'], ['Average per reported day (7d)', avg === null ? 'Unavailable' : fmt(avg)]]) {
            const card = add('div', '', grid);
            add('small', label, card);
            add('strong', value, card);
        }
        add('p', `Coverage: ${stats.seven.count}/7 days · ${stats.month.count}/30 days. Missing days are not counted as zero.`);
        const chart = add('div', '');
        chart.className = 'demand-chart';
        const vals = Array.from({ length: 7 }, (_, i) => stats.days.get(stats.today - (7 - i) * 86400000));
        const max = Math.max(1, ...vals.filter(v => v !== undefined));
        vals.forEach((v, i) => { const col = add('div', '', chart); const bar = add('div', v === undefined ? '—' : fmt(v), col); bar.style.height = (v === undefined ? 15 : Math.max(15, v / max * 90)) + 'px'; bar.className = v === undefined ? 'missing' : 'bar'; add('small', new Date(stats.today - (7 - i) * 86400000).toISOString().slice(5, 10), col); });
    }
    add('h3', 'Selling city comparison');
    const table = add('table', '');
    const head = add('tr', '', table);
    ['City', '7d reported units', 'Days reported', 'Avg/day'].forEach(x => add('th', x, head));
    for (const c of cities) {
        const x = demandStats(cached.rows, c).seven;
        const row = add('tr', '', table);
        [c, x.count ? fmt(x.sum) : '—', `${x.count}/7`, x.count ? fmt(x.sum / x.count) : '—'].forEach(v => add('td', v, row));
    }
    add('p', 'Community-reported marketplace history only; excludes direct trades. Volume is not a sell-time forecast. Retrieved ' + new Date(cached.at).toLocaleString() + '.');
}
async function fetchDemand() { const id = out; if (demandPending.has(id))
    return; demandPending.add(id); demandError.delete(id); calc(); try {
    const end = new Date().toISOString().slice(0, 10), start = new Date(Date.now() - 31 * 86400000).toISOString().slice(0, 10);
    const url = 'https://west.albion-online-data.com/api/v2/stats/history/' + encodeURIComponent(id) + '.json?locations=' + encodeURIComponent(cities.join(',')) + '&qualities=1&time-scale=24&date=' + start + '&end_date=' + end;
    const r = await fetch(url, { signal: AbortSignal.timeout(15000), cache: 'no-store' });
    if (!r.ok)
        throw Object.assign(new Error('HTTP ' + r.status), { status: r.status });
    const rows = await r.json();
    if (!Array.isArray(rows))
        throw Error('Unexpected history response');
    demandCache.set(id, { rows: rows.filter(x => x.item_id === id), at: Date.now() });
}
catch (e) {
    demandError.set(id, e.status === 429 ? { title: 'Market history rate limit reached (HTTP 429)', message: 'Albion Online Data Project is temporarily limiting requests. Wait before selecting Calculate again.' } : e.status === 404 ? { title: 'Historical sales data unavailable', message: 'The provider could not find sales history for this material. Check the in-game market before refining.' } : { title: 'Unable to retrieve historical sales', message: 'The market history service could not complete the request. Check your connection or try Calculate again later.' });
}
finally {
    demandPending.delete(id);
    if (out === id)
        calc();
} }
