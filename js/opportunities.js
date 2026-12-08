// Opportunity scanner: same baseline formulas as calculator; no manual price overrides.
const profileKey='albion-spec-profiles-v1';
let profiles=read(profileKey);
if(!Array.isArray(profiles.profiles)||!profiles.profiles.length) profiles={mode:'current',active:'default',profiles:[{id:'default',name:'My character',levels:Object.fromEntries(Object.keys(families).map(k=>[k,read('albion-spec-'+k)])),reviewed:false}]};
if(!profiles.profiles.some(p=>p.id===profiles.active)) profiles.active=profiles.profiles[0].id;
const profile=()=>profiles.profiles.find(p=>p.id===profiles.active);
const level=(k,t)=>profiles.mode==='max'?100:Math.max(0,Math.min(100,Number(profile().levels?.[k]?.[t]??0)||0));
function specStatus(message,ok){const el=$('opportunitySpecStatus');el.hidden=false;el.textContent=message;el.classList.toggle('pos',ok);}
function persistSpec(){save(profileKey,profiles);let ok=false;try{ok=JSON.stringify(JSON.parse(localStorage.getItem(profileKey)))===JSON.stringify(profiles);}catch{}specStatus(ok?'✓ Destiny Board saved':'Unable to save Destiny Board in browser storage.',ok);return ok;}
function clearSpecResults() {
 if ($('results').hidden) return;
 $('results').hidden = true;
 $('scanStatus').textContent = 'Specialization changed. Scan again to see eligible opportunities.';
}
function drawProfiles(){
 clearSpecResults();
 $('character').replaceChildren(...profiles.profiles.map(p=>new Option(p.name,p.id))); $('character').value=profiles.active; $('mode').value=profiles.mode==='max'?'max':'current';
 const table=document.createElement('table');table.className='spec-table';table.innerHTML='<tr><th>Refining</th>'+[4,5,6,7,8].map(t=>`<th>T${t}</th>`).join('')+'</tr>';
 for(const [k,f] of Object.entries(families)){const row=table.insertRow();row.insertCell().textContent=f[3];for(let t=4;t<=8;t++){const input=document.createElement('input');Object.assign(input,{type:'number',min:0,max:100,value:level(k,t),disabled:profiles.mode==='max'});input.setAttribute('aria-label',f[3]+' T'+t);input.onchange=()=>{profile().levels[k]??={};profile().levels[k][t]=Math.max(0,Math.min(100,Math.round(Number(input.value)||0)));profile().reviewed=true;profile().dismissed=true;input.value=profile().levels[k][t];clearSpecResults();persistSpec();};row.insertCell().append(input);}}
 $('specGrid').replaceChildren(table);$('character').disabled=profiles.mode==='max';$('newProfile').disabled=profiles.mode==='max';$('saveOpportunitySpec').disabled=profiles.mode==='max';
}
$('character').onchange=()=>{$('opportunitySpecStatus').hidden=true;profiles.active=$('character').value;save(profileKey,profiles);drawProfiles();};$('mode').onchange=()=>{$('opportunitySpecStatus').hidden=true;profiles.mode=$('mode').value;save(profileKey,profiles);drawProfiles();};$('newProfile').onclick=()=>{const name=prompt('Character name:')?.trim();if(!name||name.length>60||profiles.profiles.some(p=>p.name.toLowerCase()===name.toLowerCase()))return;const id=Date.now().toString(36);profiles.profiles.push({id,name,levels:Object.fromEntries(Object.keys(families).map(k=>[k,{4:0,5:0,6:0,7:0,8:0}])),reviewed:false});profiles.active=id;$('opportunitySpecStatus').hidden=true;save(profileKey,profiles);drawProfiles();};drawProfiles();
$('saveOpportunitySpec').onclick=()=>{profile().reviewed=true;profile().dismissed=true;if(persistSpec())document.querySelector('.opportunity-destiny').open=false;};
const tradePrefs=read('albion-trade-preferences'), direct=tradePrefs.mode!=='market', discount=tradePrefs.discount??5;
$('tradeSummary').textContent=`Uses calculator selling preferences: ${direct?'Direct trade −'+discount+'%':'Market sell order'}, ${tradePrefs.premium===false?'no Premium':'Premium'}, regular station fees. Scan uses standard recipes and faction hearts; transmutation and manual overrides are not included in this initial release.`;
const prefs=read('albion-opportunity-prefs');for(const k of ['budget','focusBudget','quantity','demandShare'])if(prefs[k]!=null)$(k).value=prefs[k];$('unlimited').checked=prefs.unlimited!==false;function syncBudget(){const unlimited=$('unlimited').checked;$('budgetFields').hidden=unlimited;$('budget').disabled=unlimited;}$('unlimited').addEventListener('change',syncBudget);syncBudget();function syncFocus(){$('focusBudgetSlider').value=$('focusBudget').value;const zero=$('focusBudget').value!==''&&Number($('focusBudget').value)===0;$('quantityFields').hidden=!zero;$('quantity').disabled=!zero;}$('focusBudget').addEventListener('input',syncFocus);$('focusBudget').addEventListener('change',syncFocus);$('focusBudgetSlider').addEventListener('input',()=>{$('focusBudget').value=$('focusBudgetSlider').value;syncFocus();});document.querySelectorAll('[data-opportunity-focus]').forEach(b=>b.addEventListener('click',()=>{$('focusBudget').value=b.dataset.opportunityFocus;syncFocus();}));syncFocus();$('allowStale').checked=prefs.allowStale!==false;$('loadingHumor').checked=prefs.loadingHumor!==false;function validLimit(v,min,max,fallback){return v!=null&&Number.isInteger(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):fallback;} $('maxTier').value=validLimit(prefs.maxTier,4,8,8);$('maxEnchant').value=validLimit(prefs.maxEnchant,0,4,prefs.includeFour===true?4:3);function syncMaterialLimits(){$('materialLimitSummary').textContent=`Scan tiers 4–${$('maxTier').value}, enchantments .0–.${$('maxEnchant').value}. Stone remains unenchanted.`;}for(const k of ['maxTier','maxEnchant'])$(k).addEventListener('change',syncMaterialLimits);syncMaterialLimits();
function persistOpportunityPrefs(){const next={...read('albion-opportunity-prefs')};for(const k of ['budget','focusBudget','quantity','demandShare'])if($(k).value!==''&&$(k).checkValidity())next[k]=Number($(k).value);next.unlimited=$('unlimited').checked;next.allowStale=$('allowStale').checked;next.loadingHumor=$('loadingHumor').checked;next.maxTier=Number($('maxTier').value);next.maxEnchant=Number($('maxEnchant').value);delete next.includeFour;save('albion-opportunity-prefs',next);}
for(const k of ['budget','focusBudget','quantity','demandShare','unlimited','allowStale','maxTier','maxEnchant','focusBudgetSlider','loadingHumor'])$(k).addEventListener('change',persistOpportunityPrefs);
document.querySelectorAll('[data-opportunity-focus]').forEach(b=>b.addEventListener('click',persistOpportunityPrefs));
const api='https://west.albion-online-data.com/api/v2/stats/';
async function get(path){const r=await fetch(api+path,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);const x=await r.json();if(!Array.isArray(x))throw Error('Invalid market response');return x;}
function qty(q,n,r){return refiningShoppingQty(q*n,q*n*(1-r),n);}
function affordable(max,budget,capital){let lo=0,hi=max;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(capital(m)<=budget)lo=m;else hi=m-1;}return lo;}
function quote(rows,id,loc,side,offset,stale){const a=rows.filter(x=>x.item_id===id&&loc.includes(x.city)&&Number(x.quality)===1).filter(x=>Number(x[side])>0).map(x=>({price:Number(x[side])+offset,city:x.city,stamp:x[side+'_date'],age:(Date.now()-Date.parse((x[side+'_date']||'').replace(/(?<!Z)(?<![+-]\d\d:\d\d)$/,'Z')))/3600000})).filter(x=>x.price>0&&x.age>=-1&&(stale||x.age<8));const fresh=a.filter(x=>x.age<4);return (fresh.length?fresh:a).sort((x,y)=>fresh.length?(offset===-1?y.price-x.price:x.price-y.price):x.age-y.age)[0];}
function candidates(maxTier=8,maxEnchant=3){return Object.entries(families).flatMap(([k,f])=>[4,5,6,7,8].filter(t=>t<=maxTier&&level(k,t)>=1).flatMap(t=>Array.from({length:k==='rock'?1:maxEnchant+1},(_,e)=>({k,f,t,e,raw:item(t,f[0],e),out:item(t,f[1],e),lower:item(t-1,f[1],t===4?0:e),heart:'T1_FACTION_'+f[7]+'_TOKEN_1'}))));}
function evaluate(x,rows,opt){const {k,f,t,e}=x;const cp=read('albion-city-selection-'+k);const loc=(v,def)=>v==='refining'?[f[5]]:cities.includes(v)?[v]:def;const buy=loc(cp.buyCity,cities),sell=loc(cp.sellCity,[f[5]]),lowerCity=loc(cp.lowerCity,[f[5]]);let raw=quote(rows,x.raw,buy,'buy_price_max',1,opt.allowStale);if(raw)raw={...raw,price:raw.price*1.025,method:'buy'};if(tradePrefs.instant){const a=quote(rows,x.raw,buy,'sell_price_min',0,opt.allowStale);if(a&&(!raw||a.price<raw.price))raw={...a,method:'instant'};}const lower=quote(rows,x.lower,lowerCity,'sell_price_min',0,opt.allowStale),sale=quote(rows,x.out,sell,'sell_price_min',-1,opt.allowStale),heart=quote(rows,x.heart,[f[4]],'sell_price_min',0,opt.allowStale);if(!raw||!lower||!sale)return [];
 const levels=[4,5,6,7,8].map(t=>level(k,t)),focus=refiningFocus(t,e,levels);const r=opt.focusBudget?0.539:0.367,station=(read('albion-city-fees')[f[5]]??950)*2**(t+e)*.1125/100,rev=sale.price*(direct?1-discount/100:tradePrefs.premium===false?.895:.935);const n=[2,3,4,5,5][t-4];const max=opt.focusBudget?Math.floor(opt.focusBudget/focus):opt.quantity;
 return [false,...(refiningHeartEligible(t,e)&&heart?[true]:[])].map(h=>{const rawN=n-Number(h),cost=refiningUnitCost(rawN,raw.price,1,lower.price,Number(h),h?heart.price:0,r,r,station),capital=q=>qty(q,rawN,r)*raw.price+qty(q,1,r)*lower.price+(h?qty(q,1,r)*heart.price:0)+q*station,q=affordable(max,opt.unlimited?Infinity:opt.budget,capital);return {...x,rawId:x.raw,lowerId:x.lower,heartId:x.heart,h,raw,lower,sale,heart,focus,opt,max,q,cost,capital,rawN,r,station,rev,unit:rev-cost,age:Math.max(raw.age,lower.age,sale.age,h?heart.age:0)};}).filter(x=>x.q>0&&x.unit>0);}
