"""Write public/model/model.onnx and model.json together. Example: python ml/train/export_onnx.py seed0 --version v1"""
import argparse
import json

import numpy as np
import onnxruntime as ort
import torch
from torch import nn

from common import CLASSES, MEAN, ROOT, RUNS, SIZE, STD, load_run, load_split, prepare


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("run")
    ap.add_argument("--version", required=True)
    args = ap.parse_args()
    model, _ = load_run(args.run)
    # Softmax goes inside the file so the app reads a 0 to 1 score directly
    model = nn.Sequential(model, nn.Softmax(dim=1)).eval()
    limits = json.loads((RUNS / f"{args.run}-unsure.json").read_text())

    out = ROOT / "public" / "model"
    out.mkdir(parents=True, exist_ok=True)
    torch.onnx.export(model, (torch.zeros(1, 3, SIZE, SIZE),), out / "model.onnx", input_names=["image"],
                      output_names=["scores"], opset_version=18, dynamo=True, external_data=False)
    (out / "model.json").write_text(json.dumps({
        "version": args.version,
        "inputSize": [SIZE, SIZE],
        "channels": "RGB",
        "scaling": f"divide by 255, subtract mean {MEAN}, divide by std {STD}",
        "mean": MEAN,
        "std": STD,
        "layout": "NCHW float32",
        "crop": "square centred on the iris, 1.5 times the iris width",
        "input": "image",
        "output": "scores, softmax already applied",
        "classOrder": CLASSES,
        "unsureBetween": limits,
    }, indent=2) + "\n", encoding="utf-8")

    session = ort.InferenceSession(out / "model.onnx", providers=["CPUExecutionProvider"])
    worst = 0.0
    for r in load_split("val")[::13][:10]:
        x = prepare(r["image"])[None]
        with torch.no_grad():
            a = model(x).numpy()
        worst = max(worst, float(np.abs(a - session.run(None, {"image": x.numpy()})[0]).max()))
    size = (out / "model.onnx").stat().st_size / 1e6
    print(f"model.onnx {size:.1f} MB, biggest score difference from PyTorch on 10 photos: {worst:.6f}")
    if worst > 0.01:
        raise SystemExit("Scores do not match. Do not hand this file over.")


if __name__ == "__main__":
    main()
