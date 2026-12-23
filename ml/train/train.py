"""Fine-tune MobileNetV3. Example: python ml/train/train.py --seeds 0 1 2

Runs are saved as large0, large1... With --arch small they are small0, small1...
"""
import argparse
import io
import random
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import torch
from PIL import Image, ImageFilter
from torch import nn
from torchvision.transforms import v2 as T

from common import RUNS, SIZE, build_model, cataract_scores, fair_loss, load_split, pick_device, to_input

BATCH, LR, WEIGHT_DECAY = 32, 3e-4, 1e-2


def lose_detail(image):
    # Healthy photos are low resolution more often, so both labels must look poor at times
    side = random.randint(40, 200)
    return image.resize((side, side)).resize(image.size)


def phone_look(image):
    """Colour cast, bad light, blur, noise and JPEG marks. Most training photos are far cleaner than a phone's."""
    a = np.asarray(image).astype(np.float32)
    cast = np.array([random.uniform(0.8, 1.2), 1, random.uniform(0.8, 1.2)], np.float32)
    image = Image.fromarray((a * cast * random.uniform(0.6, 1.3)).clip(0, 255).astype(np.uint8))
    if random.random() < 0.5:
        image = image.filter(ImageFilter.GaussianBlur(random.uniform(0.5, 2.5)))
    if random.random() < 0.5:
        side = random.randint(60, 160)
        image = image.resize((side, side)).resize(image.size)
    a = np.asarray(image).astype(np.float32)
    a += np.random.default_rng(random.randrange(2**31)).normal(0, random.uniform(0, 12), a.shape)
    file = io.BytesIO()
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(file, "JPEG", quality=random.randint(40, 90))
    return Image.open(file).convert("RGB")


augment = T.Compose([
    T.RandomApply([T.Lambda(phone_look)], 0.6),
    T.RandomApply([T.Lambda(lose_detail)], 0.5),
    T.RandomRotation(15, interpolation=T.InterpolationMode.BILINEAR),
    T.RandomResizedCrop(SIZE, scale=(0.75, 1.0), ratio=(0.95, 1.05)),  # the app's crop will be a little off
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.3, 0.3, 0.2, 0.02),
    to_input,
])


def train_once(seed, epochs, train, val, device, name, arch, pool):
    random.seed(seed)
    torch.manual_seed(seed)
    model = build_model(pretrained=True, arch=arch).to(device)
    counts = torch.bincount(torch.tensor([r["y"] for r in train]), minlength=2)
    loss_fn = nn.CrossEntropyLoss(weight=(len(train) / (2 * counts)).to(device), label_smoothing=0.05)
    opt = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=WEIGHT_DECAY)
    steps = max(1, len(train) // BATCH)
    plan = torch.optim.lr_scheduler.OneCycleLR(opt, LR, total_steps=epochs * steps, pct_start=0.15)
    best = float("inf")
    for epoch in range(1, epochs + 1):
        start, total = time.time(), 0.0
        model.train()
        order = random.sample(train, len(train))
        for i in range(steps):
            batch = order[i * BATCH:(i + 1) * BATCH]
            x = torch.stack(list(pool.map(lambda r: augment(r["image"]), batch))).to(device)
            y = torch.tensor([r["y"] for r in batch], device=device)
            opt.zero_grad()
            loss = loss_fn(model(x), y)
            loss.backward()
            opt.step()
            plan.step()
            total += loss.item()
        scores = cataract_scores(model, val, device)
        score = fair_loss(val, scores)
        hit = [((scores >= 0.5) == bool(c))[[i for i, r in enumerate(val) if r["y"] == c]].float().mean().item()
               for c in (0, 1)]
        mark = ""
        if score < best:
            best, mark = score, "  saved"
            torch.save({"weights": {k: v.cpu() for k, v in model.state_dict().items()},
                        "arch": arch, "seed": seed, "epoch": epoch, "val_loss": score}, RUNS / f"{name}.pt")
        print(f"seed {seed} epoch {epoch:2}: train loss {total / steps:.3f}, val loss {score:.3f}, "
              f"cataract found {hit[1]:.2f}, clear correct {hit[0]:.2f}, {time.time() - start:.1f}s{mark}", flush=True)
    return best


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seeds", type=int, nargs="+", default=[0])
    ap.add_argument("--epochs", type=int, default=20)
    ap.add_argument("--arch", choices=["small", "large"], default="large")
    ap.add_argument("--limit", type=int, help="use only this many training photos, for a quick check")
    args = ap.parse_args()
    device = pick_device()
    print("Training on", torch.cuda.get_device_name(device) if device.type == "cuda" else "CPU")
    RUNS.mkdir(exist_ok=True)
    train, val = load_split("train"), load_split("val")
    if args.limit:
        train = random.Random(0).sample(train, args.limit)
    with ThreadPoolExecutor(8) as pool:
        for seed in args.seeds:
            name = f"quick{seed}" if args.limit else f"{args.arch}{seed}"
            best = train_once(seed, args.epochs, train, val, device, name, args.arch, pool)
            print(f"{name}: best val loss {best:.3f}")


if __name__ == "__main__":
    main()
