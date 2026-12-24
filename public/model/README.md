# Model Files (v2)

Copy **both** files together from `aashish/train-model` → `public/model/`:

- `model.onnx` (~17.1 MB for v2; replaces v1 6.4 MB)
- `model.json` (class order, input size, normalization, unsure threshold)

Always replace `model.onnx` and `model.json` **together**. Do not mix v1 and v2.

## Important Vite / Production Path Note
In Vite, files in `public/model/` are served at:
```
/model/model.onnx
/model/model.json
```
When merging `src/camera/eye-model.js` from `aryan/camera-model`, verify it loads from `/model/` (not `../../public/model/`), which can break after `vite build` / deployment.

Workbox in `vite.config.js` is configured with a 40 MB precache limit so `model.onnx` (~17.1 MB) and ONNX Runtime WASM files (~15 MB) cache cleanly for flight mode.
