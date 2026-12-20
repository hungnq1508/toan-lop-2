"""Tạo biểu tượng cho trang "Ôn Tiếng Anh lớp 2" (bong bóng lời nói "Abc" và bút chì trên nền xanh lá).
Chữ "Abc" vẽ bằng nét nên không phụ thuộc font của máy.
Chạy: python3 tools/make-tieng-anh-icons.py   (cần Pillow)"""
import math
from PIL import Image, ImageDraw

GREEN, BUBBLE, WHITE = (34, 197, 94), (21, 101, 52), (255, 255, 255)

def icon(size, maskable=False, rounded=True):
    W = size * 4  # vẽ lớn rồi thu nhỏ cho mịn
    img = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded and not maskable:
        d.rounded_rectangle([0, 0, W - 1, W - 1], radius=int(W * 0.22), fill=GREEN)
    else:
        d.rectangle([0, 0, W, W], fill=GREEN)
    k = 0.8 if maskable else 1.0
    o = W * (1 - k) / 2
    def P(x, y): return (o + x * W * k, o + y * W * k)
    def poly(pts, fill): d.polygon([P(*p) for p in pts], fill=fill)
    def stroke(pts, w=.052):
        """Nét đầu tròn đi qua các điểm."""
        r = w / 2
        for a, b in zip(pts, pts[1:]):
            d.line([P(*a), P(*b)], fill=WHITE, width=int(w * W * k))
        for x, y in pts:
            d.ellipse([P(x - r, y - r), P(x + r, y + r)], fill=WHITE)
    def arc(cx, cy, r, a0, a1):
        return [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(a0, a1 + 1, 4)]

    # bong bóng lời nói
    d.rounded_rectangle([P(.09, .15), P(.91, .67)], radius=int(W * k * .13), fill=BUBBLE)
    poly([(.20, .62), (.40, .62), (.20, .83)], BUBBLE)
    # A b c
    stroke([(.175, .54), (.285, .27), (.395, .54)])
    stroke([(.215, .455), (.355, .455)])
    stroke([(.475, .27), (.475, .54)])
    stroke(arc(.555, .46, .08, 0, 360))
    stroke(arc(.775, .46, .08, 45, 315))
    # bút chì vàng, đầu chì chỉ xuống góc trái
    ang = math.radians(-32)
    tip = (.44, .885)
    def Q(u, v):  # u dọc thân bút từ đầu chì, v ngang thân
        return (tip[0] + u * math.cos(ang) - v * math.sin(ang), tip[1] + u * math.sin(ang) + v * math.cos(ang))
    h = .062
    poly([Q(0, 0), Q(.12, -h), Q(.12, h)], (254, 226, 186))
    poly([Q(0, 0), Q(.045, -h * .375), Q(.045, h * .375)], (41, 37, 36))
    poly([Q(.12, -h), Q(.42, -h), Q(.42, h), Q(.12, h)], (250, 204, 21))
    poly([Q(.12, h * .3), Q(.42, h * .3), Q(.42, h), Q(.12, h)], (234, 160, 8))
    poly([Q(.42, -h), Q(.45, -h), Q(.45, h), Q(.42, h)], (214, 219, 225))
    poly([Q(.45, -h), Q(.52, -h), Q(.52, h), Q(.45, h)], (244, 114, 132))
    return img.resize((size, size), Image.LANCZOS)

out = 'tieng-anh/icons/'
icon(180, rounded=False).convert('RGB').save(out + 'apple-touch-icon.png')
icon(192).save(out + 'icon-192.png')
icon(512).save(out + 'icon-512.png')
icon(512, maskable=True).save(out + 'icon-512-maskable.png')
print('ok')
