try {
    document.documentElement.dataset.theme = localStorage.getItem("albion-refinery-theme") || "dark";
}
catch (e) { }
