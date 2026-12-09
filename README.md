# Giro · Cubo mágico 3D

Next.js, React em JavaScript e Three.js. Sem backend. O modelo 3D é gerado no código: 26 peças externas com adesivos individuais. Giros de 90° animam a camada e só então atualizam a posição e a orientação dos adesivos.

```sh
npm ci
npm run dev
npm test
npm run build
```

O build estático fica em `out/`. Embaralhar prepara um novo jogo; Desfazer reverte movimentos do jogador (não o embaralhamento). Arraste fora do cubo para orbitar. Ao arrastar uma peça, a camada acompanha o gesto e encaixa ao soltar; arrastes curtos voltam sem contar um movimento. As teclas F/R/U/B/L/D giram as faces; com Shift, invertem o giro.

## Referências pesquisadas

- [Shadow Tech Studio, Rubik’s Cube 3D (3x3)](https://sketchfab.com/3d-models/rubiks-cube-3d-3x3-customizable-7dd8dda9060449bda97c82983b3c68c5): referência de malhas separadas (CC BY). Não redistribuímos o asset.
- [BlackCube, Magic Cube Animated Rigged](https://sketchfab.com/3d-models/rubix-rubiks-magic-cube-animated-rigged-e26af7d1148f4e0ebcfce540d796e588): referência de animação. Não redistribuímos o asset.
- [Three.js, criação de cenas](https://threejs.org/manual/pages/creating-a-scene): biblioteca usada para a geometria original, iluminação, câmera e animação.
