"""Generate og-image.png (1200x630) + apple-touch-icon.png (180x180).

v3 — semua teks inti dibatasi <= 590px supaya tetap utuh saat platform memotong
gambar ke 1:1 (630x630) seperti WhatsApp/Instagram. Ukuran teks sekunder
dinaikkan, kontras dinaikkan, dan posisi vertikal diseimbangkan ulang.
"""
from PIL import Image, ImageDraw, ImageFont
import os

OUT = r"C:\Users\ThinkPad\Documents\kklmfir.github.io"

BG = "#212529"
SURFACE = "#343A40"
RAISED = "#495057"
BORDER = "#6C757D"
MUTED = "#ADB5BD"
SOFT = "#DEE2E6"
TEXT = "#E9ECEF"
HI = "#F8F9FA"

GEORGIA_B = r"C:\Windows\Fonts\georgiab.ttf"
UI_B = r"C:\Windows\Fonts\segoeuib.ttf"
UI = r"C:\Windows\Fonts\segoeui.ttf"

SAFE = 590  # lebar aman di dalam crop 1:1 (630 px) dengan margin 20px/sisi


def f(path, size):
    return ImageFont.truetype(path, size)


def track_width(d, text, font, spacing):
    return sum(d.textlength(ch, font=font) for ch in text) + spacing * (len(text) - 1)


def draw_tracked(d, y, text, font, fill, width, spacing):
    total = track_width(d, text, font, spacing)
    x = (width - total) / 2
    for ch in text:
        d.text((x, y), ch, font=font, fill=fill)
        x += d.textlength(ch, font=font) + spacing


def build_og():
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)

    d.rounded_rectangle([32, 32, W - 33, H - 33], radius=18, outline=RAISED, width=2)

    # --- monogram ---
    cx, cy, r = W // 2, 100, 42
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=SURFACE, outline=BORDER, width=3)
    kaf = f(UI_B, 28)
    tw = d.textlength("KAF", font=kaf)
    d.text((cx - tw / 2, cy - 18), "KAF", font=kaf, fill=HI)

    # --- eyebrow ---
    eyebrow_font = f(UI_B, 18)
    eyebrow_sp = 7
    ew = track_width(d, "PORTOFOLIO", eyebrow_font, eyebrow_sp)
    assert ew <= SAFE, ew
    draw_tracked(d, 162, "PORTOFOLIO", eyebrow_font, TEXT, W, eyebrow_sp)

    # --- nama 2 baris ---
    name_font = f(GEORGIA_B, 64)
    for i, line in enumerate(("Keefi Almer", "Firdaus")):
        lw = d.textlength(line, font=name_font)
        assert lw <= SAFE, (line, lw)
        d.text(((W - lw) / 2, 202 + i * 66), line, font=name_font, fill=HI)

    # --- rule ---
    d.rectangle([W // 2 - 52, 352, W // 2 + 52, 355], fill=BORDER)

    # --- role ---
    role = "Mahasiswa Informatika  \u00b7  Keamanan Siber  \u00b7  Linux"
    rf = f(UI_B, 24)
    rw = d.textlength(role, font=rf)
    assert rw <= SAFE, ("role", rw)
    d.text(((W - rw) / 2, 374), role, font=rf, fill=SOFT)

    # --- deskripsi ---
    desc = "Portofolio, dokumentasi proyek, dan bukti pendukung."
    df = f(UI, 23)
    dw = d.textlength(desc, font=df)
    assert dw <= SAFE, ("desc", dw)
    d.text(((W - dw) / 2, 414), desc, font=df, fill=SOFT)

    # --- domain ---
    dom = "almerkeefi.my.id"
    dmf = f(UI_B, 24)
    dmw = d.textlength(dom, font=dmf)
    d.text(((W - dmw) / 2, 498), dom, font=dmf, fill=TEXT)

    img.save(os.path.join(OUT, "og-image.png"), optimize=True)
    return img, {"eyebrow": ew, "role": rw, "desc": dw, "domain": dmw}


def build_touch_icon():
    S = 180
    img = Image.new("RGB", (S, S), BG)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=38, fill=BG)
    d.rounded_rectangle([8, 8, S - 9, S - 9], radius=32, outline=BORDER, width=3)
    letter = f(GEORGIA_B, 96)
    tw = d.textlength("K", font=letter)
    d.text(((S - tw) / 2, 30), "K", font=letter, fill=HI)
    img.save(os.path.join(OUT, "apple-touch-icon.png"), optimize=True)
    return img


if __name__ == "__main__":
    og, widths = build_og()
    ic = build_touch_icon()
    print("text widths (safe <= %d):" % SAFE, widths)
    print("og-image.png", og.size, os.path.getsize(os.path.join(OUT, "og-image.png")), "bytes")
    print("apple-touch-icon.png", ic.size, os.path.getsize(os.path.join(OUT, "apple-touch-icon.png")), "bytes")

    core = og.crop(((1200 - 630) // 2, 0, (1200 + 630) // 2, 630))
    core.save(r"C:\Users\ThinkPad\AppData\Local\hermes\cache\scratch\og-square-crop.png")
    print("square crop saved", core.size)
