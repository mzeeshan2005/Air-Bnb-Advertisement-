"""Build the website's static assets from the scraped listing and the 3D tour.

Run from the website folder:
  "../3d-tour/.venv/bin/python" scripts/prepare_assets.py
Writes public/images/*, public/depth/*, public/video/*, src/data/listing.json
"""
import json, os, shutil, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
ROOT = os.path.dirname(SITE)
LD = os.path.join(ROOT, "listing-data")
TOUR = os.path.join(ROOT, "3d-tour")
PUB = os.path.join(SITE, "public")

listing = json.load(open(os.path.join(LD, "listing.json")))
manifest = json.load(open(os.path.join(LD, "images_manifest.json")))

def webp(src, dst, width, q=82):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im = Image.open(src).convert("RGB")
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=q, method=6)

# ---- photos (full + thumb), in photo-tour order
photos = []
for p in manifest["photos"]:
    name = os.path.splitext(os.path.basename(p["file"]))[0]
    src = os.path.join(LD, p["file"])
    webp(src, os.path.join(PUB, "images", name + ".webp"), 1200)
    webp(src, os.path.join(PUB, "images", "thumb", name + ".webp"), 600, 78)
    photos.append({
        "id": name, "room": p["actual_space_shown"] if p["room"] == "Additional photos" else p["room"],
        "tourRoom": p["room"], "alt": p["what_it_shows"].split(". ")[0] if p.get("what_it_shows") else p["room"],
        "description": p.get("what_it_shows"), "src": f"/images/{name}.webp", "thumb": f"/images/thumb/{name}.webp",
    })
webp(os.path.join(LD, "images/98_Host/host_Hussain.jpg"), os.path.join(PUB, "images", "host_hussain.webp"), 400)
Image.open(os.path.join(LD, "images/01_Living_room/Living_room_01.jpeg")).convert("RGB").resize((900, 1200)).save(
    os.path.join(PUB, "og-image.jpg"), quality=85)

# ---- depth maps for the interactive 3D rooms (normalised disparity, 8-bit, 600x800)
SCENES = [("living", "03_living_wide", "Living_room_01", "Living room"),
          ("bedroom", "12_bedroom2_wide", "Bedroom_2_01", "Bedroom 2"),
          ("kitchen", "07_kitchen", "Full_kitchen_01", "Kitchen")]
scenes = []
os.makedirs(os.path.join(PUB, "depth"), exist_ok=True)
for key, shot, photo, label in SCENES:
    d = np.load(os.path.join(TOUR, "depth", shot + "_fg.npy"))
    near, far = float(np.percentile(d, 0.5)), float(np.percentile(d, 99.5))
    disp = (1 / np.clip(d, near, far) - 1 / far) / (1 / near - 1 / far)
    Image.fromarray((disp * 255).round().astype(np.uint8)).resize((600, 800), Image.BILINEAR).save(
        os.path.join(PUB, "depth", key + ".png"))
    fov = next(s["fov_v"] for s in json.load(open(os.path.join(TOUR, "shots.json")))["shots"] if s["id"] == shot)
    scenes.append({"key": key, "label": label, "image": f"/images/{photo}.webp", "depth": f"/depth/{key}.png",
                   "near": round(near, 3), "far": round(far, 3), "fovV": fov})

# ---- walkthrough video (web encode) + poster
vdir = os.path.join(PUB, "video"); os.makedirs(vdir, exist_ok=True)
src_video = os.path.join(TOUR, "output", "hussain_apartment_3d_tour_9x16_with_music.mp4")
if not os.path.exists(os.path.join(vdir, "walkthrough.mp4")) or os.path.getmtime(src_video) > os.path.getmtime(os.path.join(vdir, "walkthrough.mp4")):
  subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src_video, "-c:v", "libx264", "-preset", "slow", "-crf", "24",
                "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart",
                os.path.join(vdir, "walkthrough.mp4")], check=True)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", "11.5", "-i", src_video, "-frames:v", "1", "-vf", "scale=720:-2",
                "-q:v", "3", os.path.join(vdir, "walkthrough-poster.jpg")], check=True)

# ---- video chapters: where each room starts in the walkthrough (shots joined with overlapping dissolves)
tour = json.load(open(os.path.join(TOUR, "shots.json")))
T = tour["output"]["transition_s"]; t = 0.0; chapters = []
for k, s in enumerate(tour["shots"]):
    label = s["room"]
    if not chapters or chapters[-1]["label"] != label:
        chapters.append({"label": label, "time": round(max(t - (T / 2 if k else 0), 0), 2)})
    t += s["dur"] - T
# ---- data for the site (only facts from the listing)
data = {
    "airbnbUrl": listing["url"],
    "title": listing["title"],
    "propertyType": listing["property_type"],
    "capacity": listing["capacity"],
    "location": listing["location"],
    "description": listing["description"],
    "highlights": listing["highlights"],
    "sleeping": listing["sleeping_arrangements"],
    "roomsTour": listing["rooms_photo_tour"],
    "amenities": listing["amenities"],
    "ratings": listing["ratings"],
    "host": listing["host"],
    "rules": listing["house_rules"],
    "safety": listing["safety"],
    "photos": photos,
    "scenes": scenes,
    "chapters": chapters,
}
os.makedirs(os.path.join(SITE, "src", "data"), exist_ok=True)
json.dump(data, open(os.path.join(SITE, "src", "data", "listing.json"), "w"), indent=2, ensure_ascii=False)
print("photos", len(photos), "scenes", [s["key"] for s in scenes])
for f in ("walkthrough.mp4", "walkthrough-poster.jpg"):
    print(f, round(os.path.getsize(os.path.join(vdir, f)) / 1e6, 1), "MB")
