# Contact sheet per scene: one frame every 0.5 s from the usable start, labelled with seconds into the usable part.
import json, subprocess, sys
from PIL import Image, ImageDraw
import os; FF = os.path.abspath('node_modules/ffmpeg-static/ffmpeg.exe')
for sc in sys.argv[1:]:
    m = json.load(open(f'out/tmp/scene-{sc}.json')); n = int(m['dur'] / 0.5) + 1
    tiles = []
    for k in range(n):
        t = m['t0'] + k * 0.5
        p = f'out/tmp/_s.jpg'
        subprocess.run([FF, '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', f'out/tmp/scene-{sc}.mp4', '-frames:v', '1', '-vf', 'scale=480:-1', p])
        im = Image.open(p).copy(); ImageDraw.Draw(im).rectangle([0, 0, 60, 24], fill='black'); ImageDraw.Draw(im).text((4, 4), f'{k*0.5:.1f}', fill='yellow'); tiles.append(im)
    cols = 6; rows = (len(tiles) + cols - 1) // cols
    S = Image.new('RGB', (480 * cols, 270 * rows), 'gray')
    for i, im in enumerate(tiles): S.paste(im, ((i % cols) * 480, (i // cols) * 270))
    S.save(f'out/tmp/sheet8-{sc}.jpg', quality=80)
