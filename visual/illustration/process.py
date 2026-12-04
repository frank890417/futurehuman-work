#!/usr/bin/env python3
"""職業插圖處理：Gemini 生的白底原圖 → 網站用的透明背景淺色版＋深色版（WebP，800 與 400 兩種寬）。

用法：
  python3 visual/illustration/process.py <原圖.jpg> <代號>      處理一張（原圖會另存一份 1024 寬的到 source/）
  python3 visual/illustration/process.py --all                  用 source/ 裡的原圖全部重做
  python3 visual/illustration/process.py --scene <原圖> <名字>  職業頁的場景圖（3:2 橫幅）或小插圖（原圖是方的就出方的），
                                                                出到 public/illustrations/scenes/，原圖留在 source/scenes/
  python3 visual/illustration/process.py --scene-all            用 source/scenes/ 裡的原圖全部重做
  python3 visual/illustration/process.py --ui <零件圖>          繪本小零件（四格：蠟筆色塊、外框、波浪線、圓圈，黑色畫在白底）
                                                                → public/illustrations/ui/，色塊、線、圈是遮罩（CSS 上色），外框出深淺兩色
需要：Python 3.9+、numpy、Pillow（pip install numpy pillow）

做法（規範見 SPEC.md「處理」一節）：
1. 置中：找出畫的範圍，等比縮放進畫布中央的 86% 方框，每張圖的大小與留白一致。
2. 透明：對背景色做 unmix（同 GIMP 的 color-to-alpha），白底變透明，蠟筆的顆粒與半透明都保留。
3. 淺色版：unmix 的結果直接輸出。
4. 深色版：中性的墨（黑、灰，看飽和度判斷）換成淺墨 #e3ebe7；有彩度的蠟筆保留顏色、稍微提亮並加不透明度，在深底上不發灰。
5. 分享圖：另存一張 480 寬的深色版 PNG 到 og/（分享圖的底是深色，resvg 讀不了 WebP）。
"""
import os, sys, json
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SOURCE = os.path.join(HERE, 'source')
OUT = os.path.join(ROOT, 'public', 'illustrations', 'jobs')
OG = os.path.join(HERE, 'og')     # 分享圖用的深色 PNG（resvg 讀不了 WebP），不上網站，scripts/og-images.mjs 讀
OG_SIZE = 480
SIZES = (800, 400)
FILL = 0.86                      # 畫的範圍占畫布的比例（長邊）
INK_DARK = np.array([0xe3, 0xeb, 0xe7], np.float32) / 255   # 深色模式的淺墨＝網站的 --ink（深色）
QUALITY = 80


