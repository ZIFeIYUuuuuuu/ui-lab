"""Compare initial demo screenshots in the same viewport, omitting empty background."""
import json
import sys
from itertools import combinations
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

root = Path(sys.argv[1])
manifest = json.loads((root / "capture.json").read_text())
refs = []
for sample in manifest["captures"]:
    with Image.open(root / sample["filename"]) as image:
        im = image.convert("RGB")
        width = 256
        im = im.resize((width, max(1,round(im.height*width/im.width))), Image.Resampling.LANCZOS)
        pixels = np.asarray(im,dtype=np.float32)
        channels = []
        for axis in [0,1]:
            edges = np.abs(np.diff(pixels,axis=axis,prepend=np.take(pixels,[0],axis=axis))).max(axis=2)
            edges = np.asarray(Image.fromarray(edges.astype("uint8")).filter(ImageFilter.GaussianBlur(0.8)),dtype=np.float32)
            channels.append(edges)
        weights=np.stack(channels,axis=-1)
        refs.append((sample["number"],weights,float(weights.sum())))
pairs=[]
for (a,image_a,total_a),(b,image_b,total_b) in combinations(refs,2):
    height=min(len(image_a),len(image_b))
    score=float(2*np.minimum(image_a[:height],image_b[:height]).sum()/(total_a+total_b)) if total_a+total_b else None
    pairs.append({"a":a,"b":b,"outline":score})
Path("reports/component-similarity/outlines.json").write_text(json.dumps(pairs,separators=(",",":")))

# Show the actual two screenshots with the highest measured overlap.
peak = max(pairs, key=lambda item: item["outline"])
filenames = {r["number"]: r["filename"] for r in manifest["captures"]}
with Image.open(root / filenames[peak["a"]]) as left, Image.open(root / filenames[peak["b"]]) as right:
    comparison = Image.new("RGB", (left.width + 8 + right.width, max(left.height, right.height)), "white")
    comparison.paste(left, (0, 0))
    comparison.paste(right, (left.width + 8, 0))
    comparison.save("reports/component-similarity/entry-comparison.png")
