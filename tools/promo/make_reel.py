#!/usr/bin/env python3
"""Build a story-led vertical reel (1080x1920, 30 fps) from real Decidian screen clips.
Usage: python3 make_reel.py spec.json out.mp4
spec = {"segments":[{"clip":"path.mp4","start":0,"dur":3,"crop":[x,y,w,h] (source px, optional),
                     "top":"Big *hook* line|second line", "bottom":"small caption", "zoom":true}],
        "end":{"title":"Beat the *bullwhip*.","cta":"Play free. Link in bio.","url":"rayon-stack.github.io/decidian-management-lab","dur":3.5}}
*word* = teal highlight, _word_ = gold highlight, | = new line. No em dashes."""
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1080, 1920, 30
BG = (7, 18, 40); TEAL = (25, 195, 178); GOLD = (245, 183, 46); INK = (233, 240, 251); MUTED = (169, 184, 208)
FB = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'; FX = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'; FM = '/usr/share/fonts/opentype/inter/Inter-Medium.otf'
def font(p, s):
    try: return ImageFont.truetype(p if os.path.exists(p) else FB, s)
    except Exception: return ImageFont.load_default()
def tokens(line):
    """Split a line into words; each word is a list of (text, colour) pieces. *x* teal, _x_ gold."""
    words, cur, piece, col = [], [], '', INK
    for ch in line:
        if ch in '*_':
            if piece: cur.append((piece, col)); piece = ''
            t = TEAL if ch == '*' else GOLD; col = INK if col == t else t
        elif ch == ' ':
            if piece: cur.append((piece, col)); piece = ''
            if cur: words.append(cur); cur = []
        else: piece += ch
    if piece: cur.append((piece, col))
    if cur: words.append(cur)
    return words
def wlen(d, f, word): return sum(d.textlength(t, font=f) for t, _ in word)
def wrap_runs(text, f, maxw, d):
    lines = []; sp = d.textlength(' ', font=f)
    for raw in text.split('|'):
        line, lw = [], 0
        for w in tokens(raw):
            ww = wlen(d, f, w)
            if line and lw + sp + ww > maxw: lines.append(line); line, lw = [], 0
            lw += (sp if line else 0) + ww; line.append(w)
        if line: lines.append(line)
    return lines
