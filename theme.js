(() => {
  const page = document.documentElement;
  const storageKey = "portfolio-theme";
  const localFile = window.location.protocol === "file:";

  function readTheme() {
    if (localFile) {
      const previewTheme = new URL(window.location.href).searchParams.get("theme");
      if (previewTheme === "light" || previewTheme === "dark") return previewTheme;
    }

    try {
      if (localStorage.getItem(storageKey) === "light") return "light";
    } catch {
      // The switch can still change the theme for this visit.
    }
    return "dark";
  }

  page.dataset.theme = readTheme();

  document.addEventListener("DOMContentLoaded", () => {
    const themeSwitch = document.querySelector(".theme-switch");
    const themeColor = document.querySelector('meta[name="theme-color"]');

    function showTheme(theme) {
      const light = theme === "light";
      page.dataset.theme = theme;
      themeSwitch.setAttribute("aria-checked", String(!light));
      themeColor.content = light ? "#fff8fb" : "#0b0b0b";

      // File previews may give every page a separate local storage area.
      if (localFile) {
        for (const link of document.querySelectorAll("[data-theme-link]")) {
          const destination = new URL(link.href);
          destination.searchParams.set("theme", theme);
          link.href = destination.href;
        }
      }
    }

    showTheme(page.dataset.theme);
    themeSwitch.hidden = false;
    themeSwitch.addEventListener("click", () => {
      const theme = page.dataset.theme === "light" ? "dark" : "light";
      showTheme(theme);
      try {
        localStorage.setItem(storageKey, theme);
      } catch {
        // Keep the theme active even when storage is unavailable.
      }

      if (localFile) {
        const address = new URL(window.location.href);
        address.searchParams.set("theme", theme);
        try {
          window.history.replaceState(window.history.state, "", address);
        } catch {
          // Links still carry the selected theme to the next preview page.
        }
      }
    });

    if (!localFile) {
      window.addEventListener("pageshow", (event) => {
        if (event.persisted) showTheme(readTheme());
      });
    }
  });
})();
