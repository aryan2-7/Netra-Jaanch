import * as ort from './onnxruntime/ort.wasm.min.mjs'

// written out in full, because the app build only copies files it can see named like this
ort.env.wasm.wasmPaths = {
  mjs: new URL('./onnxruntime/ort-wasm-simd-threaded.mjs', import.meta.url).href,
  wasm: new URL('./onnxruntime/ort-wasm-simd-threaded.wasm', import.meta.url).href,
}
ort.env.wasm.numThreads = 1 // more threads need special server headers

export { ort }
