#!/usr/bin/env python3
"""Generate Pet Defense art through a local ComfyUI instance (SDXL + BiRefNet cutout).

Usage: python3 public/games/petdefense/scripts/petdefense-assets.py [name ...]
With no names, generates every asset that is missing. Pass names to (re)generate only those.
Raw 1024px renders go to $PD_RAW (default: /tmp/petdefense-raw); final, resized PNGs go to
public/games/petdefense/assets/. Seeds are fixed so the same name always gives the same image.
"""
import json, os, subprocess, sys, time, urllib.request, urllib.parse

COMFY = os.environ.get("COMFY", "http://127.0.0.1:8188")
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))   # public/games/petdefense
OUT = os.path.join(GAME, "assets")
RAW = os.environ.get("PD_RAW", "/tmp/petdefense-raw")

STYLE = ("(adorable baby chibi:1.4), (oversized round head:1.3), (huge sparkly eyes:1.3), tiny stubby body and short stubby legs, cute 2d cartoon mobile game character sprite, kawaii, flat vector colors, simple two-tone cel shading, "
         "clean dark brown outline, big round glossy eyes with white highlights, small rosy cheeks, round soft shapes, "
         "full body, single character, centered, three-quarter front view, plain pure white background")
NEG = ("3d, 3d render, pixar, cgi, photo, photorealistic, realistic fur, painterly, sketch, creepy, scary, gun, weapon, "
       "text, letters, watermark, signature, logo, multiple characters, duplicate, cropped, frame, border, scenery, "
       "background details, blurry, gradient background, deformed, extra limbs, realistic proportions, detailed anatomy, long thin legs")

PETS = {
    "pet-tabby": "grumpy orange tabby cat wearing a tiny green beret and holding a bright pink toy foam dart launcher, sleek slender cat",
    "pet-yarn": "smug grey cat wizard surrounded by floating balls of pink yarn, sleek slender cat",
    "pet-brawler": "scruffy black alley cat street fighter with boxing tape on paws and a torn ear, sleek slender cat",
    "pet-witch": "black cat witch wearing a purple pointy witch hat with a glowing green potion, sleek slender cat",
    "pet-lamp": "white fluffy cat holding a glowing warm desk lamp lantern, sleek slender cat",
    "pet-shepherd": "chubby german shepherd puppy with big pointy ears, a blue bandana and a whistle on a string, cartoon puppy",
    "pet-bulldog": "tiny chubby grumpy bulldog puppy with a round potato body, cute underbite and a red spiked collar, cartoon puppy",
    "pet-beagle": "chubby beagle puppy with long floppy ears holding a detective magnifying glass, cartoon puppy",
    "pet-retriever": "happy chubby golden retriever puppy holding a little bag of dog treats, cartoon puppy",
    "pet-terrier": "scrappy little jack russell terrier puppy wearing a yellow mining helmet with a tiny shovel, cartoon puppy",
}
PESTS = {
    "pest-mouse": "small grey field mouse running, cheeky expression, rodent pest",
    "pest-packrat": "brown pack rat carrying a stolen sack on its back, sneaky, rodent pest",
    "pest-runner": "skinny grey rat sprinter with a headband dashing fast, rodent pest",
    "pest-mole": "dark brown mole with big digging claws and tiny sunglasses, rodent pest",
    "pest-sewerrat": "grimy green-tinted sewer rat dripping slime, rodent pest",
    "pest-ratking": "fat grey rat king wearing a tiny gold crown and red cape, rodent mini boss",
    "pest-gecko": "bright green gecko lizard clinging with sticky toes, reptile pest",
    "pest-skink": "shiny blue-tailed skink lizard, reptile pest",
    "pest-chameleon": "green chameleon with curly tail and swivel eyes, partly see-through, reptile pest",
    "pest-armadillo": "armadillo girdled lizard with spiky golden armored scales, reptile pest",
    "pest-frilled": "frilled neck lizard hissing with big orange frill spread open, reptile pest",
    "pest-iguana": "huge heavy green iguana with spikes on its back, reptile mini boss",
    "pest-ant": "tiny red ant marching, insect pest",
    "pest-beetle": "dark glossy blue black beetle with a thick shiny shell, insect pest",
    "pest-moth": "fuzzy dusty brown moth flying with wings spread, insect pest",
    "pest-wasp": "angry yellow and black wasp flying with stinger, insect pest",
    "pest-roach": "glossy brown cockroach with long antennae, insect pest",
    "pest-termite": "pale cream termite with big chewing mandibles, insect pest",
}
BOSSES = {
    "boss-ratking-prime": "giant menacing rat emperor with a huge gold crown, purple royal cape and scepter, rodent boss",
    "boss-komodo": "giant armored komodo dragon overlord with a dripping venomous tongue and battle scars, reptile boss",
    "boss-hivequeen": "giant wasp queen with a golden crown, huge translucent wings and a fat striped abdomen, insect boss",
}
SCENES = {
    "map-backyard": ("top-down view of a cozy suburban backyard lawn, bright green checkered mowed grass, round leafy bushes, "
                     "small flowers and grey rocks along the edges, wooden picket fence at the top edge, open empty lawn in "
                     "the middle, cute 2d cartoon mobile game map, flat vector colors, simple cel shading, clean outlines, "
                     "no characters, no path, no text", (768, 1344), (768, 1344)),
    "title": ("cute chibi 2d cartoon mobile game key art, a grumpy orange tabby cat and a chubby bulldog standing side by side "
              "guarding a dog food bowl on a green backyard lawn, little mice and beetles and a gecko sneaking toward them, "
              "kawaii, big glossy eyes, flat vector colors, simple cel shading, clean dark brown outlines, bright saturated, "
              "no text", (768, 1344), (768, 1344)),
}

