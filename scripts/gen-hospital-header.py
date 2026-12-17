# 生成统一表头图片：院徽 + 中文院名 + 英文院名（中英文左右边界严格对齐）
from PIL import Image, ImageDraw, ImageFont

S = 4  # 超采样倍数
CN_TEXT = "奶龙国第一人民医院"
EN_TEXT = "NAILONGGUO FIRST PEOPLE'S HOSPITAL"
CN_SIZE = 34
CN_SPACING = 1.0
LOGO_H = 78
GAP = 12

emblem_path = r"D:\EMR\奶龙国第一人民医院-心理测评助手\client\public\emblem.png"
font_cn = r"C:\Windows\Fonts\simhei.ttf"
font_en = r"C:\Windows\Fonts\palai.ttf"
out_path = r"D:\EMR\奶龙国第一人民医院-心理测评助手\client\public\hospital-header.png"

fcn = ImageFont.truetype(font_cn, CN_SIZE * S)


def measure_spaced(draw, text, font, spacing):
    x = 0
    for ch in text:
        w = draw.textlength(ch, font=font)
        x += w + spacing
    return x - spacing


tmp = Image.new("RGB", (10, 10))
d = ImageDraw.Draw(tmp)
cn_w = measure_spaced(d, CN_TEXT, fcn, CN_SPACING * S)

# 英文：先按 20px 测宽，再等比缩放到与中文同宽
probe_size = 20 * S
fen = ImageFont.truetype(font_en, probe_size)
en_w_probe = d.textlength(EN_TEXT, font=fen)
en_size = probe_size * (cn_w / en_w_probe)
fen = ImageFont.truetype(font_en, int(round(en_size)))
en_w = d.textlength(EN_TEXT, font=fen)

# 中文用逐字绘制实现字距
def draw_spaced(draw, xy, text, font, spacing, fill=(0, 0, 0)):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + spacing


cn_h = CN_SIZE * S
en_h = int(en_size * 1.0)
line_gap = 2 * S
block_h = cn_h + line_gap + int(en_h * 0.86)

emblem = Image.open(emblem_path).convert("RGBA")
ratio = (LOGO_H * S) / emblem.height
logo_w = int(emblem.width * ratio)
emblem = emblem.resize((logo_w, LOGO_H * S), Image.LANCZOS)

total_w = logo_w + GAP * S + int(max(cn_w, en_w))
total_h = max(LOGO_H * S, block_h)
pad = 2 * S

img = Image.new("RGBA", (total_w + 2 * pad, total_h + 2 * pad), (255, 255, 255, 0))
draw = ImageDraw.Draw(img)

logo_y = pad + (total_h - LOGO_H * S) // 2
img.paste(emblem, (pad, logo_y), emblem)

text_x = pad + logo_w + GAP * S
block_y = pad + (total_h - block_h) // 2

# 中文：垂直居中在块首行
cn_y = block_y
# 用 bbox 校正字身高差
bbox = fcn.getbbox(CN_TEXT[0])
draw_spaced(draw, (text_x, cn_y), CN_TEXT, fcn, CN_SPACING * S)

en_y = block_y + cn_h + line_gap
draw.text((text_x, en_y), EN_TEXT, font=fen, fill=(0, 0, 0))

# 裁掉透明边
bbox_all = img.getbbox()
img = img.crop(bbox_all)
# 合成白底
white = Image.new("RGB", img.size, (255, 255, 255))
white.paste(img, (0, 0), img)
white.save(out_path, "PNG")

print("size1x", round(white.width / S, 1), round(white.height / S, 1))
print("cn_w", round(cn_w / S, 1), "en_w", round(en_w / S, 1), "en_size", round(en_size / S, 1))
