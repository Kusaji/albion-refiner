(() => {
const hero = document.querySelector('.hero');
if (!hero) return;
function setArt(url) { hero.style.setProperty('--hero-art', 'linear-gradient(90deg,rgba(15,20,28,.94),rgba(15,20,28,.25)),url("' + new URL(url, document.baseURI).href + '")'); }
const themeArtwork = { "dark": "assets/images/theme-dark.webp", "fort": "assets/images/theme-fort.webp", "lym": "assets/images/theme-lym.webp", "mart": "assets/images/theme-mart.webp", "thet": "assets/images/theme-thet.webp", "bridge": "assets/images/theme-bridge.webp", "caer": "assets/images/theme-caer.webp", "light": "assets/images/theme-dark.webp" };
function updateThemeArtwork() { setArt(themeArtwork[document.documentElement.dataset.theme] || themeArtwork.dark); }
updateThemeArtwork();
document.getElementById("themePicker")?.addEventListener("change", updateThemeArtwork);

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
let frame = 0;
function updateParallax() {
  frame = 0;
  const rect = hero.getBoundingClientRect();
  const offset = motion.matches ? 0 : Math.min(24, Math.max(0, -rect.top * 0.16));
  hero.style.setProperty('--hero-offset', `${offset}px`);
}
function scheduleParallax() { if (!frame) frame = requestAnimationFrame(updateParallax); }
window.addEventListener('scroll', scheduleParallax, { passive: true });
window.addEventListener('resize', scheduleParallax);
window.addEventListener('pageshow', scheduleParallax);
motion.addEventListener('change', scheduleParallax);
updateParallax();
})();
