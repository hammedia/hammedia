import { afterArt, alternateArt, chapters, cover, fromShare, matchCount, maxRounds, scenes, sheets, toShare } from "./scenes.js?v=2";

const main = document.querySelector("#main");
const modal = document.querySelector("#modal");
const audio = document.querySelector("#music");
const soundButton = document.querySelector("#sound");
const notice = document.querySelector("#status");
const key = "open-door-day100";
const soundKey = key + "-sound";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let choices = [];
let index = 0;
let view = "home";
let musicOn = read(soundKey) === "on";
let typingFrame;
let modalOpener;
const effects = new Map();
const asset = (name) => `./assets/${name}`;
const shareParams = new URLSearchParams(location.hash.slice(1));
const legacyParams = new URLSearchParams(location.search);
const sceneTimers = new Set();
const pacing = {
  briefText: 170,
  questionText: 280,
  firstChoice: 90,
  secondChoice: 175,
  timeCard: 180,
  jumpReady: 1150,
  resultCut: 185,
  resultBadge: 100,
  resultText: 170,
  score: 230,
  letter: 15,
};

function atBeat(delay, callback) {
  if (reducedMotion.matches) {
    callback();
    return;
  }
  const timer = setTimeout(() => {
    sceneTimers.delete(timer);
    callback();
  }, delay);
  sceneTimers.add(timer);
}

function showOnBeat(element, delay) {
  if (!element) return;
  atBeat(delay, () => {
    element.dataset.ready = "true";
    if (element instanceof HTMLButtonElement) element.disabled = false;
  });
}

function read(name) {
  try { return localStorage.getItem(name); }
  catch { return null; }
}

function save(name, value) {
  try { localStorage.setItem(name, value); }
  catch { /* Playable when browser storage is unavailable. */ }
}

function clearDraft() {
  try { localStorage.removeItem(key); }
  catch { /* Playable when browser storage is unavailable. */ }
}

function draft() {
  try {
    const value = JSON.parse(read(key));
    const views = ["question", "jump", "result", "summary", "journal"];
    if (!value || !views.includes(value.view) || !Array.isArray(value.choices) ||
      value.choices.length > maxRounds || !value.choices.every((item) => item === 0 || item === 1) ||
      !Number.isInteger(value.index) || value.index < 0 || value.index >= maxRounds) return null;
    if (value.view === "question" ? value.index > value.choices.length : value.choices.length !== maxRounds) return null;
    return value;
  } catch {
    return null;
  }
}

function remember() {
  if (view !== "home" && view !== "brief") save(key, JSON.stringify({ choices, index, view }));
}

function syncAudioButton() {
  soundButton.textContent = musicOn ? "소리 끄기" : "소리 켜기";
  soundButton.setAttribute("aria-pressed", String(musicOn));
}

function syncMusic() {
  if (document.hidden || !musicOn || view === "jump") {
    audio.pause();
    return;
  }
  const theme = ["result", "summary", "journal"].includes(view) ? "after" : "before";
  if (audio.dataset.theme !== theme) {
    audio.src = asset(`music-${theme}.mp3`);
    audio.dataset.theme = theme;
    audio.volume = .58;
  }
  void audio.play().catch(() => {});
}

function sound(name) {
  if (!musicOn || document.hidden) return;
  if (!effects.has(name)) {
    const effect = new Audio(asset(`${name}.mp3`));
    effect.volume = .52;
    effects.set(name, effect);
  }
  const effect = effects.get(name);
  effect.currentTime = 0;
  void effect.play().catch(() => {});
}

function titleFocus() {
  window.scrollTo(0, 0);
  main.querySelector("h1")?.focus({ preventScroll: true });
}

function stage(next, html, focus = true) {
  cancelAnimationFrame(typingFrame);
  for (const timer of sceneTimers) clearTimeout(timer);
  sceneTimers.clear();
  view = next;
  main.dataset.view = view;
  main.removeAttribute("data-cutting");
  main.removeAttribute("aria-busy");
  main.innerHTML = html;
  if (focus) titleFocus();
  remember();
  syncMusic();
}

