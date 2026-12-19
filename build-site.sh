set -e
mkdir -p ./wasm
cp node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.* ./wasm/
npx esbuild src/main.js --bundle --minify --format=iife --target=safari15 --outfile=./app.js
npx esbuild src/worker.js --bundle --minify --format=iife --target=safari15 --outfile=./worker.js
curl -fsSL -o ./teste.jpg https://raw.githubusercontent.com/scikit-image/scikit-image/v0.22.0/skimage/data/astronaut.png || true
