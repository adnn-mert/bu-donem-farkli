"""Shared by shot.py and render.py: a tiny local server for the film page and a GPU Chrome to draw it."""
import json, re, threading, http.server, functools, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding='utf-8')

def timeline():
    src = (ROOT / 'film/timeline.js').read_text(encoding='utf-8')
    tl = json.loads(re.search(r'/\*JSON\*/(.*?)/\*END\*/', src, re.S).group(1)); t = 0
    for s in tl['scenes']:
        s['t0'] = t; t += s['bars'] * 60 / tl['bpm'] * 4; s['t1'] = t
    tl['total'] = t
    return tl

def serve(on_frame=None):
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
        def do_POST(self):
            data = self.rfile.read(int(self.headers['Content-Length'])); on_frame(self.path.strip('/'), data)
            self.send_response(204); self.end_headers()
    class Srv(http.server.ThreadingHTTPServer): request_queue_size = 256   # several pages ask for ~20 files at once
    srv = Srv(('127.0.0.1', 0), functools.partial(H, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_port}'

def browser(pw):
    return pw.chromium.launch(channel='chrome', headless=True, args=['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-background-timer-throttling'])

def page(br, base, w):
    pg = br.new_page(viewport={'width': 640, 'height': 360}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and '404' not in m.text else None)
    want = [s['id'] for s in timeline()['scenes']]
    for k in range(4):   # never draw with a missing file
        errs.clear(); pg.goto(f'{base}/film/index.html?tool=1&w={w}', wait_until='load')
        miss = pg.evaluate("w=>typeof CHALK==='undefined'||!CHALK.film?['engine']:w.filter(s=>!CHALK.film.scenes[s])", want)
        if not miss and not errs: break
    if miss: print('! missing scenes:', miss)
    pg.errs = errs
    return pg