function reveal(delay) {
  if (reducedMotion.matches) return;
  const phrase = main.querySelector(".typed");
  if (!phrase) return;
  const chars = [...phrase.textContent];
  phrase.textContent = "";
  atBeat(delay, () => {
    const start = performance.now();
    function tick(now) {
      const length = Math.min(chars.length, 1 + Math.floor((now - start) / pacing.letter));
      phrase.textContent = chars.slice(0, length).join("");
      if (length < chars.length) typingFrame = requestAnimationFrame(tick);
    }
    typingFrame = requestAnimationFrame(tick);
  });
}

function typeLine(text) {
  return `<p class="story-text"><span class="type-reserve">${text}</span><span class="typed" aria-hidden="true">${text}</span></p>`;
}

function sheet(ref) {
  const [image, tile] = ref;
  return `<div class="art-window"><img class="sheet" draggable="false" alt="" src="${asset(`${sheets[image]}.webp`)}" style="--col:${tile % 2};--row:${Math.floor(tile / 2)}"></div>`;
}

function still(ref, caption, shift, match = true) {
  return `<figure class="poster" data-shift="${shift}" data-fit="${match ? "yes" : "no"}">
    ${sheet(ref)}
    <span class="frame-corner" aria-hidden="true"></span>
    <figcaption><span class="art-caption">${caption}</span><span class="plate-mark">${shift === "after" ? "입주 후" : "시공 전"}</span></figcaption>
  </figure>`;
}

function hero() {
  return `<figure class="poster hero">
    <img class="picture" alt="서윤과 민호가 새 집의 열린 문 앞에서 열쇠와 도면을 살핀다" src="${asset(`${cover}.webp`)}" fetchpriority="high">
    <span class="frame-corner" aria-hidden="true"></span>
    <figcaption><span class="art-caption">서윤과 민호의 집</span><span class="plate-mark">서울의 오래된 아파트</span></figcaption>
  </figure>`;
}

function prefetch() {
  for (const image of sheets.slice(0, 2)) {
    const preload = new Image();
    preload.src = asset(`${image}.webp`);
  }
}

function clearedAddress() {
  const current = new URL(location.href);
  if (new URLSearchParams(current.hash.slice(1)).has("room")) current.hash = "";
  current.searchParams.delete("room");
  if (current.href !== location.href) history.replaceState(null, "", current);
}

function home(focus = true) {
  const saved = draft();
  stage("home", `<section class="deck intro">
    <div class="cover-copy">
      <span class="chapter">집을 고치는 열 번의 선택</span>
      <h1 class="hero-title" tabindex="-1">문을 열고, <em>백일</em></h1>
      <p>서윤은 아버지 민호와 오래된 아파트를 고칩니다. 살아보면 달라질 열 가지를 함께 골라 보세요.</p>
      <div class="home-actions">
        <button class="primary" type="button" data-action="brief">집 안으로</button>
        ${saved ? '<button class="secondary" type="button" data-action="resume">이어서 하기</button>' : ""}
      </div>
      <small class="footnote">HAM MEDIA 체험 · 창작 이야기와 AI 생성 일러스트</small>
    </div>
    ${hero()}
  </section>`, focus);
}

function brief() {
  stage("brief", `<section class="deck">
    <div class="paper">
      <span class="chapter slate">시공을 앞둔 날</span>
      <h1 tabindex="-1">아빠, 여기서 같이 살아 볼까?</h1>
      <p class="speaker">서윤</p>
      ${typeLine("이사 갈 집의 열쇠를 받았어. 도면에는 거실도 주방도 다 있는데, 우리가 하루를 어떻게 보내는지는 아직 안 보여.")}
      <div class="home-actions">
        <button class="primary" type="button" data-action="start">첫 선택 시작하기</button>
        <button class="secondary" type="button" data-action="home">표지로</button>
      </div>
      <small class="legend">장면마다 두 가지 중 하나를 골라요. 열 번 고른 뒤 입주 백일의 일상을 엽니다.</small>
    </div>
    ${hero()}
  </section>`);
  reveal(pacing.briefText);
  atBeat(140, () => sound("paper"));
  prefetch();
}

function progress(after) {
  const value = after ? index + 1 : choices.length;
  return `<div class="progress-strip" aria-label="진행">
    <span>${after ? "입주 백일" : chapters[scenes[index].chapter]}</span>
    <div class="segments" aria-hidden="true">
      ${scenes.map((_, i) => `<i${i < value ? " data-done" : ""}${i === index ? " data-current" : ""}></i>`).join("")}
    </div>
    <span>${after ? "결과" : "선택"} ${index + 1} / ${maxRounds}</span>
  </div>`;
}

