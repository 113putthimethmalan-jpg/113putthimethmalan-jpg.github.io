const C = window.SITE_CONFIG;
const $ = id => document.getElementById(id);
const r = document.documentElement.style;
const T = C.theme;
r.setProperty('--pink', T.pink); r.setProperty('--purple', T.purple); r.setProperty('--blue', T.blue);
r.setProperty('--bgTop', T.bgTop); r.setProperty('--bgBottom', T.bgBottom); r.setProperty('--text', T.text);

if (C.background) r.setProperty('--bgImg', `url("${C.background}")`);
document.title = C.name;
$('name').textContent = C.name;
$('bio').textContent = C.bio;
$('status').textContent = C.status;
$('avatar').src = C.avatar;
$('song').textContent = C.music.title;
$('artist').textContent = C.music.artist;
C.tags.forEach(t => { const s = document.createElement('span'); s.textContent = t; $('tags').append(s); });

const ICONS = {
  discord: '<path d="M8 9h.01M16 9h.01M7 5c-2 .6-3.5 1.6-4.5 3C1.5 12 1.8 16 3 19c1.4 1 3 1.600 4.500 1.800L8.500 19c-.6-.2-1.200-.5-1.800-1M17 5c2 .6 3.500 1.600 4.500 3 1 4 .7 8-.5 11-1.400 1-3 1.600-4.500 1.800L15.500 19c.6-.2 1.200-.5 1.800-1M8 17c2.600 1 5.400 1 8 0M7 5c3.300-1 6.700-1 10 0"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.500 6.500h.01"/>',
  youtube: '<circle cx="12" cy="12" r="9"/><path d="M10 8.500l5 3.500-5 3.500z"/>',
  tiktok: '<path d="M14 3v11.500a3.500 3.500 0 1 1-3.500-3.500M14 3c.4 2.500 2 4 4.500 4.200"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>'
};
C.links.forEach(l => {
  const a = document.createElement('a');
  a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
  a.dataset.icon = l.icon || 'link';
  a.innerHTML = `<span></span><svg viewBox="0 0 24 24">${ICONS[l.icon] || ICONS.link}</svg>`;
  a.firstChild.textContent = l.label;
  $('links').append(a);
});

// Stars
const small = innerWidth < 600;
for (let i = 0; i < (small ? 40 : 80); i++) {
  const s = document.createElement('i');
  s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*70}%;animation-delay:${Math.random()*3}s;animation-duration:${2+Math.random()*3}s`;
  $('stars').append(s);
}

// Petals
const cv = $('petals'), cx = cv.getContext('2d');
let W, H, petals = [];
function size() { W = cv.width = innerWidth; H = cv.height = innerHeight; }
addEventListener('resize', size); size();
const N = small ? 18 : 40;
const mk = init => ({
  x: Math.random()*W, y: init ? Math.random()*H : -20,
  s: 6 + Math.random()*8, vy: .5 + Math.random()*1, vx: .3 + Math.random()*.6,
  a: Math.random()*6.28, va: (Math.random()-.5)*.04, sw: Math.random()*6.28,
  c: Math.random() > .5 ? 'rgba(255,183,213,.85)' : 'rgba(255,214,230,.8)'
});
for (let i = 0; i < N; i++) petals.push(mk(true));
(function loop() {
  cx.clearRect(0, 0, W, H);
  petals.forEach((p, i) => {
    p.sw += .02; p.x += p.vx + Math.sin(p.sw)*.5; p.y += p.vy; p.a += p.va;
    if (p.y > H + 20 || p.x > W + 20) petals[i] = mk(false);
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
    cx.beginPath(); cx.moveTo(0, -p.s);
    cx.bezierCurveTo(p.s, -p.s*.6, p.s*.8, p.s*.6, 0, p.s*.5);
    cx.bezierCurveTo(-p.s*.8, p.s*.6, -p.s, -p.s*.6, 0, -p.s);
    cx.fill(); cx.restore();
  });
  requestAnimationFrame(loop);
})();

// Music (YouTube IFrame API, plays only after click)
let yt, ready = false, playing = false;
window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player('player-box', {
    height: '1', width: '1', videoId: C.music.youtubeId,
    playerVars: { playsinline: 1, controls: 0, rel: 0, loop: 1, playlist: C.music.youtubeId },
    events: {
      onReady: () => { ready = true; },
      onStateChange: e => {
        playing = e.data === YT.PlayerState.PLAYING;
        $('play').textContent = playing ? '❚❚' : '▶';
      }
    }
  });
};
$('play').addEventListener('click', () => {
  if (!ready) return;
  playing ? yt.pauseVideo() : yt.playVideo();
});
setInterval(() => {
  if (ready && playing) {
    const d = yt.getDuration();
    if (d) $('fill').style.width = (yt.getCurrentTime() / d * 100) + '%';
  }
}, 500);
