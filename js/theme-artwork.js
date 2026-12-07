(() => {
const hero = document.querySelector('.hero');
if (!hero) return;
function setArt(url) { hero.style.backgroundImage = 'linear-gradient(90deg,rgba(15,20,28,.94),rgba(15,20,28,.25)),url("' + url + '")'; hero.style.backgroundSize = 'cover'; hero.style.backgroundPosition = 'center'; }
const themeArtwork = { "dark": "assets/images/theme-dark.webp", "fort": "assets/images/theme-fort.webp", "lym": "assets/images/theme-lym.webp", "mart": "assets/images/theme-mart.webp", "thet": "assets/images/theme-thet.webp", "bridge": "assets/images/theme-bridge.webp", "caer": "assets/images/theme-caer.webp", "light": "assets/images/theme-dark.webp" };
function updateThemeArtwork() { setArt(themeArtwork[document.documentElement.dataset.theme] || themeArtwork.dark); }
updateThemeArtwork();
document.getElementById("themePicker")?.addEventListener("change", updateThemeArtwork);

})();
