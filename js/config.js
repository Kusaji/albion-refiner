const $ = id => document.getElementById(id), fmt = n => Math.round(n).toLocaleString('en-US'), colored = n => `<span class="${n >= 0 ? 'pos' : 'neg'}">${fmt(n)}</span>`;
const families = { wood: ['WOOD', 'PLANKS', 'logs', 'planks', 'Lymhurst', 'Fort Sterling', 'Treeheart', 'FOREST'], hide: ['HIDE', 'LEATHER', 'hide', 'leather', 'Bridgewatch', 'Martlock', 'Beastheart', 'STEPPE'], ore: ['ORE', 'METALBAR', 'ore', 'metal bars', 'Fort Sterling', 'Thetford', 'Mountainheart', 'MOUNTAIN'], fiber: ['FIBER', 'CLOTH', 'fiber', 'cloth', 'Thetford', 'Lymhurst', 'Vineheart', 'SWAMP'], rock: ['ROCK', 'STONEBLOCK', 'stone', 'stone blocks', 'Martlock', 'Bridgewatch', 'Rockheart', 'HIGHLAND'] };
const selectors = ['family', 'tierSelect', 'enchant'].map($);
let fields = [], marketMap = [], meta = {}, ageKey = '', key = '', f, t, e, raw, out, lowerTier, lowerEnchant;
function read(k) { try {
    return JSON.parse(localStorage.getItem(k) || '{}') || {};
}
catch {
    return {};
} }
function save(k, v) { try {
    localStorage.setItem(k, JSON.stringify(v));
}
catch {
    const w = document.getElementById("storageWarning");
    if (w)
        w.hidden = false;
} }
function saveMeta() { save(ageKey, meta); }
const item = (tier, type, ench) => `T${tier}_${type}${ench ? '_LEVEL' + ench + '@' + ench : ''}`;
const heartEligible = () => refiningHeartEligible(t,e);
const tierFees = { 5: [781, 1563, 3125, 6250, 25000], 6: [1250, 2500, 5000, 16500, 66000], 7: [2500, 5000, 15750, 51975, 207900], 8: [5000, 15000, 47250, 155925, 779625] };
const stoneTierFees = { 5: 1180, 6: 2640, 7: 5640, 8: 14080 };
const enchantFees = { 4: [0, 1500, 3000, 6000, 24000], 5: [0, 2000, 4000, 8000, 32000], 6: [0, 3000, 6000, 19800, 79200], 7: [0, 4800, 15120, 49896, 199584], 8: [0, 14400, 45360, 149688, 748440] };
let paths = {};
const cities = ['Bridgewatch', 'Fort Sterling', 'Lymhurst', 'Martlock', 'Thetford'];
const cityControls = ['buyCity', 'lowerCity', 'sellCity'].map($);
function cityChoice(k, fallback) { return $(k).value === 'auto' ? cities : [$(k).value === 'refining' ? f[5] : ($(k).value || fallback)]; }
function fieldCities(k, fallback) { if (k === 'sale')
    return cityChoice('sellCity', fallback); if (k === 'lower')
    return cityChoice('lowerCity', fallback); if (k === 'heart')
    return [fallback]; return cityChoice('buyCity', fallback); }
function cityLabel(k) { return meta[k]?.city || 'manual / unknown city'; }
