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
    return { seven: period(7), month: period(30), days, today };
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
    const average = x => x.seven.count ? x.seven.sum / x.seven.count : null;
    const comparisons = [[
        'Refining city · ' + refining + (city === refining ? ' (selected selling city)' : ''),
        average(stats), stats.seven.count + '/7 days reported',
    ]];
    if (city && city !== refining) {
        const sell = demandStats(cached.rows, city);
        comparisons.push(['Selected selling city · ' + city, average(sell), sell.seven.count + '/7 days reported']);
    }
    comparisons.push(['Combined Royal Cities', combined, `${coverage}/35 city-days · ${reported.length}/5 cities reporting`]);

    const shares = comparisons.map(([, avg]) => avg > 0 && Number.isFinite(q) && q > 0 ? q / avg * 100 : null);
    const validBatch = Number.isFinite(q) && q > 0;
    const scale = Math.max(1, validBatch ? q : 0, ...comparisons.map(([, avg]) => avg ?? 0));
    const bars = add('div', '');
    bars.className = 'demand-bars';
    add('p', 'Each bar shows the expected batch in units. Green is within one day of reported sales, red is above it, and the marker shows the 7-day daily average. Historical volume is only a guide.', bars);
    const states = new Set();
    comparisons.forEach(([label, avg, history], i) => {
        const share = shares[i];
        const zeroSales = avg === 0 && validBatch;
        const state = zeroSales ? 'poor' : share === null ? 'unknown' : share <= 25 ? 'good' : share < 100 ? 'moderate' : 'poor';
        states.add(state);
        const row = add('div', '', bars);
        row.className = 'demand-bar-row ' + state;
        const heading = add('div', '', row);
        heading.className = 'demand-bar-heading';
        add('h4', label, heading);
        const value = zeroSales ? 'No reported sales' : share === null ? 'Unavailable' : share.toFixed(1) + '%';
        add('strong', value, heading);
        const track = add('div', '', row);
        track.className = 'demand-bar-track';
        track.setAttribute('aria-hidden', 'true');
        if (validBatch && avg !== null) {
            const within = Math.min(q, avg);
            const excess = q - within;
            const withinCount = Math.round(within);
            const excessCount = q - withinCount;
            for (const [kind, units, count] of [['within', within, withinCount], ['excess', excess, excessCount]]) {
                if (units <= 0) continue;
                const fill = add('span', '', track);
                fill.className = 'demand-bar-fill ' + kind;
                fill.style.width = (100 * units / scale) + '%';
                add('span', fmt(count), fill).className = 'demand-bar-count';
            }
            add('p', `≈${fmt(withinCount)} within average · ≈${fmt(excessCount)} above average`, row);
        }
        if (avg !== null) {
            const marker = add('span', '', track);
            marker.className = 'demand-bar-marker';
            marker.style.setProperty('--demand-marker', (100 * avg / scale) + '%');
        }
        const rating = { good: 'Good demand', moderate: 'Moderate demand', poor: 'Insufficient demand', unknown: 'Unknown demand' }[state];
        add('p', `${rating} · ${avg === null ? 'Average unavailable' : fmt(avg) + ' units/day'} · ${history}`, row);
    });
    if (validBatch) add('p', `Expected batch: ${fmt(q)} units.`, bars);
    if (!city) add('p', 'Selected selling city not verified.', bars);
    const notes = add('aside', '');
    notes.className = 'demand-notes';
    if (states.has('poor')) add('p', 'Insufficient demand means the batch meets or exceeds a full reported day of sales, or no sales were reported. Consider a smaller batch or another market.', notes);
    if (states.has('moderate')) add('p', 'Moderate demand means the batch is a substantial share of daily sales. Consider selling in smaller batches.', notes);
    if (states.has('good')) add('p', 'Good demand means the batch is at most 25% of reported daily sales.', notes);
    if (states.has('unknown')) add('p', 'Where demand is unknown, check market history in-game before purchasing.', notes);
    add('p', 'You may find bulk buyers by joining Albion Online trading and marketplace Discord communities. Direct trades are excluded from reported market demand.', notes);
    add('p', 'Combined Royal Cities sums each city’s average per reported day. Missing days are not counted as zero, and selling across cities may require transport.', notes);
    add('h3', refining + ' · Historical sales');
    {
        const avg = average(stats);
        const grid = add('div', '');
        grid.className = 'demand-grid';
        const latest = add('div', '', grid);
        add('small', 'Latest reported UTC day', latest);
        const latestDay = stats.days.size ? Math.max(...stats.days.keys()) : null;
        add('strong', latestDay === null ? 'Unavailable' : fmt(stats.days.get(latestDay)), latest);
        if (latestDay !== null) {
            const date = new Date(latestDay).toISOString().slice(0, 10);
            add('small', date + ' · units sold', latest);
        }
        for (const [label, value] of [['7-day reported sales', stats.seven.count ? fmt(stats.seven.sum) : 'Unavailable'], ['30-day reported sales', stats.month.count ? fmt(stats.month.sum) : 'Unavailable'], ['Average per reported day (7d)', avg === null ? 'Unavailable' : fmt(avg)]]) {
            const card = add('div', '', grid);
            add('small', label, card);
            add('strong', value, card);
        }
        const yesterday = stats.today - 86400000;
        const missingYesterday = stats.days.has(yesterday) ? '' : ' No sales data was reported for ' + new Date(yesterday).toISOString().slice(0, 10) + ' (UTC).';
        add('p', `Coverage: ${stats.seven.count}/7 days · ${stats.month.count}/30 days. Missing days are not counted as zero.` + missingYesterday);
        const chart = add('div', '');
        chart.className = 'demand-chart';
        const vals = Array.from({ length: 7 }, (_, i) => stats.days.get(stats.today - (7 - i) * 86400000));
        const max = Math.max(1, ...vals.filter(v => v !== undefined));
        vals.forEach((value, i) => {
            const col = add('div', '', chart);
            const date = new Date(stats.today - (7 - i) * 86400000).toISOString().slice(0, 10);
            col.title = date + ' · ' + (value === undefined ? 'No sales data reported' : fmt(value) + ' units sold');
            add('span', value === undefined ? '—' : fmt(value), col).className = 'demand-history-value';
            const bar = add('div', '', col);
            bar.setAttribute('aria-hidden', 'true');
            bar.className = value > 0 ? 'demand-history-bar' : 'demand-history-empty';
            bar.style.height = (value > 0 ? Math.max(2, value / max * 90) : 2) + 'px';
            add('small', date.slice(5), col);
        });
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
