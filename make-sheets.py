from PIL import Image, ImageDraw, ImageFont
import os, math, glob
src = r"backend/public/seed"
files = sorted([f for f in os.listdir(src) if f.endswith('.jpg')])
print(len(files))
cols, rows = 5, 4
tw, th = 260, 320
label_h = 24
out_dir = r"backend/public/seed/_sheets"
os.makedirs(out_dir, exist_ok=True)
font = ImageFont.truetype("arial.ttf", 16)
for sheet_idx in range(math.ceil(len(files)/(cols*rows))):
    batch = files[sheet_idx*cols*rows:(sheet_idx+1)*cols*rows]
    sheet = Image.new("RGB", (cols*tw, rows*(th+label_h)), "white")
    draw = ImageDraw.Draw(sheet)
    for i, name in enumerate(batch):
        img = Image.open(os.path.join(src, name)).convert("RGB")
        img.thumbnail((tw, th))
        x = (i % cols) * tw
        y = (i // cols) * (th + label_h)
        sheet.paste(img, (x + (tw - img.width)//2, y + (th - img.height)//2))
        draw.text((x+4, y+th+3), name, fill="black", font=font)
    path = os.path.join(out_dir, f"sheet-{sheet_idx+1}.jpg")
    sheet.save(path, quality=85)
    print(path, len(batch))
