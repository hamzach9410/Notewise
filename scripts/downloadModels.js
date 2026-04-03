const fs = require('fs');
const path = require('path');
const https = require('https');

/**
 * NoteWise Model Downloader
 * Fetches the Microsoft Phi-3-mini-4k-instruct (INT4) ONNX model
 * for on-device inference on Android and iOS.
 */

const MODELS = [
  {
    name: 'phi3-mini-int4.onnx',
    url: 'https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-onnx/resolve/main/cpu_and_mobile/cpu-int4-rtn-block-32-acc-level-4/phi3-mini-4k-instruct-cpu-int4-rtn-block-32-acc-level-4.onnx?download=true'
  },
  {
    name: 'phi3-mini-int4.onnx.data',
    url: 'https://huggingface.co/microsoft/Phi-3-mini-4k-instruct-onnx/resolve/main/cpu_and_mobile/cpu-int4-rtn-block-32-acc-level-4/phi3-mini-4k-instruct-cpu-int4-rtn-block-32-acc-level-4.onnx.data?download=true'
  }
];

const MODEL_DIR = path.join(__dirname, '../assets/models');

async function downloadFile(model) {
  const outputPath = path.join(MODEL_DIR, model.name);
  if (fs.existsSync(outputPath)) {
    console.log(`Model file ${model.name} already exists.`);
    return;
  }

  return new Promise((resolve, reject) => {
    console.log(`Downloading ${model.name}...`);
    const file = fs.createWriteStream(outputPath);
    https.get(model.url, (response) => {
      if (response.statusCode === 302 || response.statusCode === 307) {
        // Handle redirect
        https.get(response.headers.location, (redirectResponse) => {
          pipeResponse(redirectResponse, file, model.name, resolve, reject);
        });
      } else {
        pipeResponse(response, file, model.name, resolve, reject);
      }
    }).on('error', reject);
  });
}

function pipeResponse(response, file, name, resolve, reject) {
  const totalSize = parseInt(response.headers['content-length'], 10);
  let downloadedSize = 0;
  response.on('data', (chunk) => {
    downloadedSize += chunk.length;
    process.stdout.write(`\r[${name}] Progress: ${((downloadedSize / totalSize) * 100).toFixed(2)}%`);
  });
  response.pipe(file);
  file.on('finish', () => { file.close(); resolve(); });
  file.on('error', reject);
}

async function run() {
  if (!fs.existsSync(MODEL_DIR)) fs.mkdirSync(MODEL_DIR, { recursive: true });
  for (const model of MODELS) {
    await downloadFile(model);
    console.log(`\nFinished ${model.name}`);
  }
}

run();
