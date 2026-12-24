"""Packs the whole film into one index.html that opens with a double click: scripts and sound inside, no internet needed."""
import base64, re, subprocess, imageio_ffmpeg
from common import *
snd = ROOT / 'out/pack.m4a'
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', str(ROOT / 'audio/out/mix.wav'), '-af', 'volume=-1.6dB', '-c:a', 'aac', '-aac_tns', '0', '-aac_pns', '0', '-aac_is', '0', '-b:a', '160k', str(snd)], check=True)
files = ['timeline', 'pen', 'engine', 'actor', 'props'] + ['scenes/' + s['id'] for s in timeline()['scenes']]
js = '\n'.join(f'// ---- {f}.js\n' + (ROOT / f'film/{f}.js').read_text(encoding='utf-8') for f in files); assert '</script' not in js
page = '''<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bu Dönem Farklı</title>
<style>html,body{margin:0;height:100%;background:#070908;display:grid;place-items:center;overflow:hidden}canvas{width:min(100vw,177.78vh);height:auto;cursor:pointer}
#h{position:fixed;bottom:7vh;padding:.7em 1.4em;border-radius:2em;background:#000a;color:#f0ecdf;font:18px system-ui,sans-serif;pointer-events:none;transition:opacity .4s}</style></head>
<body><canvas id="c"></canvas><div id="h">başlatmak için tıkla · boşluk: durdur · oklar: sar · F: tam ekran</div>
<script>
@@JS@@
</script>
<script>
CHALK.film.init(document.getElementById('c'), 1280, 720);
const a = new Audio('data:audio/mp4;base64,@@SND@@'), h = document.getElementById('h');
const go = () => a.paused ? a.play() : a.pause();
a.onplay = () => h.style.opacity = 0; a.onpause = () => h.style.opacity = 1;
onclick = go; onkeydown = e => { if (e.key === ' ') { e.preventDefault(); go(); } const d = { ArrowRight: 5, ArrowLeft: -5 }[e.key]; if (d) a.currentTime = Math.max(0, Math.min(TIMELINE.total - .1, a.currentTime + d)); if (e.key.toLowerCase() === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); };
(function draw() { CHALK.film.renderAt(a.paused && a.currentTime === 0 ? 4.9 : Math.min(a.currentTime, TIMELINE.total - .01)); requestAnimationFrame(draw); })();
</script></body></html>
'''
out = ROOT / 'index.html'
out.write_text(page.replace('@@JS@@', js).replace('@@SND@@', base64.b64encode(snd.read_bytes()).decode()), encoding='utf-8', newline='\n'); snd.unlink()
print(out, f'{out.stat().st_size / 1e6:.1f} MB')
