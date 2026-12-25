"""Shared by training, checking and export, so all three prepare photos the same way."""
import csv
from pathlib import Path

import torch
from PIL import Image
from torch import nn
from torchvision import models
from torchvision.transforms import v2 as T

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "ml" / "data"
RUNS = Path(__file__).resolve().parent / "runs"
CLASSES = ["clear", "cataract"]  # output 0, output 1
SIZE = 224
MEAN, STD = [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]  # what the ImageNet weights expect

to_input = T.Compose([T.ToImage(), T.ToDtype(torch.float32, scale=True), T.Normalize(MEAN, STD)])
prepare = T.Compose([T.Resize((SIZE, SIZE)), to_input])


def load_split(split):
    with open(DATA / "splits.csv", newline="", encoding="utf-8") as f:
        rows = [r for r in csv.DictReader(f) if r["split"] == split]
    for r in rows:
        with Image.open(DATA / r["path"]) as im:
            r["image"] = im.convert("RGB")
        r["y"] = CLASSES.index(r["label"])
    return rows


def pick_device():
    if not torch.cuda.is_available():
        return torch.device("cpu")
    # This PC lists the built-in graphics first, and it cannot run the ROCm code
    def rank(i):
        p = torch.cuda.get_device_properties(i)
        return not getattr(p, "is_integrated", False), p.total_memory
    return torch.device("cuda", max(range(torch.cuda.device_count()), key=rank))


def build_model(pretrained, arch="large"):
    make, weights = {"small": (models.mobilenet_v3_small, "IMAGENET1K_V1"),
                     "large": (models.mobilenet_v3_large, "IMAGENET1K_V2")}[arch]
    model = make(weights=weights if pretrained else None)
    model.classifier[3] = nn.Linear(model.classifier[3].in_features, len(CLASSES))
    return model


def load_run(name):
    saved = torch.load(RUNS / f"{name}.pt", map_location="cpu", weights_only=True)
    model = build_model(pretrained=False, arch=saved.get("arch", "small"))  # v1 runs did not save it
    model.load_state_dict(saved["weights"])
    return model.eval(), saved


@torch.no_grad()
def cataract_scores(model, rows, device):
    model.eval()
    out = []
    for i in range(0, len(rows), 64):
        x = torch.stack([prepare(r["image"]) for r in rows[i:i + 64]]).to(device)
        out.append(model(x).softmax(1)[:, 1].cpu())
    return torch.cat(out)


def fair_sources(rows, least=5):
    """Sources with enough of both labels. In the others, the source gives the answer away."""
    count = lambda s, y: sum(r["source"] == s and r["y"] == y for r in rows)
    return [s for s in sorted({r["source"] for r in rows}) if min(count(s, 0), count(s, 1)) >= least]


def fair_loss(rows, scores):
    """Log loss where every label in every fair source counts equally. Lower is better."""
    y = torch.tensor([r["y"] for r in rows])
    right = torch.where(y == 1, scores, 1 - scores).clamp(1e-6)
    cells = [right[[i for i, r in enumerate(rows) if r["source"] == s and r["y"] == c]].log().mean()
             for s in fair_sources(rows) for c in (0, 1)]
    return -torch.stack(cells).mean().item()