// Conservative historical-liquidity proxy; not verified order depth.
function marketHistory(history,id,city,today=Math.floor(Date.now()/86400000)){
 const days=new Map();for(const row of history.get(id)||[])if(row.item_id===id&&row.location===city&&Number(row.quality)===1)for(const p of row.data||[]){const d=Math.floor(Date.parse(p.timestamp)/86400000),n=Number(p.item_count);if(d<today&&d>=today-7&&p.item_count!=null&&Number.isFinite(n)&&n>=0)days.set(d,Math.max(days.get(d)||0,n));}return {coverage:days.size,avg:days.size?[...days.values()].reduce((a,b)=>a+b,0)/days.size:0};
}
function safestCandidate(x,history){
 if(x.age>=4||x.age<0||!Number.isFinite(x.age))return null;
 const inputs=[[x.raw,x.rawN,x.raw],[x.lower,1,x.lower],...(x.h?[[x.heart,1,x.heart]]:[])];
 const out=marketHistory(history,x.out,x.sale.city),sources=inputs.map(([quote,n],i)=>({...marketHistory(history,i===0?x.rawId:i===1?x.lowerId:x.heartId,quote.city),n}));
 if(out.coverage<6||out.avg<=0||sources.some(a=>a.coverage<6||a.avg<=0))return null;
 const cap=q=>x.capital(q)*1.05;let q=affordable(Math.min(x.q,Math.floor(out.avg*.05)),x.opt.unlimited?Infinity:x.opt.budget,cap);
 q=affordable(q,1,n=>sources.every(a=>qty(n,a.n,x.r)<=a.avg*.05)?0:2);
 const stressedUnit=x.rev*.95-(x.cost-x.station)*1.05-x.station;
 if(q<=0||stressedUnit<=0)return null;
 const exposure=Math.max(q/out.avg,...sources.map(a=>qty(q,a.n,x.r)/a.avg));
 const stressProfit=q*stressedUnit,capital=x.capital(q);
 const score=100*(.35*(1-exposure/.05)+.25*(1-x.age/4)+.20*(Math.min(out.coverage,...sources.map(a=>a.coverage))/7)+.20*Math.min(1,stressProfit/capital/.10));
 return {...x,q,avg:out.avg,coverage:out.coverage,profit:q*x.unit,stressProfit,score,exposure,sourceCoverage:Math.min(...sources.map(a=>a.coverage))};
}
const loadingMessages = [
"Financial advice in a video game from a man named YeetMePlease. That's certainly a questionable life decision.",
"Searching for profits SBI hasn't nerfed yet.",
"Making spreadsheets so you don't have to.",
"Finding opportunities to turn silver into slightly more silver.",
"Investigating why everyone is refining planks.",
"Your mammoth is waiting patiently.",
"Remember: estimated profit is not liquid silver.",
"Searching for the legendary profitable non-focus refine.",
"Checking whether your 30,000 focus is worth waking up for.",
"Trying to make Premium pay for itself since 2017."
];
let humorTimer=null, humorPool=[], humorShownAt=0, humorStage=null;
function stopLoadingHumor(){clearTimeout(humorTimer);humorTimer=null;humorPool=[];humorShownAt=0;humorStage=null;$('scanHumor').hidden=true;$('scanHumor').textContent='';}
function nextLoadingHumor(){clearTimeout(humorTimer);humorTimer=null;if(!humorPool.length)return;const i=Math.floor(Math.random()*humorPool.length);$('scanHumor').textContent=humorPool.splice(i,1)[0];$('scanHumor').hidden=false;humorShownAt=performance.now();if(humorPool.length)humorTimer=setTimeout(nextLoadingHumor,10000);}
function startLoadingHumor(){stopLoadingHumor();if(!$('loadingHumor').checked)return;humorPool=loadingMessages.slice();nextLoadingHumor();}
function scanProgress(label,done,total){const pct=total?Math.round(done/total*100):100;if(!$('scanProgress').open){$('scanProgress').showModal();startLoadingHumor();}if(humorStage!==null&&humorStage!==label&&performance.now()-humorShownAt>=5000&&humorPool.length)nextLoadingHumor();humorStage=label;$('scanProgressLabel').textContent=label;$('scanProgressBar').value=pct;$('scanProgressBar').setAttribute('aria-label',label);$('scanProgressCount').textContent=`${done} / ${total} · ${pct}%`;$('scanStatus').textContent=label;}
function opportunityBadges(list, usesFocus) {
 const metrics = [
  ['Most profit', x => x.profit],
  ['Best silver per focus', x => usesFocus && x.focus > 0 ? x.unit / x.focus : NaN],
  ['Highest ROI', x => x.unit / x.cost],
  ['Lowest capital', x => -x.capital(x.q)],
  ['Safest opportunity', x => x.score],
  ['Best market demand', x => x.coverage >= 3 && x.avg > 0 ? -x.q / x.avg : NaN],
 ];
 const badges = new Map();
 for (const [label, metric] of metrics) {
  let best = -Infinity;
  let leaders = [];
  for (const opportunity of list) {
   const value = metric(opportunity);
   if (!Number.isFinite(value) || value < best) continue;
   if (value > best) {
    best = value;
    leaders = [];
   }
   leaders.push(opportunity);
  }
  for (const leader of leaders) {
   if (!badges.has(leader)) badges.set(leader, []);
   badges.get(leader).push(label);
  }
 }
 return badges;
}

