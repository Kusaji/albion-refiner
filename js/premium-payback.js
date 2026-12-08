const premiumTerms = [
    { days: 30, gold: 3750 },
    { days: 360, gold: 36000 },
];
let premiumGoldQuote = null;
let premiumDailyProfit = null;

function updatePremiumPayback(dailyProfit) {
    premiumDailyProfit = Number.isFinite(dailyProfit) ? dailyProfit : null;
    if ($('premiumPayback').open) renderPremiumPayback();
}

function renderPremiumPayback() {
    const daily = premiumDailyProfit;
    const silver = value => fmt(value) + ' silver';
    $('premiumDailyProfit').textContent = 'Estimated daily refining profit: ' + (daily === null ? '—' : silver(daily));
    $('premiumPaybackPlans').innerHTML = premiumTerms.map(({ days, gold }) => {
        const cost = premiumGoldQuote ? gold * premiumGoldQuote.price : null;
        const payback = daily > 0 && cost !== null ? Math.ceil(cost / daily) : null;
        const net = daily !== null && cost !== null ? daily * days - cost : null;
        const withinTerm = payback !== null && payback <= days;
        let paybackText = 'Break-even pending';
        if (net !== null) {
            if (payback === null) paybackText = 'No break-even';
            else if (withinTerm) paybackText = 'Break-even on day ' + fmt(payback);
            else paybackText = 'Break-even after expiry · day ' + fmt(payback);
        }
        const position = withinTerm ? 100 * payback / days : 100;
        return `<article class="premium-plan">
            <header class="premium-plan-heading">
                <h3>${days}-day Premium</h3>
                <span class="${withinTerm ? 'pos' : ''}">${paybackText}</span>
            </header>
            <div class="premium-timeline" aria-hidden="true">
                <div class="premium-timeline-track${net === null ? '' : ' is-estimated'}" style="--break-even: ${position}%">
                    ${withinTerm ? '<span class="premium-timeline-marker"></span>' : ''}
                </div>
                <div class="premium-timeline-labels"><span>Day 0</span><span>Day ${days}</span></div>
            </div>
            <dl class="premium-plan-metrics">
                <div><dt>Premium cost</dt><dd>${cost === null ? '—' : silver(cost)}</dd></div>
                <div><dt>Profit after Premium</dt><dd class="${net === null ? '' : net >= 0 ? 'pos' : 'neg'}">${net === null ? '—' : silver(net)}</dd></div>
            </dl>
        </article>`;
    }).join('');
}

async function refreshPremiumGold() {
    const button = $('refreshPremiumGold');
    if (button.disabled) return;
    button.disabled = true;
    const status = $('premiumGoldStatus');
    status.textContent = 'Loading Americas Gold price…';
    let updated = false;
    try {
        const response = await fetch('https://west.albion-online-data.com/api/v2/stats/gold.json?count=1', {
            signal: AbortSignal.timeout(10000),
        });
        if (!response.ok) throw new Error('Gold price request failed');
        const [quote] = await response.json();
        const timestamp = String(quote?.timestamp);
        const time = Date.parse(/(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp) ? timestamp : timestamp + 'Z');
        if (!Number.isFinite(quote?.price) || quote.price <= 0 || !Number.isFinite(time)) throw new Error('Invalid Gold quote');
        premiumGoldQuote = { price: quote.price, time };
        updated = true;
    } catch {
        status.textContent = 'Americas Gold price unavailable. Try refreshing in a moment.';
    } finally {
        if (premiumGoldQuote) {
            const { price, time } = premiumGoldQuote;
            status.textContent = (updated ? 'Americas Gold: ' : 'Refresh failed. Last available Americas Gold: ')
                + fmt(price) + ' silver per Gold · ' + new Date(time).toLocaleString() + ' · Albion Online Data Project';
        }
        button.disabled = false;
        renderPremiumPayback();
    }
}

$('premiumPayback').addEventListener('toggle', () => {
    if (!$('premiumPayback').open) return;
    renderPremiumPayback();
    if (!premiumGoldQuote) refreshPremiumGold();
});
$('refreshPremiumGold').addEventListener('click', refreshPremiumGold);