def text_block(text, size, maxw=940, fontp=FX, shadow=True):
    f = font(fontp, size); tmp = ImageDraw.Draw(Image.new('RGBA', (1, 1)))
    lines = wrap_runs(text, f, maxw, tmp); lh = int(size * 1.18)
    img = Image.new('RGBA', (W, lh * len(lines) + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    for li, line in enumerate(lines):
        sp = d.textlength(' ', font=f); tw = sum(wlen(d, f, w) for w in line) + sp * (len(line) - 1)
        x = (W - tw) / 2; y = 20 + li * lh
        for w in line:
            for t, c in w: d.text((x, y), t, font=f, fill=c + (255,)); x += d.textlength(t, font=f)
            x += sp
    if shadow:
        sh = img.split()[3].filter(ImageFilter.GaussianBlur(10)); base = Image.new('RGBA', img.size, (0, 0, 0, 0)); base.putalpha(sh.point(lambda a: int(a * .85)))
        img = Image.alpha_composite(base, img)
    return img
def background(path):
    img = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H; d.line([(0, y), (W, y)], fill=(int(7 + 6 * t), int(18 + 10 * (1 - t)), int(40 + 22 * t)))
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g = ImageDraw.Draw(glow)
    g.ellipse([-300, 1100, 700, 2100], fill=TEAL + (60,)); g.ellipse([500, -300, 1500, 700], fill=(90, 169, 255, 50))
    img = Image.alpha_composite(img.convert('RGBA'), glow.filter(ImageFilter.GaussianBlur(160))).convert('RGB')
    img.save(path)
def brandbar(path):
    img = Image.new('RGBA', (W, 150), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    d.rounded_rectangle([60, 40, 124, 104], 16, fill=TEAL); d.text((74, 52), 'DM', font=font(FX, 30), fill=BG)
    d.text((144, 44), 'Decidian Management Lab', font=font(FB, 34), fill=INK); d.text((144, 86), 'Free business simulations', font=font(FM, 24), fill=MUTED)
    img.save(path)
def endcard(path, e):
    background(path); img = Image.open(path).convert('RGBA')
    d = ImageDraw.Draw(img); d.rounded_rectangle([W // 2 - 90, 380, W // 2 + 90, 560], 44, fill=TEAL); f = font(FX, 84); tw = d.textlength('DM', font=f); d.text((W / 2 - tw / 2, 418), 'DM', font=f, fill=BG)
    t = text_block(e.get('title', ''), 104); img.alpha_composite(t, (0, 660))
    y = 660 + t.size[1] + 40
    btn = font(FX, 54); label = e.get('cta', 'Start free'); bw = d.textlength(label, font=btn) + 120
    d.rounded_rectangle([W / 2 - bw / 2, y, W / 2 + bw / 2, y + 130], 65, fill=TEAL); d.text((W / 2 - bw / 2 + 60, y + 34), label, font=btn, fill=BG)
    u = font(FM, 34); tw = d.textlength(e.get('url', ''), font=u); d.text((W / 2 - tw / 2, y + 190), e.get('url', ''), font=u, fill=MUTED)
    img.convert('RGB').save(path)
def sh(cmd): subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
def main(specp, out):
    spec = json.load(open(specp)); tmp = tempfile.mkdtemp(prefix='reel_')
    bg = os.path.join(tmp, 'bg.png'); background(bg); bar = os.path.join(tmp, 'bar.png'); brandbar(bar)
    parts = []
    for i, s in enumerate(spec['segments']):
        top = os.path.join(tmp, f't{i}.png'); text_block(s.get('top', ''), s.get('size', 88)).save(top)
        bot = os.path.join(tmp, f'b{i}.png'); text_block(s.get('bottom', ''), 48, fontp=FB).save(bot)
        dur = float(s['dur']); n = int(dur * FPS)
        crop = s.get('crop'); vf = f"crop={crop[2]}:{crop[3]}:{crop[0]}:{crop[1]}," if crop else ''
        boxw = s.get('boxw', 1000)
        z = "zoompan=z='min(1+0.10*on/%d,1.10)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=%dx%d:fps=%d," % (n, boxw, int(boxw * (crop[3] / crop[2] if crop else 16 / 9)), FPS) if s.get('zoom', True) else f"scale={boxw}:-2,"
        vy = s.get('y', 560)
        p = os.path.join(tmp, f'p{i}.mp4')
        fc = (f"[1:v]{vf}scale={boxw*2}:-2,{z}format=rgba,pad=iw+16:ih+16:8:8:color=0x19c3b2@0.55[v];"
              f"[0:v][v]overlay=(W-w)/2:{vy}:shortest=1[a];[a][2:v]overlay=0:{s.get('ty',150)}:enable='gte(t,0.15)'[b];[b][3:v]overlay=0:{min(vy+int(boxw*(crop[3]/crop[2] if crop else 9/16))+40,1560)}[c];[c][4:v]overlay=0:H-170,"
              f"fade=t=in:st=0:d=0.2,fade=t=out:st={dur-0.2}:d=0.2,format=yuv420p[o]")
        sh(['ffmpeg', '-y', '-loop', '1', '-t', str(dur), '-i', bg, '-ss', str(s.get('start', 0)), '-t', str(dur), '-i', s['clip'], '-loop', '1', '-t', str(dur), '-i', top,
            '-loop', '1', '-t', str(dur), '-i', bot, '-loop', '1', '-t', str(dur), '-i', bar, '-filter_complex', fc, '-map', '[o]', '-r', str(FPS), '-t', str(dur),
            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', p]); parts.append(p)
    e = spec.get('end')
    if e:
        ec = os.path.join(tmp, 'end.png'); endcard(ec, e); p = os.path.join(tmp, 'pend.mp4'); d = float(e.get('dur', 3.5))
        sh(['ffmpeg', '-y', '-loop', '1', '-t', str(d), '-i', ec, '-vf', f"zoompan=z='min(1+0.04*on/{int(d*FPS)},1.04)':d=1:s={W}x{H}:fps={FPS},fade=t=in:st=0:d=0.25,format=yuv420p", '-t', str(d), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', p]); parts.append(p)
    lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
    music = spec.get('music')
    cmd = ['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst]
    if music: cmd += ['-i', music, '-shortest', '-c:a', 'aac', '-b:a', '160k', '-af', 'afade=t=out:st=%s:d=1.2' % (sum(float(s['dur']) for s in spec['segments']) + float((e or {}).get('dur', 0)) - 1.2)]
    cmd += ['-c:v', 'copy', '-movflags', '+faststart', out]
    sh(cmd); print('reel', out)
if __name__ == '__main__': main(sys.argv[1], sys.argv[2])
