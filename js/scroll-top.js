// Shared, fixed-duration return-to-top animation.
(() => {
    let frame = 0;
    window.animateScrollTop = function (after) {
        cancelAnimationFrame(frame);
        const start = window.scrollY;
        const finish = () => { window.scrollTo({top: 0, behavior: 'instant'}); if (after) after(); };
        if (!start || matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return; }
        const began = performance.now();
        function step(now) {
            const t = Math.min(1, (now - began) / 250);
            window.scrollTo({top: start * Math.pow(1 - t, 3), behavior: 'instant'});
            if (t < 1) frame = requestAnimationFrame(step); else finish();
        }
        frame = requestAnimationFrame(step);
    };
    document.addEventListener('click', event => {
        const link = event.target.closest('a.site-action[href="#top"]');
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.animateScrollTop();
    });
})();
