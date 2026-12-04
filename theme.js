const savedTheme = localStorage.getItem("tek-dai-theme");

if (savedTheme === "light" || savedTheme === "dark") {
  document.documentElement.dataset.theme = savedTheme;
}

document.addEventListener("DOMContentLoaded", () => {
  const options = document.querySelectorAll(".theme-option");
  if (!options.length) return;

  function updateOptions() {
    const activeTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    options.forEach((option) => {
      option.setAttribute("aria-pressed", String(option.dataset.themeChoice === activeTheme));
    });
  }

  options.forEach((option) => {
    option.addEventListener("click", () => {
      const selectedTheme = option.dataset.themeChoice;
      document.documentElement.dataset.theme = selectedTheme;
      localStorage.setItem("tek-dai-theme", selectedTheme);
      updateOptions();
    });
  });

  updateOptions();
});
