# X1 Real

Jogo de tiro em realidade aumentada pra dois celulares. A câmera é a mira.

Jogar: https://kauapimentamkt-cmd.github.io/x1-real/

- `src/`: código do jogo
- `index.html`, `app.js`, `worker.js`, `wasm/`: site pronto, publicado pelo GitHub Pages
- Pra recompilar: `npm install && npm run build`

`teste.jpg` é uma foto da NASA (domínio público), usada só no modo de teste (`?sim=1`).

`reserva.tflite`: SSD MobileNet V2 do projeto google-coral/test_data, usado se o modelo principal (EfficientDet-Lite0, do Google) não baixar.
