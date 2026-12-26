const controls = document.querySelector('.clip-options');
const choices = [...controls.querySelectorAll('button')];

function showClip(selected) {
  for (const choice of choices) {
    const active = choice === selected;
    const clip = document.getElementById(choice.getAttribute('aria-controls'));
    if (!active) {
      const player = clip.querySelector('video');
      player.pause();
      if (player.currentTime > 0) player.currentTime = 0;
    }
    clip.hidden = !active;
    choice.setAttribute('aria-pressed', String(active));
  }
}

for (const choice of choices) {
  choice.addEventListener('click', () => showClip(choice));
}

for (const view of document.querySelectorAll('.clip-player')) {
  const video = view.querySelector('video');
  const play = view.querySelector('.clip-play');
  play.addEventListener('click', async () => {
    try {
      await video.play();
      video.focus();
    } catch {
      video.focus();
    }
  });
  video.addEventListener('play', () => { play.hidden = true; });
  video.addEventListener('pause', () => { play.hidden = false; });
  play.hidden = false;
}

showClip(choices[0]);
controls.hidden = false;

const picker = document.querySelector('.footage-picker');
const quote = document.getElementById('editing-quote');
const advice = [...picker.querySelectorAll('[data-opening-advice]')];

function updateQuote(selected) {
  for (const item of advice) item.hidden = item.dataset.openingAdvice !== selected;
  const next = new URL(quote.href);
  if (selected) next.searchParams.set('opening', selected);
  else next.searchParams.delete('opening');
  quote.href = next;
}

picker.addEventListener('change', event => {
  if (event.target.name === 'opening') updateQuote(event.target.value);
});
updateQuote(picker.querySelector('input:checked')?.value);
picker.hidden = false;