function question() {
  const scene = scenes[index];
  const speaker = index === 8 ? "민호가 짚은 것" : "서윤이 본 것";
  stage("question", `<section class="scene-view">
    <div class="deck">
      <div class="scene-heading">
        ${progress(false)}
        <span class="chapter">${scene.place}</span>
        <h1 tabindex="-1">${scene.title}</h1>
      </div>
      <div class="paper">
        <p class="speaker">${speaker}</p>
        ${typeLine(scene.setup)}
        <div class="choices">
          ${scene.options.map((choice, i) => `<button class="choice" type="button" data-beat disabled data-action="choose" data-value="${i}" aria-pressed="${choices[index] === i}"><span aria-hidden="true">${i + 1}</span><span>${choice}</span></button>`).join("")}
        </div>
        <div class="card-footer">
          <button class="secondary" type="button" data-action="previous">${index ? "이전 선택" : "이야기 처음으로"}</button>
          <span>결말은 열 장면 뒤에</span>
        </div>
      </div>
      ${still(scene.art, scene.place, "before")}
    </div>
  </section>`);
  reveal(pacing.questionText);
  main.querySelectorAll(".choice").forEach((choice, position) => {
    showOnBeat(choice, position === 0 ? pacing.firstChoice : pacing.secondChoice);
  });
}

function jump() {
  stage("jump", `<section class="jump">
    <div class="jump-art">${sheet([3, 5])}</div>
    <div class="jump-copy">
      <span class="chapter">서윤의 공사 수첩</span>
      <h1 tabindex="-1">고르기를 마쳤어요.</h1>
      <p class="jump-text">이제 이삿짐을 들이고 백일이 지난 집을 방문합니다.</p>
      <div class="home-actions">
        <button class="primary" type="button" data-action="reveal">백일 뒤 첫 장면 열기</button>
        <button class="secondary" type="button" data-action="last-choice">선택으로 돌아가기</button>
      </div>
    </div>
  </section>`);
}

function travel() {
  stage("jump", `<section class="jump transit">
    <div class="jump-art">${sheet([3, 5])}</div>
    <div class="jump-copy">
      <span class="chapter">이삿짐을 들이고 계절이 바뀌었습니다</span>
      <h1 tabindex="-1" data-beat>그로부터 백일</h1>
    </div>
  </section>`);
  showOnBeat(main.querySelector("h1"), pacing.timeCard);
  atBeat(24, () => sound("arrival"));
  atBeat(pacing.jumpReady, () => {
    index = 0;
    outcome();
  });
}

function nextResult(button) {
  if (index === maxRounds - 1) {
    summary();
    window.HAMPrivacy?.trackInteractive("story_finish");
    atBeat(pacing.score, () => sound("ending"));
    return;
  }
  button.disabled = true;
  main.dataset.cutting = "true";
  main.setAttribute("aria-busy", "true");
  atBeat(pacing.resultCut, () => {
    index++;
    outcome();
  });
}

function outcome() {
  const scene = scenes[index];
  const chosen = choices[index];
  const match = scene.fit === chosen;
  stage("result", `<section class="scene-view">
    <div class="deck">
      <div class="scene-heading">
        ${progress(true)}
        <span class="chapter">${scene.place} · 백일 뒤</span>
        <h1 tabindex="-1">${scene.title}</h1>
        <span class="win-tag" data-beat data-fit="${match ? "yes" : "no"}">${match ? "두 사람의 생활과 맞았어요" : "살아보고 조정했어요"}</span>
      </div>
      <div class="paper">
        <p class="your-choice">내 선택 · ${scene.options[chosen]}</p>
        <p class="speaker">서윤의 입주 수첩</p>
        ${typeLine(scene.after[chosen])}
        <div class="result-note"><button type="button" data-action="note">민호의 메모 펼치기</button></div>
        <div class="card-footer">
          <button class="secondary" type="button" data-action="previous-result">${index ? "이전 결과" : "백일 뒤 입구"}</button>
          <button class="primary" type="button" data-action="next-result">${index === maxRounds - 1 ? "우리 집 수첩 열기" : "다음 장면"}</button>
        </div>
      </div>
      ${still(match ? afterArt[index] : alternateArt[index], scene.place, "after", match)}
    </div>
  </section>`);
  showOnBeat(main.querySelector(".win-tag"), pacing.resultBadge);
  atBeat(pacing.resultBadge, () => sound("paper"));
  reveal(pacing.resultText);
}

