"""Plot the Ghost Station collision/reachability grid produced by scripts/sim/reach.mjs --grid.
Usage: python3 scripts/sim/plot-reach.py /tmp/reach-grid.json out.png [title]
"""
import json
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.patches as patches
import matplotlib.pyplot as plt
import numpy as np

src, out = sys.argv[1], sys.argv[2]
title = sys.argv[3] if len(sys.argv) > 3 else "Ghost Station — alcançabilidade a pé"
data = json.load(open(src))
b = data["bounds"]
nx, nz = data["nx"], data["nz"]
free = np.array(data["free"], dtype=np.uint8).reshape(nz, nx)
seen = np.array(data["seen"], dtype=np.uint8).reshape(nz, nx)

img = np.zeros((nz, nx, 3))
img[:] = (0.07, 0.07, 0.09)
img[free == 1] = (0.55, 0.18, 0.18)  # free but unreachable
img[seen == 1] = (0.2, 0.55, 0.35)  # reachable

fig, ax = plt.subplots(figsize=(9, 12), dpi=110)
ax.imshow(img, origin="lower", extent=(b["x0"], b["x1"], b["z0"], b["z1"]), interpolation="nearest")
for box in data["boxes"]:
    if not box["active"]:
        continue
    color = "#e0c060" if box.get("id") else "#b8bcc4"
    ax.add_patch(patches.Rectangle((box["x0"], box["z0"]), box["x1"] - box["x0"], box["z1"] - box["z0"], fc=color, ec="none", alpha=0.85))
labels = {
    "Elevador": (0, 28.2), "Entrada": (0, 20), "Corredor": (0, 2), "Segurança": (11, 7.5), "Pátio": (-19, -8),
    "Ventilação": (-11, 5.5), "Energia": (14, -12), "Lobby": (0, -23.5), "Sistemas": (0, -31.5),
}
for it in data.get("interactables", []):
    ax.plot(it["x"], it["z"], marker="o", ms=3.2, color="#7fe3d4", mec="black", mew=0.4)
for w in data.get("wardrobes", []):
    ax.plot(w["x"], w["z"], marker="s", ms=3.6, color="#c78cff", mec="black", mew=0.4)
    ax.plot(w["exit"]["x"], w["exit"]["z"], marker="x", ms=3.4, color="white")
for name, (x, z) in labels.items():
    ax.text(x, z, name, color="white", ha="center", va="center", fontsize=9, weight="bold")
ax.set_xlim(b["x0"], b["x1"])
ax.set_ylim(b["z0"], b["z1"])
ax.invert_yaxis()
ax.set_xlabel("x (m)")
ax.set_ylabel("z (m)  — norte em cima")
ax.set_title(title)
legend = [
    patches.Patch(color=(0.2, 0.55, 0.35), label="alcançável a pé"),
    patches.Patch(color=(0.55, 0.18, 0.18), label="livre mas inalcançável"),
    patches.Patch(color="#b8bcc4", label="parede/objeto"),
    patches.Patch(color="#e0c060", label="porta ativa"),
    patches.Patch(color="#7fe3d4", label="interativo"),
    patches.Patch(color="#c78cff", label="armário (x = saída)"),
]
ax.legend(handles=legend, loc="lower right", fontsize=8)
fig.tight_layout()
fig.savefig(out)
print("saved", out)
