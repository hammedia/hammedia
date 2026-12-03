(() => {
  const entry = document.querySelector("[data-worlds-entry]");
  if (!entry) return;

  const portal = entry.querySelector("[data-worlds-portal]");
  const door = entry.querySelector("[data-worlds-toggle]");
  const inside = entry.querySelector("#worlds-inside");
  const close = entry.querySelector("[data-worlds-close]");
  const caption = entry.querySelector("[data-worlds-caption]");
  const exterior = entry.querySelector(".worlds-exterior");

  if (!portal || !door || !inside || !close) return;

  const isOpen = () => door.getAttribute("aria-expanded") === "true";

  function setOpen(open) {
    entry.classList.toggle("is-open", open);
    door.tabIndex = open ? -1 : 0;
    door.setAttribute("aria-expanded", String(open));
    door.setAttribute("aria-label", open ? "노란 문 닫기" : "노란 문 열기");
    inside.setAttribute("aria-hidden", String(!open));
    inside.toggleAttribute("inert", !open);
    if (exterior) exterior.setAttribute("aria-hidden", String(open));
    if (caption) {
      caption.textContent = open
        ? "어서 오세요. 마음 가는 이야기 곁에 잠시 머물다 가셔도 좋아요."
        : "문을 열면 안쪽 풍경과 다음 길이 보여요.";
    }
    if (open) {
      const firstJourney = inside.querySelector(".worlds-journey");
      if (firstJourney) firstJourney.focus();
    } else {
      door.focus();
    }
  }

  door.addEventListener("click", () => setOpen(!isOpen()));
  close.addEventListener("click", () => setOpen(false));
  entry.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) setOpen(false);
  });
})();
