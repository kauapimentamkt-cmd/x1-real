set -e
mkdir -p docs/wasm
cp node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.* docs/wasm/
npx esbuild src/main.js --bundle --minify --format=iife --target=safari15 --outfile=docs/app.js
npx esbuild src/worker.js --bundle --minify --format=iife --target=safari15 --outfile=docs/worker.js
curl -fsSL -o docs/teste.jpg https://raw.githubusercontent.com/scikit-image/scikit-image/v0.22.0/skimage/data/astronaut.png || true
