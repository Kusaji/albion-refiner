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
