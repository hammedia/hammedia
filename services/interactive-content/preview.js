import { scenes } from "/examples/open-door-day-100/scenes.js?v=2";

const directory = "/examples/open-door-day-100/assets/";
const frames = [
  { file: "entry-storage.webp", alt: "수납장 옆 택배 상자 위에 장바구니를 내려놓는 서윤" },
  { file: "entry-seat.webp", alt: "우산과 열쇠를 둘 자리가 마련된 현관에서 신발을 신는 서윤" },
];
const group = document.querySelector("#sample-choices");
const buttons = [...group.querySelectorAll("button")];
const picture = document.querySelector("#sample-image");
const caption = document.querySelector("#sample-caption");
const result = document.querySelector("#sample-result");

for (const [index, button] of buttons.entries()) {
  button.addEventListener("click", () => {
    const frame = frames[index];
    buttons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    picture.src = directory + frame.file;
    picture.alt = frame.alt;
    caption.textContent = "입주 백일 · 현관";
    result.textContent = scenes[0].after[index];
    window.HAMPrivacy?.trackInteractive("preview_choice");
  });
}
group.hidden = false;

document.querySelectorAll("[data-interactive-action]").forEach((link) => {
  link.addEventListener("click", () => window.HAMPrivacy?.trackInteractive("inquiry_open"));
});
