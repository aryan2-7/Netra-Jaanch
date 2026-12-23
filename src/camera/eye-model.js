import * as ort from './onnxruntime/ort.wasm.min.mjs'

ort.env.wasm.wasmPaths = new URL('onnxruntime/', import.meta.url).href
ort.env.wasm.numThreads = 1 // more threads need special server headers

const MODEL = new URL('../../public/model/', import.meta.url).href

let loading

export function loadModel() {
  if (!loading) {
    loading = openModel()
    loading.catch(() => { loading = null })
  }
  return loading
}

async function openModel() {
  const info = await (await fetch(MODEL + 'model.json')).json()
  const session = await ort.InferenceSession.create(MODEL + 'model.onnx')
  return { info, session }
}

// takes the 224x224 photo, gives back the photo part of the team result format
export async function scorePhoto(photo) {
  const { info, session } = await loadModel()
  const [w, h] = info.inputSize
  const px = photo.getContext('2d').getImageData(0, 0, w, h).data

  // the model wants all the reds, then all the greens, then all the blues
  const input = new Float32Array(3 * w * h)
  for (let i = 0; i < w * h; i++) {
    for (let c = 0; c < 3; c++) {
      input[c * w * h + i] = (px[i * 4 + c] / 255 - info.mean[c]) / info.std[c]
    }
  }

  const out = await session.run({ [info.input]: new ort.Tensor('float32', input, [1, 3, h, w]) })
  const score = out[session.outputNames[0]].data[info.classOrder.indexOf('cataract')]

  const [low, high] = info.unsureBetween
  let label = 'unsure'
  if (score < low) label = 'clear'
  if (score > high) label = 'cataract'
  return { label, score }
}
