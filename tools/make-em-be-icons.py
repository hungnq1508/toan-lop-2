"""Tạo biểu tượng cho trang "Hành trình của em" (em bé hoạt hình trên nền hồng).
Chạy: python3 tools/make-em-be-icons.py   (cần Pillow)"""
from PIL import Image, ImageDraw

def icon(size, maskable=False, rounded=True):
    S = 4  # vẽ lớn rồi thu nhỏ cho mịn
    W = size * S
    img = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bg = (251, 207, 232, 255)
    if rounded and not maskable:
        d.rounded_rectangle([0, 0, W - 1, W - 1], radius=int(W * 0.22), fill=bg)
    else:
        d.rectangle([0, 0, W, W], fill=bg)
    k = 0.74 if maskable else 1.0
    o = W * (1 - k) / 2
    def P(x, y): return (o + x * W * k, o + y * W * k)
    def box(x0, y0, x1, y1): return [P(x0, y0), P(x1, y1)]
    lw = max(2, int(W * k * 0.012))
    skin, line, ink = (253, 217, 191), (233, 164, 127), (91, 58, 41)
    # vòng tròn bụng mẹ
    d.ellipse(box(.08, .08, .92, .92), fill=(255, 241, 246), outline=(244, 114, 182), width=int(W * k * .02))
    # thân cuộn tròn
    d.ellipse(box(.40, .44, .74, .82), fill=skin, outline=line, width=lw)
    # chân
    d.ellipse(box(.60, .66, .78, .80), fill=skin, outline=line, width=lw)
    # đầu
    d.ellipse(box(.22, .20, .62, .60), fill=skin, outline=line, width=lw)
    # tóc
    d.arc(box(.36, .14, .48, .28), 200, 340, fill=(139, 90, 60), width=int(W * k * .02))
    # mắt nhắm cười
    for cx in (.34, .50):
        d.arc(box(cx - .045, .33, cx + .045, .41), 20, 160, fill=ink, width=int(W * k * .016))
    # má
    for cx in (.29, .55):
        d.ellipse(box(cx - .035, .43, cx + .035, .48), fill=(251, 113, 133, 140))
    # miệng
    d.arc(box(.38, .43, .46, .50), 20, 160, fill=ink, width=int(W * k * .014))
    # tim nhỏ
    d.polygon([P(.737, .245), P(.863, .245), P(.80, .33)], fill=(244, 63, 94))
    d.ellipse(box(.735, .20, .80, .27), fill=(244, 63, 94))
    d.ellipse(box(.80, .20, .865, .27), fill=(244, 63, 94))
    return img.resize((size, size), Image.LANCZOS)

out = 'em-be/icons/'
icon(180, rounded=False).convert('RGB').save(out + 'apple-touch-icon.png')
icon(192).save(out + 'icon-192.png')
icon(512).save(out + 'icon-512.png')
icon(512, maskable=True).save(out + 'icon-512-maskable.png')
print('ok')
