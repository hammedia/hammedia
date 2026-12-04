const figures = [...document.querySelectorAll('figure')];
const videos = figures.map(figure => figure.querySelector('video'));
const sources = videos.map(video => video.getAttribute('src'));
const selector = document.querySelector('#selector');
const play = document.querySelector('#play');
const time = document.querySelector('#time');
const seconds = document.querySelector('#seconds');
const narrow = matchMedia('(max-width: 760px)');
let selected = 0, progress = 0, playing = false, frame = 0, ticket = 0;

const buttons = figures.map((figure, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = figure.dataset.label;
  button.addEventListener('click', () => {
    const resume = playing;
    pause();
    selected = i;
    layout();
    seek(progress);
    if (resume) start();
  });
  selector.append(button);
  return button;
});

function layout() {
  selector.hidden = !narrow.matches;
  figures.forEach((figure,i) => {
    figure.hidden = narrow.matches && i !== selected;
    const video = videos[i];
    if (figure.hidden && video.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    } else if (!figure.hidden && !video.hasAttribute('src')) {
      video.src = sources[i];
      video.load();
    }
    buttons[i].setAttribute('aria-pressed',String(i === selected));
  });
}
function activeVideos() { return narrow.matches ? [videos[selected]] : videos; }
function label() {
  play.textContent = playing ? '멈추기' : narrow.matches ? '재생' : '함께 재생';
  const duration = videos[selected].duration;
  seconds.textContent = (Number.isFinite(duration) ? progress * duration : 0).toFixed(1)+'초';
  time.value = Math.round(progress * 1000);
}
function seek(value) {
  progress = Math.min(1,Math.max(0,value));
  activeVideos().forEach(video => {
    if (Number.isFinite(video.duration)) video.currentTime = progress * video.duration;
  });
  label();
}
function pause() {
  const main = videos[selected];
  if (playing && Number.isFinite(main.duration)) progress = Math.min(1,main.currentTime/main.duration);
  ticket++;
  playing = false;
  cancelAnimationFrame(frame);
  videos.forEach(video => video.pause());
  label();
}
function tick() {
  if (!playing) return;
  const main = videos[selected];
  if (main.duration) progress = Math.min(1,main.currentTime/main.duration);
  for (const other of activeVideos()) {
    if (other !== main && other.duration && Math.abs(other.currentTime-progress*other.duration)>.15) other.currentTime=progress*other.duration;
  }
  label();
  if (main.ended || progress >= .999) { pause(); return; }
  frame = requestAnimationFrame(tick);
}
async function start() {
  const request = ++ticket;
  if (progress >= .985) seek(0);
  playing=true;
  label();
  const attempts = await Promise.allSettled(activeVideos().map(video=>video.play()));
  if (!playing || request !== ticket) return;
  if (attempts.some(result=>result.status==='rejected')) {
    pause();
    activeVideos().forEach(video=>{video.controls=true;});
    return;
  }
  cancelAnimationFrame(frame);
  tick();
}
videos.forEach(video => {
  video.controls = false;
  video.addEventListener('loadedmetadata', () => {
    if (Number.isFinite(video.duration) && progress > 0 && activeVideos().includes(video)) video.currentTime = progress * video.duration;
    label();
  });
});
time.addEventListener('input',()=>{const value=Number(time.value)/1000; pause(); seek(value);});
document.querySelector('#look').addEventListener('click',()=>{pause();seek(.53);});
play.addEventListener('click',()=>{ if(playing) pause(); else start(); });
narrow.addEventListener('change',()=>{pause();layout();seek(progress);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
document.querySelector('#transport').hidden=false;
layout();label();