function summary() {
  const total = matchCount(choices);
  const ending = total >= 8 ? "살아갈 자리가 생겼어요." : total >= 5 ? "살면서 조금씩 집이 됐어요." : "백일 뒤에 비로소 알게 됐어요.";
  stage("summary", `<section class="summary">
    <span class="chapter">서윤과 민호의 입주 수첩</span>
    <h1 tabindex="-1">${ending}</h1>
    <p class="summary-copy">두 사람이 살아가는 방식에 맞았던 선택은 ${total}개였어요. 각 장면의 백일 뒤 이야기를 다시 열 수 있어요.</p>
    <div class="production-invitation">
      <div>
        <h2>상담할 때 고객이 가장 자주 망설이는 선택은 무엇인가요?</h2>
        <p>식탁과 아일랜드, 수납과 동선처럼 고객이 고민하는 장면을 알려주세요. 고객이 직접 골라 보고 상담으로 이어지는 웹 체험을 함께 만듭니다.</p>
      </div>
      <div class="production-links">
        <a class="primary" href="/quote/?source=day100-ending#quote-request-form" data-interactive-inquiry>우리 고객을 위한 체험 만들기 <span aria-hidden="true">↗</span></a>
        <a class="production-more" href="/services/interactive-content/#interactive-use-title">체험형 콘텐츠 제작 범위 보기</a>
      </div>
    </div>
    <div class="summary-grid">
      ${still([3, 5], "백일째, 집에 불을 켜는 시간", "after")}
      <div class="paper">
        <h2>열 번의 선택</h2>
        <p class="score" data-beat>${total}<span> / ${maxRounds}</span></p>
        <ol class="report-list">
          ${scenes.map((scene, i) => `<li><button type="button" data-action="recap" data-value="${i}" aria-label="${scene.place} 결과 다시 보기"><span>${i + 1}. ${scene.place}</span><span>${choices[i] === scene.fit ? "맞았어요" : "조정했어요"} · 다시 보기</span></button></li>`).join("")}
        </ol>
        <p class="legend">점수는 이 이야기 속 두 사람의 생활에 어떻게 맞았는지를 보여 줍니다. 집과 사람이 달라지면 선택도 달라질 수 있어요.</p>
      </div>
    </div>
    <div class="home-actions">
      <button class="primary" type="button" data-action="journal">민호의 공사 수첩 읽기</button>
      <button class="secondary" type="button" data-action="share">내 결과 공유</button>
      <button class="secondary" type="button" data-action="restart">처음부터 다시</button>
    </div>

  </section>`);
  showOnBeat(main.querySelector(".score"), pacing.score);
}

function journal() {
  stage("journal", `<section class="journal">
    <span class="chapter">입주 전 다시 살펴볼 것</span>
    <h1 tabindex="-1">민호의 공사 수첩</h1>
    <p class="summary-copy">두 사람이 오가며 적어 둔 열 가지입니다. 크기와 설비, 환기 조건은 실제 집에서 전문가와 확인하세요.</p>
    <div class="journal-list">
      ${scenes.map((scene) => `<details><summary>${scene.place}</summary><p>${scene.note}</p></details>`).join("")}
    </div>
    <div class="home-actions">
      <button class="primary" type="button" data-action="summary">내 결과 돌아보기</button>
      <button class="secondary" type="button" data-action="restart">처음부터 다시</button>
    </div>
  </section>`);
}

function showModal(markup) {
  modalOpener = document.activeElement;
  modal.innerHTML = markup;
  if (!modal.open) modal.showModal();
}

function showNote(scene, selected = null) {
  const selectedText = selected === null ? "" : `<p class="your-choice">내 선택 · ${scene.options[selected]}</p><p>${scene.after[selected]}</p>`;
  showModal(`<h2 id="modal-title">${scene.place} · 민호의 메모</h2>
    ${selectedText}
    <p>${scene.note}</p>
    <div class="home-actions"><button type="button" class="primary" data-action="close">닫기</button></div>`);
  sound("paper");
}

