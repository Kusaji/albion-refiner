for (const section of document.querySelectorAll('details')) {
    if (['profitOverview', 'materials', 'refiningOutput', 'marketDemand', 'prices', 'deeperDive', 'acquisition', 'sourcing', 'config'].includes(section.id))
        continue;
    try {
        const stored = section.id && localStorage.getItem('albion-section-' + section.id);
        if (stored !== null && stored !== '')
            section.open = stored === 'true';
    }
    catch (e) { }
    section.addEventListener('toggle', () => { try {
        if (section.id)
            localStorage.setItem('albion-section-' + section.id, section.open);
    }
    catch (e) { } });
}
;
const hero = document.querySelector('.hero');
function setArt(url) { hero.style.backgroundImage = 'linear-gradient(90deg,rgba(15,20,28,.94),rgba(15,20,28,.25)),url("' + url + '")'; hero.style.backgroundSize = 'cover'; hero.style.backgroundPosition = 'center'; }
const themeArtwork = { "dark": "assets/images/theme-dark.webp", "fort": "assets/images/theme-fort.webp", "lym": "assets/images/theme-lym.webp", "mart": "assets/images/theme-mart.webp", "thet": "assets/images/theme-thet.webp", "bridge": "assets/images/theme-bridge.webp", "caer": "assets/images/theme-caer.webp", "light": "assets/images/theme-dark.webp" };
function updateThemeArtwork() { setArt(themeArtwork[document.documentElement.dataset.theme] || themeArtwork.dark); }
updateThemeArtwork();
document.getElementById("themePicker").addEventListener("change", updateThemeArtwork);
