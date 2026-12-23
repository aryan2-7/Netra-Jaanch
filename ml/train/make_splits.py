"""Write ml/data/splits.csv from the dataset's own list, using the team's label names."""
import csv
from collections import defaultdict
from pathlib import Path

DATA = Path(__file__).resolve().parents[1] / "data"
SET = "raw/Netra-training-data-cropped"
LABELS = {"normal": "clear", "cataract": "cataract"}


def main():
    with open(DATA / SET / "netra_photos.csv", newline="", encoding="utf-8") as f:
        photos = list(csv.DictReader(f))

    splits_of = defaultdict(set)
    for p in photos:
        splits_of[p["group_id"]].add(p["split"])
    leaks = [g for g, s in splits_of.items() if len(s) > 1]
    if leaks:
        raise SystemExit(f"Groups in more than one split: {leaks}")

    with open(DATA / "splits.csv", "w", newline="", encoding="utf-8") as f:
        out = csv.writer(f, lineterminator="\n")
        out.writerow(["path", "patient_id", "split", "label", "source", "group_id", "crop_px"])
        for p in sorted(photos, key=lambda p: p["filepath"]):
            # A group is one eye, person or series, so it is not a real patient ID
            out.writerow([f"{SET}/{p['filepath']}", "", p["split"], LABELS[p["label"]],
                          p["source_set"], p["group_id"], p["crop_px"]])
    print(f"Wrote {len(photos)} photos, {len(splits_of)} groups, no group in two splits")


if __name__ == "__main__":
    main()