async function scan(){const opt={};for(const k of ['budget','focusBudget','quantity','demandShare']){if(k==='quantity'&&Number($('focusBudget').value)!==0){opt[k]=Number($(k).value)||100;continue;}if(k==='budget'&&$('unlimited').checked){opt[k]=Number($(k).value)||10000000;continue;}if(!$(k).checkValidity()||$(k).value===''){ $('scanStatus').textContent='Enter valid configuration values.';return;}opt[k]=Math.floor(Number($(k).value));}opt.unlimited=$('unlimited').checked;opt.allowStale=$('allowStale').checked;opt.maxTier=Number($('maxTier').value);opt.maxEnchant=Number($('maxEnchant').value);persistOpportunityPrefs();$('scan').disabled=true;$('results').hidden=true;const status=$('scanStatus');try{
 const all = candidates(opt.maxTier, opt.maxEnchant);
 if (!all.length) {
  status.textContent = 'No unlocked refining tiers match your scan settings. Enter at least 1 specialization in an unlocked tier on your Destiny Board.';
  return;
 }
 const ids=[...new Set(all.flatMap(x=>[x.raw,x.out,x.lower,x.heart]))],rows=[];for(let i=0;i<ids.length;i+=30){scanProgress("Loading market prices…",i,ids.length);rows.push(...await get('prices/'+ids.slice(i,i+30).map(encodeURIComponent).join(',')+'.json?locations='+encodeURIComponent(cities.join(','))+'&qualities=1'));scanProgress('Loading market prices…',Math.min(i+30,ids.length),ids.length);}const viable=all.flatMap(x=>evaluate(x,rows,opt));const groups=[...new Set(viable.flatMap(x=>[x.out,...(x.age<4?[x.rawId,x.lowerId,...(x.h?[x.heartId]:[])]:[])]))],history=new Map();let failed=0;for(let i=0;i<groups.length;i+=3){scanProgress("Checking market demand…",i,groups.length);await Promise.all(groups.slice(i,i+3).map(async id=>{try{const end=new Date().toISOString().slice(0,10),start=new Date(Date.now()-8*86400000).toISOString().slice(0,10);history.set(id,await get('history/'+encodeURIComponent(id)+'.json?locations='+encodeURIComponent(cities.join(','))+'&qualities=1&time-scale=24&date='+start+'&end_date='+end));}catch{failed++;}}));scanProgress("Checking market demand…",Math.min(i+3,groups.length),groups.length);}scanProgress("Calculating opportunities…",0,viable.length);const ranked=[],potential=[],safe=[];let evaluated=0;for(const x of viable){scanProgress("Calculating opportunities…",++evaluated,viable.length);const safeResult=safestCandidate(x,history);if(safeResult)safe.push(safeResult);const days=new Map(),today=Math.floor(Date.now()/86400000);for(const row of history.get(x.out)||[])if(row.item_id===x.out&&row.location===x.sale.city&&Number(row.quality)===1)for(const p of row.data||[]){const d=Math.floor(Date.parse(p.timestamp)/86400000);if(d<today&&d>=today-7&&p.item_count!=null&&Number(p.item_count)>=0)days.set(d,Math.max(days.get(d)||0,Number(p.item_count)));}const avg=days.size?[...days.values()].reduce((a,b)=>a+b,0)/days.size:0;potential.push({...x,avg,coverage:days.size,profit:x.q*x.unit});if(days.size<3)continue;const q=Math.min(x.q,Math.floor(avg*opt.demandShare/100));if(q>0)ranked.push({...x,q,avg,coverage:days.size,profit:q*x.unit});}function render(list,target,empty){const badges=opportunityBadges(list,opt.focusBudget>0);const compare=target==='safeRankings'?(a,b)=>b.score-a.score||b.profit-a.profit:(a,b)=>b.profit-a.profit;list.sort(compare);const unique=[...new Map(list.slice().reverse().map(x=>[x.out,x])).values()].sort(compare).slice(0,3);$(target).replaceChildren();for(const [i,x] of unique.entries()){const card=document.createElement('article');card.className='tool-card ranking-card';card.innerHTML=`<h3>#${i+1} — ${x.t}.${x.e} ${x.f[3]}</h3><p class="pos"><strong>${fmt(x.profit)} silver expected profit</strong></p><section class="ranking-group"><h4>Profit &amp; investment</h4><dl class="ranking-metrics"><dt>Starting capital</dt><dd>${fmt(x.capital(x.q))}</dd><dt>ROI (net cost)</dt><dd>${(x.unit/x.cost*100).toFixed(1)}%</dd></dl></section><section class="ranking-group"><h4>Refining session</h4><dl class="ranking-metrics"><dt>Output</dt><dd>${fmt(x.q)} units</dd><dt>Focus used</dt><dd>${fmt(opt.focusBudget?x.q*x.focus:0)}</dd></dl></section><section class="ranking-group"><h4>Market &amp; risk</h4><dl class="ranking-metrics"><dt>Daily sales</dt><dd>${x.coverage?fmt(x.avg)+" ("+x.coverage+"/7 days)":"Unknown"}</dd>${x.score!=null?`<dt>Safety score (heuristic)</dt><dd>${x.score.toFixed(0)}/100</dd><dt>Stress-tested profit</dt><dd>${fmt(x.stressProfit)}</dd><dt>Max market exposure</dt><dd>${(100*x.exposure).toFixed(2)}%</dd><dt>Input history coverage</dt><dd>${x.sourceCoverage}/7 days</dd>`:""}<dt>Sell city</dt><dd>${x.sale.city}</dd></dl><p>${x.coverage<3?"Demand uncertain: insufficient history.":x.avg>0?"Output equals "+(100*x.q/x.avg).toFixed(1)+"% of reported daily sales"+(x.q>x.avg*opt.demandShare/100?" — exceeds selected demand limit.":"."):"No reported sales; liquidity risk."}</p><p>${x.h?'Faction heart':'Standard'} recipe · ${x.raw.method} in ${x.raw.city} · oldest quote ${x.age.toFixed(1)}h</p>${x.age>=8?'<p class="opportunity-stale-warning" role="note">Warning: market quote is at least 8 hours old. Verify prices before purchasing.</p>':''}</section>`;
const labels = badges.get(x);
if (labels) {
 const badgeRow = document.createElement('ul');
 badgeRow.className = 'opportunity-badges';
 for (const label of labels) {
  const badge = document.createElement('li');
  badge.textContent = label;
  badgeRow.append(badge);
 }
 card.querySelector('h3').after(badgeRow);
}
const link=document.createElement('a');link.className='site-action';link.href='calculator.html';link.textContent='Open in calculator →';link.onclick=()=>{save('albion-universal-selection',[x.k,x.t,x.e]);save('albion-city-selection-'+x.k,{buyCity:x.raw.city,lowerCity:x.lower.city,sellCity:x.sale.city});save('albion-refining-session',{focus:opt.focusBudget?x.q*x.focus:0,quantity:x.q});save('albion-opportunity-handoff',{selection:[x.k,x.t,x.e],raw:x.raw,lower:x.lower,sale:x.sale,heart:x.heart,h:x.h,focus:x.focus,station:x.station,rawN:x.rawN,at:new Date().toISOString()});};const audit=document.createElement('div');audit.className='opportunity-audit';const toggle=document.createElement('button');toggle.type='button';toggle.className='audit-toggle';toggle.textContent='Calculation breakdown +';toggle.setAttribute('aria-expanded','false');const body=document.createElement('div');body.hidden=true;toggle.onclick=()=>{body.hidden=!body.hidden;toggle.setAttribute('aria-expanded',String(!body.hidden));toggle.textContent='Calculation breakdown '+(body.hidden?'+':'−');};body.innerHTML=`<section class="ranking-group"><h4>Material acquisition</h4><dl class="ranking-metrics"><dt>Raw incl. buy fee (${x.rawN} per craft)</dt><dd>${fmt(x.raw.price)} · ${x.raw.city}</dd><dt>Lower tier (1)</dt><dd>${fmt(x.lower.price)} · ${x.lower.city}</dd>${x.h?`<dt>Heart (1)</dt><dd>${fmt(x.heart.price)}</dd>`:""}<dt>Raw purchase quantity</dt><dd>${fmt(qty(x.q,x.rawN,x.r))}</dd><dt>Lower purchase quantity</dt><dd>${fmt(qty(x.q,1,x.r))}</dd>${x.h?`<dt>Heart purchase quantity</dt><dd>${fmt(qty(x.q,1,x.r))}</dd>`:""}</dl></section><section class="ranking-group"><h4>Refining costs</h4><dl class="ranking-metrics"><dt>Focus mode</dt><dd>${opt.focusBudget?"With focus":"Without focus"}</dd><dt>Return rate</dt><dd>${(100*x.r).toFixed(1)}%</dd><dt>Station / unit</dt><dd>${fmt(x.station)}</dd><dt>Total station fees</dt><dd>${fmt(x.q*x.station)}</dd><dt>Net cost / unit</dt><dd>${fmt(x.cost)}</dd></dl></section><section class="ranking-group"><h4>Sales &amp; profit</h4><dl class="ranking-metrics"><dt>Sale quote / unit</dt><dd>${fmt(x.sale.price)}</dd><dt>Net sale / unit</dt><dd>${fmt(x.rev)}</dd><dt>Profit / unit</dt><dd>${fmt(x.unit)}</dd><dt>Net sales revenue</dt><dd>${fmt(x.q*x.rev)}</dd><dt>Starting capital</dt><dd>${fmt(x.capital(x.q))}</dd><dt>Revenue less starting capital</dt><dd>${fmt(x.q*x.rev-x.capital(x.q))}</dd><dt>Expected economic profit</dt><dd>${fmt(x.profit)}</dd></dl></section><p class="ranking-audit-note">Expected profit values resource returns at acquisition cost. Revenue less starting capital excludes leftover inventory; additional purchases may be needed if returns vary. Order depth and transport costs are not verified.</p>`;audit.append(toggle,body);const actions=document.createElement('div');actions.className='ranking-actions';actions.append(audit,link);card.append(actions);$(target).append(card);}if(!unique.length)$(target).textContent=empty;}render(ranked,'rankings','No profitable opportunities with sufficient reported demand and available capital.');render(potential,'profitRankings','No profitable opportunities within available capital and focus.');render(safe,'safeRankings','No opportunities meet the conservative safety criteria. Missing history is not evidence of low risk.');applyRankingOrder();const first=$('rankingSections').firstElementChild;document.querySelectorAll('#rankingSections .ranking-section').forEach(section=>{section.open=section===first;});$('results').hidden=false;requestAnimationFrame(()=>{first.querySelector('summary').focus({preventScroll:true});first.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});status.textContent=`Scanned ${all.length} combinations; ${failed} history requests failed. Unknown or insufficient demand excluded from demand-adjusted and safety rankings. Open in calculator transfers the selected quotes and baseline recipe settings; verify before purchasing.`;}catch(e){status.textContent='Scan incomplete: '+e.message+'. Try again later.';if(String(e.message).includes('429'))showMarketLimit();}finally{stopLoadingHumor();if($('scanProgress').open)$('scanProgress').close();$('scan').disabled=false;}}
$('scan').onclick=scan;
function applyRankingOrder(){const first=$('rankingOrder').value;const ids={profit:'profitSection',demand:'demandSection',safe:'safeSection'};for(const k of [first,...Object.keys(ids).filter(k=>k!==first)])$('rankingSections').append($(ids[k]));}
$('rankingOrder').value=['profit','demand','safe'].includes(read('albion-opportunity-ranking-order').order)?read('albion-opportunity-ranking-order').order:'profit';
$('rankingOrder').addEventListener('change',()=>{save('albion-opportunity-ranking-order',{order:$('rankingOrder').value});applyRankingOrder();});applyRankingOrder();

// Collapse every ranking before returning to the page top.
document.querySelectorAll(".ranking-return-top").forEach(button => button.addEventListener("click", () => {
  window.animateScrollTop(() => {
  document.querySelectorAll("#rankingSections .ranking-section").forEach(section => { section.open = false; });
  });
}));

$('scanProgress').addEventListener('cancel',event=>event.preventDefault());

// Scroll only for user-initiated ranking expansion; scan navigation remains independent.
document.querySelectorAll('#rankingSections .ranking-section > summary').forEach(summary => {
  summary.addEventListener('click', event => {
    const section = summary.parentElement;
    if (section.open || event.defaultPrevented) return;
    requestAnimationFrame(() => {
      if (!section.open) return;
      section.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
    });
  });
});
