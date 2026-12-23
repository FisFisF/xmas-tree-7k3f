// 《99》点唱机
// 播放源为网易云音乐官方外链地址（只引用官方外链，不在本站存放任何音频文件）
const SONG_SRC = 'https://music.163.com/song/media/outer/url?id=2741144144.mp3';
const FALLBACK = 'https://music.163.com/song?id=2741144144';

const btn = document.getElementById('songBtn');
const label = document.getElementById('songLabel');
const note = document.getElementById('songNote');
const panel = document.getElementById('songPanel');
const closeBtn = document.getElementById('songClose');
const audio = document.getElementById('songAudio');
const tip = document.getElementById('songTip');

let failed = false;
let hideTimer = 0;

// 自动播放时音量别太冲，上来就炸会吓到人
audio.volume = 0.55;

function showPanel(autoHide = true) {
  panel.hidden = false;
  clearTimeout(hideTimer);
  if (autoHide) hideTimer = setTimeout(() => { panel.hidden = true; }, 6500);
}

function paint(playing) {
  btn.classList.toggle('playing', playing);
  label.textContent = playing ? '暂停《99》' : '听《99》';
  note.textContent = playing ? '❚❚' : '♪';
}

async function toggle() {
  if (failed) {
    window.open(FALLBACK, '_blank', 'noopener');
    return;
  }
  if (audio.paused) {
    try {
      await audio.play();
      paint(true);
      showPanel();
    } catch (err) {
      if (err && err.name === 'NotAllowedError') {
        // 浏览器还没拿到用户手势，再点一次即可
        tip.style.display = 'block';
        tip.textContent = '再点一下就能播放 →';
        showPanel();
        return;
      }
      // 外链偶发失效时，降级为去官方页面听
      failed = true;
      tip.textContent = '这首歌暂时没能直接播放，点这里去网易云听 →';
      tip.setAttribute('href', FALLBACK);
      tip.style.display = 'block';
      window.open(FALLBACK, '_blank', 'noopener');
    }
  } else {
    audio.pause();
    paint(false);
  }
}

audio.addEventListener('play', () => paint(true));
audio.addEventListener('pause', () => paint(false));
audio.addEventListener('ended', () => paint(false));
audio.addEventListener('error', () => {
  if (audio.error) {
    failed = true;
    paint(false);
    panel.hidden = false;
    tip.style.display = 'block';
  }
});

btn?.addEventListener('click', (e) => {
  e.stopPropagation();
  toggle();
});

closeBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  panel.hidden = true;
});

document.addEventListener('click', (e) => {
  if (panel.hidden) return;
  if (panel.contains(e.target)) return;
  panel.hidden = true;
});

// ── 打开页面就自动播放 ────────────────────────────────
// 浏览器安全策略：没有用户手势时带声音的播放会被拦。
// 策略：进页面先尝试直接播；被拦了就埋伏一次性的“首次触摸”监听，
// 她只要碰一下屏幕（拖星星、点点按钮都算）音乐立刻接上。
let gestureArmed = false;

function startMusic(isAuto) {
  if (failed || !audio.paused) return;
  audio.play().then(() => {
    paint(true);
    btn.classList.remove('autoplay-wait');
    if (!isAuto) showPanel();
  }).catch((err) => {
    if (err && err.name === 'NotAllowedError') {
      armFirstGesture();
      return;
    }
    failed = true;
    paint(false);
    if (!isAuto) toggleFail();
  });
}

function armFirstGesture() {
  if (gestureArmed) return;
  gestureArmed = true;
  btn.classList.add('autoplay-wait');

  const onGesture = () => {
    disarm();
    if (failed || !audio.paused) return;
    audio.play().then(() => {
      paint(true);
      btn.classList.remove('autoplay-wait');
    }).catch(() => {});
  };
  const events = ['pointerdown', 'touchstart', 'click', 'keydown'];
  const disarm = () => events.forEach((t) => document.removeEventListener(t, onGesture, true));
  events.forEach((t) => document.addEventListener(t, onGesture, true));
}

function toggleFail() {
  tip.textContent = '这首歌暂时没能直接播放，点这里去网易云听 →';
  tip.setAttribute('href', FALLBACK);
  tip.style.display = 'block';
}

window.setTimeout(() => startMusic(true), 400);
