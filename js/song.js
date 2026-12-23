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
