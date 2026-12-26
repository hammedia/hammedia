// Single-file WebAssembly build, loaded before editing. The worker receives
// image pixels only. Emscripten writes into its own volatile in-memory FS.
importScripts('./vendor/h264-mp4-encoder.web.js','./sync.js');
const fps = 30;
let encoder;
let frames = 0;

async function setup(width, height) {
  encoder = await HME.createH264MP4Encoder();
  Object.assign(encoder, {
    width, height, frameRate: fps, groupOfPictures: fps,
    speed: 10, quantizationParameter: 22
  });
  encoder.initialize();
}

function release() {
  if (!encoder) return;
  try { encoder.FS.unlink(encoder.outputFilename); } catch { /* not created */ }
  encoder.delete();
  encoder = null;
}

async function receive(data) {
  try {
    if (data === 'reset') {
      // A zero-frame encoder cannot be destroyed without finalize(). Keep it
      // for the next start, as no pixels from the former edit have entered it.
      if (encoder && frames) {
        encoder.finalize();
        release();
      }
      frames = 0;
      self.postMessage('idle');
      return;
    }
    if (data === 'start') {
      if (frames) throw Error();
      if (!encoder) await setup(960,720);
    } else {
      if (!(data instanceof ArrayBuffer) ||
          data.byteLength !== encoder.width * encoder.height * 4) throw Error();
      const start = performance.now();
      encoder.addFrameRgba(new Uint8Array(data));
      if (!frames && encoder.width === 960 && performance.now() - start > 140) {
        // Slow software encoders restart at a smaller size. Never skip frames.
        encoder.finalize();
        release();
        await setup(576,432);
      } else {
        frames++;
      }
      if (frames === 3 * fps) {
        encoder.finalize();
        const bytes = withSyncSamples(encoder.FS.readFile(encoder.outputFilename));
        release();
        frames = 0;
        self.postMessage(bytes, [bytes.buffer]);
        return;
      }
    }
    self.postMessage({frame:frames, width:encoder.width, height:encoder.height});
  } catch {
    // The main thread terminates this worker and retains the user's line.
    self.postMessage('failed');
  }
}
// If the editor is reopened mid-frame, finish that frame before resetting.
let queue = Promise.resolve();
self.onmessage = ({data}) => { queue = queue.then(() => receive(data)); };
self.postMessage('loaded');