def assets():
    for name, p in PETS.items():
        yield name, f"{p}, {STYLE}", (1024, 1024), 256, True
    for name, p in PESTS.items():
        yield name, f"{p}, {STYLE}", (1024, 1024), 192, True
    for name, p in BOSSES.items():
        yield name, f"{p}, {STYLE}", (1024, 1024), 384, True
    for name, (p, size, final) in SCENES.items():
        yield name, p, size, final[0], False

def post(path, body):
    req = urllib.request.Request(COMFY + path, data=json.dumps(body).encode(), headers={"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(req))

def get(path):
    return urllib.request.urlopen(COMFY + path).read()

def workflow(prompt, size, seed, cutout, prefix):
    w, h = size
    g = {
        "1": {"class_type": "CheckpointLoaderSimple", "inputs": {"ckpt_name": "sd_xl_base_1.0.safetensors"}},
        "2": {"class_type": "CLIPTextEncode", "inputs": {"text": prompt, "clip": ["1", 1]}},
        "3": {"class_type": "CLIPTextEncode", "inputs": {"text": NEG, "clip": ["1", 1]}},
        "4": {"class_type": "EmptyLatentImage", "inputs": {"width": w, "height": h, "batch_size": 1}},
        "5": {"class_type": "KSampler", "inputs": {"model": ["1", 0], "positive": ["2", 0], "negative": ["3", 0],
              "latent_image": ["4", 0], "seed": seed, "steps": 28, "cfg": 7.0,
              "sampler_name": "dpmpp_2m", "scheduler": "karras", "denoise": 1.0}},
        "6": {"class_type": "VAEDecode", "inputs": {"samples": ["5", 0], "vae": ["1", 2]}},
    }
    if cutout:
        g["7"] = {"class_type": "BiRefNetRMBG", "inputs": {"image": ["6", 0], "model": "BiRefNet_toonout",
                  "sensitivity": 1.0, "mask_blur": 0, "mask_offset": 0, "invert_output": False,
                  "refine_foreground": True, "background": "Alpha", "background_color": "#222222"}}
        g["8"] = {"class_type": "SaveImage", "inputs": {"images": ["7", 0], "filename_prefix": prefix}}
    else:
        g["8"] = {"class_type": "SaveImage", "inputs": {"images": ["6", 0], "filename_prefix": prefix}}
    return g

def seed_for(name):
    return sum(ord(c) * (i + 7) for i, c in enumerate(name)) * 7919 % 2_000_000_000

def generate(name, prompt, size, final, cutout):
    seed = seed_for(name) + int(os.environ.get("PD_SEED_OFFSET", "11"))
    pid = post("/prompt", {"prompt": workflow(prompt, size, seed, cutout, f"petdefense/{name}")})["prompt_id"]
    while True:
        hist = json.loads(get(f"/history/{pid}"))
        if pid in hist:
            entry = hist[pid]
            if entry.get("status", {}).get("status_str") == "error":
                raise RuntimeError(f"{name}: ComfyUI error {entry['status']}")
            imgs = entry["outputs"]["8"]["images"]
            break
        time.sleep(2)
    img = imgs[0]
    q = urllib.parse.urlencode({"filename": img["filename"], "subfolder": img["subfolder"], "type": img["type"]})
    raw = os.path.join(RAW, f"{name}.png")
    with open(raw, "wb") as f:
        f.write(get(f"/view?{q}"))
    dst = os.path.join(OUT, f"{name}.png")
    if cutout:
        subprocess.run(["sips", "-Z", str(final), raw, "--out", dst], check=True, capture_output=True)
    else:
        subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "82", raw,
                        "--out", dst.replace(".png", ".jpg")], check=True, capture_output=True)

def main():
    os.makedirs(OUT, exist_ok=True)
    os.makedirs(RAW, exist_ok=True)
    only = set(sys.argv[1:])
    for name, prompt, size, final, cutout in assets():
        ext = ".png" if cutout else ".jpg"
        if only and name not in only:
            continue
        if not only and os.path.exists(os.path.join(OUT, name + ext)):
            continue
        t = time.time()
        generate(name, prompt, size, final, cutout)
        print(f"{name}: {time.time() - t:.0f}s", flush=True)

if __name__ == "__main__":
    main()
