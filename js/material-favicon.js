(() => {
    const types = { wood: 'PLANKS', hide: 'LEATHER', ore: 'METALBAR', fiber: 'CLOTH', rock: 'STONEBLOCK' };
    const key = 'albion-universal-selection';
    function update(selection) {
        if (!selection) {
            try { selection = JSON.parse(localStorage.getItem(key)); } catch (_) {}
        }
        let [family, tier, enchant] = Array.isArray(selection) ? selection : ['wood', 8, 3];
        tier = Number(tier); enchant = Number(enchant);
        if (!Object.hasOwn(types, family) || !Number.isInteger(tier) || tier < 4 || tier > 8 || !Number.isInteger(enchant) || enchant < 0 || enchant > 4) {
            [family, tier, enchant] = ['wood', 8, 3];
        }
        if (family === 'rock') enchant = 0;
        const item = `T${tier}_${types[family]}${enchant ? '_LEVEL' + enchant + '@' + enchant : ''}`;
        document.getElementById('materialFavicon').href = `https://render.albiononline.com/v1/item/${item}.png`;
    }
    window.updateMaterialFavicon = update;
    update();
    window.addEventListener('pageshow', () => update());
    window.addEventListener('storage', event => { if (event.key === key || event.key === null) update(); });
})();
