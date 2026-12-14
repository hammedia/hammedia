document.addEventListener("click", (event) => {
  const link = event.target.closest?.("a[data-study-chapter]");
  if (!link || !document.querySelector("script[data-ham-analytics]")) return;
  if (typeof window.gtag !== "function" || window.gtag.hamPlaceholder ||
      window["ga-disable-G-TEBKMGWPQS"]) return;
  window.gtag("event", "study_chapter_click", {
    transport_type: "beacon",
    study_id: "shared-experience-001",
    language: document.documentElement.lang,
    source_page: location.pathname,
  });
});