function share() {
  const final = choices.length === maxRounds && ["summary", "journal"].includes(view);
  const base = new URL(location.href);
  base.search = "";
  base.hash = "";
  const url = final ? toShare(base, choices) : base.href;
  showModal(`<h2 id="modal-title">${final ? "내 결과 공유" : "체험 주소 공유"}</h2>
    <p>${final ? "이 주소를 열면 같은 백일 뒤 결과가 나옵니다." : "이 주소를 열면 체험 표지가 나옵니다."}</p>
    <label class="sr-only" for="share-url">공유 주소</label><input id="share-url" class="share-field" readonly>
    <p class="share-report" role="status"></p>
    <div class="home-actions">
      <button type="button" class="primary" data-action="copy">링크 복사</button>
      <button type="button" class="secondary" data-action="close">닫기</button>
    </div>`);
  modal.querySelector("input").value = url;
}

async function copy() {
  const input = modal.querySelector("input");
  const status = modal.querySelector(".share-report");
  try {
    await navigator.clipboard.writeText(input.value);
    status.textContent = "주소를 복사했어요.";
  } catch {
    input.focus();
    input.select();
    status.textContent = "선택된 주소를 직접 복사해 주세요.";
  }
}

function resume() {
  const saved = draft();
  if (!saved) return home();
  choices = saved.choices;
  index = saved.index;
  return ({ question, jump, result: outcome, summary, journal })[saved.view]();
}

function start() {
  choices = [];
  index = 0;
  clearedAddress();
  clearDraft();
  question();
  sound("choice");
}

function choose(value) {
  if (view !== "question") return;
  choices[index] = value;
  if (index === maxRounds - 1) {
    for (const name of sheets.slice(2)) {
      const frame = new Image();
      frame.src = asset(`${name}.webp`);
    }
    jump();
  } else {
    index++;
    question();
    sound("choice");
  }
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action } = button.dataset;
  const value = Number(button.dataset.value);

  switch (action) {
    case "sound":
      musicOn = !musicOn;
      save(soundKey, musicOn ? "on" : "off");
      syncAudioButton();
      syncMusic();
      if (!musicOn) for (const effect of effects.values()) effect.pause();
      else sound("choice");
      break;
    case "home": clearedAddress(); home(); break;
    case "brief": brief(); break;
    case "start":
      start();
      window.HAMPrivacy?.trackInteractive("story_start");
      break;
    case "resume": resume(); break;
    case "choose": choose(value); break;
    case "previous":
      if (index === 0) brief();
      else { index--; question(); }
      break;
    case "last-choice": index = maxRounds - 1; question(); break;
    case "reveal": travel(); break;
    case "previous-result":
      if (index === 0) jump();
      else { index--; outcome(); }
      break;
    case "next-result": nextResult(button); break;
    case "note": showNote(scenes[index]); break;
    case "recap": showNote(scenes[value], choices[value]); break;
    case "journal": journal(); break;
    case "summary": summary(); break;
    case "share": share(); break;
    case "copy": void copy(); break;
    case "close": modal.close(); break;
    case "restart":
      showModal(`<h2 id="modal-title">처음부터 시작할까요?</h2><p>이 기기에 저장된 열 가지 선택이 지워집니다.</p>
        <div class="home-actions"><button class="primary" type="button" data-action="restart-confirm">다시 시작</button><button type="button" class="secondary" data-action="close">이어 보기</button></div>`);
      break;
    case "restart-confirm":
      modalOpener = null;
      modal.close();
      start();
      break;
  }
});

document.addEventListener("keydown", (event) => {
  if (modal.open || view !== "question" || event.ctrlKey || event.altKey || event.metaKey ||
      event.repeat || !["1", "2"].includes(event.key)) return;
  const value = Number(event.key) - 1;
  if (main.querySelector(`.choice[data-value="${value}"]`)?.disabled) return;
  event.preventDefault();
  choose(value);
});

modal.addEventListener("close", () => {
  if (modalOpener?.isConnected) modalOpener.focus();
  modalOpener = null;
});
document.addEventListener("visibilitychange", syncMusic);
main.addEventListener("click", (event) => {
  if (event.target.closest("[data-interactive-inquiry]")) {
    window.HAMPrivacy?.trackInteractive("inquiry_open");
  }
});

syncAudioButton();
const shared = fromShare(shareParams) ?? fromShare(legacyParams);
if (shared) {
  choices = shared;
  summary();
} else {
  if (shareParams.has("room") || legacyParams.has("room")) {
    clearedAddress();
    notice.textContent = "이 결과 주소를 열 수 없어 시작 화면을 보여 드려요.";
  }
  home(false);
}