def load_square(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    s = min(w, h)
    return im.crop(((w - s) // 2, (h - s) // 2, (w - s) // 2 + s, (h - s) // 2 + s))


def background(a):
    b = max(4, a.shape[0] // 33)
    border = np.concatenate([a[:b].reshape(-1, 3), a[-b:].reshape(-1, 3), a[:, :b].reshape(-1, 3), a[:, -b:].reshape(-1, 3)])
    return np.median(border, axis=0)


def unmix(a, bg):
    alpha = np.clip(np.max((bg - a) / np.maximum(bg, 1e-3), axis=2), 0, 1)
    alpha = np.clip((alpha - 0.04) / 0.96, 0, 1)              # 吃掉紙紋與 JPEG 雜點
    color = np.clip((a - (1 - alpha[..., None]) * bg) / np.maximum(alpha[..., None], 1e-3), 0, 1)
    return color, alpha


def normalize(im, ratio=1.0, fill=FILL):
    """裁到畫的範圍，等比放進畫布中央 fill 的框（畫布寬高比 ratio，方圖是 1），四周補背景色。"""
    a = np.asarray(im).astype(np.float32) / 255
    bg = background(a)
    _, alpha = unmix(a, bg)
    ys, xs = np.where(alpha > 0.12)
    if len(xs) == 0:
        raise SystemExit('整張圖都是背景，沒有畫東西')
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    W = im.size[0]
    H = round(W / ratio)
    crop = im.crop((x0, y0, x1, y1))
    k = fill * min(W / (x1 - x0), H / (y1 - y0))
    crop = crop.resize((max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))), Image.LANCZOS)
    canvas = Image.new('RGB', (W, H), tuple(int(round(c * 255)) for c in bg))
    canvas.paste(crop, ((W - crop.size[0]) // 2, (H - crop.size[1]) // 2))
    return canvas


def variants(im, size):
    wh = size if isinstance(size, tuple) else (size, size)
    a = np.asarray(im.resize(wh, Image.LANCZOS)).astype(np.float32) / 255
    bg = background(a)
    color, alpha = unmix(a, bg)
    mx, mn = color.max(axis=2), color.min(axis=2)
    sat = (mx - mn) / np.maximum(mx, 1e-3)
    neutral = np.clip((0.42 - sat) / 0.17, 0, 1)             # 1＝墨，0＝有彩度（孔版的深綠疊色很暗但飽和，不是墨）
    neutral = np.maximum(neutral, np.clip((0.10 - mx) / 0.06, 0, 1))
    lift = (1 - neutral)[..., None]
    dark = color * lift + INK_DARK * neutral[..., None]
    dark = np.clip(dark + lift * (1 - dark) * 0.12, 0, 1)
    alpha_dark = alpha * neutral + np.clip(alpha * 1.35, 0, 1) * (1 - neutral)
    return (color, alpha), (dark, alpha_dark)


def save(rgb, alpha, path):
    px = (np.dstack([rgb, alpha]) * 255).round().astype(np.uint8)
    Image.fromarray(px).save(path, 'WEBP', quality=QUALITY, method=6, alpha_quality=90)
    return os.path.getsize(path)


def process(slug, src=None):
    os.makedirs(SOURCE, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    keep = os.path.join(SOURCE, f'{slug}.jpg')
    if src:                                                  # 新的原圖：留一份 1024 寬在 source/，之後可以重做
        load_square(src).resize((1024, 1024), Image.LANCZOS).save(keep, 'JPEG', quality=90)
    im = normalize(load_square(keep).resize((1024, 1024), Image.LANCZOS))
    sizes = {}
    for size in SIZES:
        (lc, la), (dc, da) = variants(im, size)
        suffix = '' if size == SIZES[0] else f'.{size}'
        sizes[f'light{suffix}'] = save(lc, la, os.path.join(OUT, f'{slug}.light{suffix}.webp'))
        sizes[f'dark{suffix}'] = save(dc, da, os.path.join(OUT, f'{slug}.dark{suffix}.webp'))
    os.makedirs(OG, exist_ok=True)
    _, (dc, da) = variants(im, OG_SIZE)
    og = os.path.join(OG, f'{slug}.png')
    ogim = Image.fromarray((np.dstack([dc, da]) * 255).round().astype(np.uint8))
    ogim.quantize(256, method=Image.Quantize.FASTOCTREE).save(og, 'PNG', optimize=True)   # 256 色就夠分享圖用，檔案小三到四倍
    sizes['og'] = os.path.getsize(og)
    print(json.dumps({'slug': slug, 'kb': {k: round(v / 1024, 1) for k, v in sizes.items()}}, ensure_ascii=False))


SCENE_SRC = os.path.join(SOURCE, 'scenes')
SCENE_OUT = os.path.join(ROOT, 'public', 'illustrations', 'scenes')
UI_OUT = os.path.join(ROOT, 'public', 'illustrations', 'ui')
SCENE_RATIO = 3 / 2
SCENE_FILL = 0.94                 # 場景圖本來就是整幅畫面，留白少一點


def process_scene(name, src=None):
    """場景圖（橫幅 3:2，1200 與 600 寬）或小插圖（方圖，600 與 300 寬）。原圖整張留在 source/scenes/。"""
    os.makedirs(SCENE_SRC, exist_ok=True)
    os.makedirs(SCENE_OUT, exist_ok=True)
    keep = os.path.join(SCENE_SRC, f'{name}.jpg')
    if src:
        Image.open(src).convert('RGB').save(keep, 'JPEG', quality=92)
    im = Image.open(keep).convert('RGB')
    w, h = im.size
    wide = w / h > 1.2
    ratio = SCENE_RATIO if wide else 1.0
    if not wide:
        im = load_square(keep)
    im = normalize(im, ratio, SCENE_FILL if wide else FILL)
    sizes = {}
    for i, W in enumerate((1200, 600) if wide else (600, 300)):
        H = round(W / ratio)
        (lc, la), (dc, da) = variants(im, (W, H))
        suffix = '' if i == 0 else f'.{W}'
        sizes[f'light{suffix}'] = save(lc, la, os.path.join(SCENE_OUT, f'{name}.light{suffix}.webp'))
        sizes[f'dark{suffix}'] = save(dc, da, os.path.join(SCENE_OUT, f'{name}.dark{suffix}.webp'))
    print(json.dumps({'scene': name, 'wide': wide, 'kb': {k: round(v / 1024, 1) for k, v in sizes.items()}}, ensure_ascii=False))


INK_LIGHT = np.array([0x13, 0x20, 0x1d], np.float32) / 255  # 淺色模式的 --ink
UI_PARTS = ('crayon', 'frame', 'wave', 'circle')            # 四格的順序：左上、右上、左下、右下


def process_ui(sheet):
    """繪本小零件：一張 2×2 的零件圖切成四個。黑白圖，透明度＝墨有多黑。
    蠟筆色塊、波浪線、圓圈存成黑色遮罩（CSS mask-image 上任何顏色，深淺模式都用同一張）；
    外框給 border-image 用（Firefox 不支援 mask-border），所以出兩張：淺色模式的墨、深色模式的淺墨。"""
    os.makedirs(UI_OUT, exist_ok=True)
    im = Image.open(sheet).convert('RGB')
    a = np.asarray(im).astype(np.float32) / 255
    bg = background(a)
    alpha = np.clip(np.max((bg - a) / np.maximum(bg, 1e-3), axis=2), 0, 1)
    alpha = np.clip((alpha - 0.06) / 0.94, 0, 1)
    H, W = alpha.shape
    out = {}
    for i, name in enumerate(UI_PARTS):
        qy, qx = divmod(i, 2)
        q = alpha[qy * H // 2:(qy + 1) * H // 2, qx * W // 2:(qx + 1) * W // 2]
        ys, xs = np.where(q > 0.1)
        pad = 6
        y0, y1 = max(0, ys.min() - pad), min(q.shape[0], ys.max() + 1 + pad)
        x0, x1 = max(0, xs.min() - pad), min(q.shape[1], xs.max() + 1 + pad)
        q = q[y0:y1, x0:x1]
        inks = {'': np.zeros(3, np.float32)} if name != 'frame' else {'.light': INK_LIGHT, '.dark': INK_DARK}
        for suffix, ink in inks.items():
            rgb = np.broadcast_to(ink, q.shape + (3,))
            p = os.path.join(UI_OUT, f'{name}{suffix}.webp')
            out[f'{name}{suffix}'] = {'size': [int(q.shape[1]), int(q.shape[0])], 'kb': round(save(rgb, q, p) / 1024, 1)}
    print(json.dumps(out, ensure_ascii=False))


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--scene'] and len(args) == 3:
        process_scene(args[2], args[1])
    elif args == ['--scene-all']:
        for f in sorted(os.listdir(SCENE_SRC)):
            if f.endswith('.jpg'):
                process_scene(f[:-4])
    elif args[:1] == ['--ui'] and len(args) == 2:
        process_ui(args[1])
    elif args == ['--all']:
        for f in sorted(os.listdir(SOURCE)):
            if f.endswith('.jpg'):
                process(f[:-4])
    elif len(args) == 2:
        process(args[1], args[0])
    else:
        print(__doc__)
        sys.exit(2)
