$('refresh').onclick = async (event) => {
    const button = $('refresh');
    if (button.disabled)
        return;
    const explicit = event?.isTrusted === true;
    if (explicit) {
        $('profitOverview').open = true;
        $('materials').open = false;
        $('refiningOutput').open = false;
        $('marketDemand').open = false;
        $('prices').open = false;
        for (const id of ['deeperDive', 'acquisition', 'sourcing', 'config'])
            $(id).open = false;
        requestAnimationFrame(() => $('profitOverview').scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
    button.disabled = true;
    button.textContent = 'Calculating…';
    [...selectors, ...cityControls].forEach(x => x.disabled = true);
    $('enableTrans').disabled = true;
    $('allowInstant').disabled = true;
    $('status').textContent = 'Fetching Americas market data…';
    try {
        const ids = [...new Set(marketMap.map(x => x[1]))].map(encodeURIComponent).join(',');
        const url = 'https://west.albion-online-data.com/api/v2/stats/prices/' + ids + '.json?locations=' + encodeURIComponent(cities.join(',')) + '&qualities=1';
        const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
        if (!response.ok)
            throw Error('HTTP ' + response.status);
        const data = await response.json();
        if (!Array.isArray(data))
            throw Error('Unexpected API response');
        let updated = 0;
        const rows = [], quotes = [];
        const historyCache = new Map();
        const jobs = new Map();
        for (const [k, id, city, side] of marketMap) {
            const field = side === 'buy' ? 'buy_price_max' : 'sell_price_min';
            const loc = fieldCities(k, city);
            const valid = data.some(x => x.item_id === id && loc.includes(x.city) && Number(x.quality) === 1 && Number(x[field]) > 0 && Number.isFinite(Date.parse(x[field + '_date'])) && Date.parse(x[field + '_date']) > 0);
            if (!valid && !meta[k]?.locked && (!(Number($(k).value) > 0) || /estimate|historical/.test(meta[k]?.source || ''))) {
                const cacheKey = id + '|' + loc.join(',');
                jobs.set(cacheKey, [id, loc]);
            }
        }
        const pending = [...jobs];
        for (let i = 0; i < pending.length; i += 4) {
            $('status').textContent = 'Checking historical prices ' + Math.min(i + 4, pending.length) + ' / ' + pending.length + '…';
            await Promise.all(pending.slice(i, i + 4).map(async ([cacheKey, [id, loc]]) => { try {
                const url = 'https://west.albion-online-data.com/api/v2/stats/history/' + encodeURIComponent(id) + '.json?locations=' + encodeURIComponent(loc.join(',')) + '&qualities=1&time-scale=24&date=' + new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10) + '&end_date=' + new Date().toISOString().slice(0, 10);
                const r = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
                historyCache.set(cacheKey, r.ok ? await r.json() : []);
            }
            catch {
                historyCache.set(cacheKey, []);
            } }));
        }
        for (const [key, id, city, side, offset] of marketMap) {
            const field = side === 'buy' ? 'buy_price_max' : 'sell_price_min';
            const candidates = data.filter(x => x.item_id === id && fieldCities(key, city).includes(x.city) && Number(x.quality) === 1).map(x => { const stamp = x[field + '_date']; const date = stamp ? new Date(/Z$|[+-]\d\d:\d\d$/.test(stamp) ? stamp : stamp + 'Z') : null; return { city: x.city, price: Number(x[field]), date, hours: date ? (Date.now() - date.getTime()) / 3600000 : NaN, source: 'Albion Online Data Project' }; }).filter(x => x.price > 0 && Number.isFinite(x.hours) && x.hours >= -1);
            if (!candidates.length && (!(Number($(key).value) > 0) || meta[key]?.source?.includes('estimate') || meta[key]?.source?.includes('historical'))) {
                try {
                    const history = historyCache.get(id + '|' + fieldCities(key, city).join(',')) || [];
                    if (Array.isArray(history)) {
                        for (const row of history) {
                            if (row.item_id !== id || !fieldCities(key, city).includes(row.location) || Number(row.quality) !== 1)
                                continue;
                            for (const point of row.data || []) {
                                const stamp = point.timestamp;
                                const date = new Date(stamp && (/Z$|[+-]\d\d:\d\d$/.test(stamp) ? stamp : stamp + 'Z'));
                                const hours = (Date.now() - date.getTime()) / 3600000;
                                if (Number(point.avg_price) > 0 && Number(point.item_count) > 0 && Number.isFinite(hours) && hours >= -1)
                                    candidates.push({ city: row.location, price: Number(point.avg_price), date, hours, source: 'Albion Online Data Project historical sales average' });
                            }
                        }
                    }
                }
                catch (err) { /* historical fallback unavailable */ }
            }
            if (!candidates.length) {
                const opposite = side === 'buy' ? 'sell_price_min' : 'buy_price_max';
                for (const x of data) {
                    if (x.item_id !== id || !fieldCities(key, city).includes(x.city) || Number(x.quality) !== 1)
                        continue;
                    const stamp = x[opposite + '_date'];
                    const date = stamp ? new Date(/Z$|[+-]\d\d:\d\d$/.test(stamp) ? stamp : stamp + 'Z') : null;
                    const hours = date ? (Date.now() - date.getTime()) / 3600000 : NaN;
                    if (Number(x[opposite]) > 0 && Number.isFinite(hours) && hours >= -1)
                        candidates.push({ city: x.city, price: Number(x[opposite]), date, hours, source: 'Albion Online Data Project opposite-order estimate' });
                }
            }
            const latestByCity = new Map();
            for (const c of candidates) {
                const prior = latestByCity.get(c.city);
                if (!prior || c.date > prior.date)
                    latestByCity.set(c.city, c);
            }
            candidates.splice(0, candidates.length, ...latestByCity.values());
            const fresh = candidates.filter(x => x.hours < 4);
            const best = (fresh.length ? fresh.sort((a, b) => key === 'sale' ? b.price - a.price : a.price - b.price) : candidates.slice().sort((a, b) => a.hours - b.hours))[0];
            const old = meta[key] || {}, existing = Number($(key).value) > 0, oldValid = existing && old.value === Number($(key).value) && old.stamp && Number.isFinite(Date.parse(old.stamp));
            const apply = !old.locked && best && (!existing || (oldValid && old.source !== 'Albion Online Data Project' && best.source === 'Albion Online Data Project') || best.source === 'Albion Online Data Project' && best.hours < 4 && (!oldValid || best.date.getTime() >= Date.parse(old.stamp)) || oldValid && best.date.getTime() > Date.parse(old.stamp));
            let state = existing ? 'Missing — retained' : 'Missing — no saved price';
            if (apply) {
                $(key).value = Math.max(1, best.price + (best.source === 'Albion Online Data Project' ? offset : 0));
                updated++;
                state = best.source !== 'Albion Online Data Project' ? 'Fallback price — estimate' : best.hours >= 4 ? 'Stale fallback — applied' : 'Updated';
                meta[key] = { stamp: best.date.toISOString(), value: Number($(key).value), city: best.city, source: best.source };
            }
            else {
                state = old.locked ? 'Locked — retained' : best ? 'Existing price retained' : existing ? 'Missing — retained' : 'Missing — no saved price';
                meta[key] = { ...old, rejected: { reason: best ? 'No newer eligible quote' : 'No matching order or historical price available', stamp: best?.date.toISOString() || null } };
            }
            for (const x of candidates)
                quotes.push([fields.find(y => y[0] === key)[1], x.city, fmt(x.price), x.hours.toFixed(1) + 'h', apply && x === best ? 'Selected' : x.hours >= 4 ? 'Stale' : '']);
            rows.push([fields.find(x => x[0] === key)[1], best ? fmt(best.price) : '—', best ? Math.max(0, best.hours).toFixed(1) + 'h' : '—', state]);
        }
        const table = document.createElement('table');
        const header = table.insertRow();
        for (const name of ['Field', 'API price', 'Age', 'Status']) {
            const th = document.createElement('th');
            th.textContent = name;
            header.append(th);
        }
        for (const row of rows) {
            const tr = table.insertRow();
            for (const val of row)
                tr.insertCell().textContent = val;
        }
        $('freshness').replaceChildren(table);
        const qt = document.createElement('table');
        for (const row of [['Field', 'City', 'Price', 'Age', 'Selection'], ...quotes]) {
            const tr = qt.insertRow();
            for (const val of row)
                tr.insertCell().textContent = val;
        }
        $('cityQuotes').replaceChildren(qt);
        saveMeta();
        renderAges();
        lastMissing = new Set();
        calc();
        $('refreshCount').textContent = `${updated} / ${marketMap.length}`;
        const refreshedAt = new Date();
        $('refreshTime').textContent = refreshedAt.toLocaleTimeString();
        $('refreshTime').title = refreshedAt.toLocaleString();
        save(key + '-refresh', { count: `${updated} / ${marketMap.length}`, at: refreshedAt.toISOString() });
        $('status').textContent = '';
    }
    catch (error) {
        for (const [key] of marketMap) {
            meta[key] = { ...(meta[key] || {}), rejected: { reason: 'API request failed (' + error.message + ')' } };
        }
        saveMeta();
        renderAges();
        $('status').textContent = 'Refresh failed: ' + error.message + '. Existing prices retained.';
    }
    finally {
        button.disabled = false;
        button.textContent = 'Calculate';
        $('allowInstant').disabled = false;
        [...selectors, ...cityControls].forEach(x => x.disabled = false);
        $('enableTrans').disabled = false;
        if ($('family').value === 'rock')
            $('enchant').disabled = true;
        if (explicit) {
            calc();
            showSeverePriceWarning();
        }
        fetchDemand();
    }
};
cityControls.forEach(el => el.addEventListener('change', () => { save('albion-city-selection-' + $('family').value, Object.fromEntries(cityControls.map(x => [x.id, x.value]))); for (const [k, id, city] of marketMap) {
    if (meta[k]?.city && !fieldCities(k, city).includes(meta[k].city)) {
        $(k).value = '';
        delete meta[k];
    }
} saveMeta(); calc(); setup(); $('refresh').click(); }));
