"""Score a trained run. Uses the validation set unless --final is given.

python ml/train/evaluate.py seed0            check on val and set the "unsure" range
python ml/train/evaluate.py seed0 --final    locked test set, once only
"""
import argparse
import json

import torch

from common import RUNS, cataract_scores, fair_sources, load_run, load_split, pick_device

TARGET = 0.95           # share of each label that must not get a wrong firm answer
WIDEST = (0.35, 0.65)   # the range is never narrower than this
LOW_DETAIL_PX = 100


def unsure_range(rows, scores):
    s = {c: scores[[i for i, r in enumerate(rows) if r["y"] == c]].sort().values for c in (0, 1)}
    low = s[1][int((1 - TARGET) * len(s[1]))].item()
    high = s[0].flip(0)[int((1 - TARGET) * len(s[0]))].item()
    # Round outwards so rounding never moves a photo out of "unsure"
    return [int(min(low, WIDEST[0]) * 100) / 100, -int(-max(high, WIDEST[1]) * 100 - 0.999) / 100]


def report(rows, scores, low, high):
    groups = [("All photos", lambda r: True), ("Fair sources", lambda r, f=fair_sources(rows): r["source"] in f),
              ("Low detail", lambda r: int(r["crop_px"]) < LOW_DETAIL_PX)]
    groups += [(s, lambda r, s=s: r["source"] == s) for s in sorted({r["source"] for r in rows})]
    print(f"{'':24}{'label':10}{'photos':>7}{'right at 0.5':>14}{'firm right':>12}{'unsure':>8}{'firm wrong':>12}")
    table = []
    for name, keep in groups:
        for c, label in enumerate(("clear", "cataract")):
            v = scores[[i for i, r in enumerate(rows) if keep(r) and r["y"] == c]]
            if not len(v):
                continue
            sure = ((v < low), (v > high))
            row = [name, label, len(v), int(((v >= 0.5) == bool(c)).sum()), int(sure[c].sum()),
                   int(((v >= low) & (v <= high)).sum()), int(sure[1 - c].sum())]
            table.append(row)
            print(f"{row[0]:24}{row[1]:10}{row[2]:7}{row[3]:14}{row[4]:12}{row[5]:8}{row[6]:12}")
    return table


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("--final", action="store_true", help="run the locked test set, once")
    args = ap.parse_args()
    model, saved = load_run(args.run)
    limits, result = RUNS / f"{args.run}-unsure.json", RUNS / "final-test.json"
    if args.final:
        if result.exists():
            raise SystemExit(f"The test set was already used. See {result}")
        if not limits.exists():
            raise SystemExit("Set the unsure range on val first")
    rows = load_split("test" if args.final else "val")
    scores = cataract_scores(model.to(device := pick_device()), rows, device)
    low, high = json.loads(limits.read_text()) if args.final else unsure_range(rows, scores)
    print(f"{args.run}, epoch {saved['epoch']}, {'TEST' if args.final else 'val'}, unsure from {low} to {high}\n")
    table = report(rows, scores, low, high)
    if args.final:
        result.write_text(json.dumps({"run": args.run, "unsure": [low, high], "table": table}, indent=1))
        return
    limits.write_text(json.dumps([low, high]))
    print("\nWorst mistakes:")
    y = torch.tensor([r["y"] for r in rows])
    miss = (scores - y).abs()
    for i in miss.argsort(descending=True)[:10].tolist():
        if miss[i] >= 0.5:
            print(f"  {scores[i]:.2f}  {rows[i]['label']:9} {rows[i]['path'].split('/', 2)[2]}  ({rows[i]['source']})")


if __name__ == "__main__":
    main()
