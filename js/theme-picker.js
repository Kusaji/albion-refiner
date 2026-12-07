(() => { const el = document.getElementById("themePicker"); el.value = document.documentElement.dataset.theme || "dark"; if (!el.value)
    el.value = "dark"; el.addEventListener("change", () => { document.documentElement.dataset.theme = el.value; try {
    localStorage.setItem("albion-refinery-theme", el.value);
}
catch (e) { } }); })();
