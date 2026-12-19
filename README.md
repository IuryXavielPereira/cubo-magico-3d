# Giro | Cubo mágico 3D

Um cubo 3 × 3 jogável no navegador. Embaralhe, gire as camadas e acompanhe os movimentos e o tempo enquanto tenta resolver o cubo.

**[Jogar Giro](https://iuryxavielpereira.github.io/portfolio-iury/demos/giro/)** · [Portfólio](https://iuryxavielpereira.github.io/portfolio-iury/)

## Como jogar

- **Embaralhar** inicia um novo desafio sem contar o embaralhamento como jogada. **Desfazer** reverte a última jogada; **Reiniciar** volta ao cubo montado.
- Arraste uma peça para mover a camada e solte para encaixar. Um gesto curto volta à posição inicial sem contar movimento. Arraste o fundo para orbitar; **Centralizar** restaura a vista.
- Use os botões de face ou as teclas `F`, `R`, `U`, `B`, `L` e `D`. Segure `Shift` para inverter o giro pelo teclado. O botão secundário de cada face também faz o giro inverso.

## Como funciona

Feito em JavaScript com Next.js (App Router), React, Three.js e CSS. Não exige servidor de aplicação, banco ou login. A geometria é gerada no código: 26 peças externas e 54 adesivos, sem baixar um modelo externo. Os giros de 90° atualizam posições e orientações dos adesivos; a animação acompanha o gesto antes de confirmar o encaixe.

- [`app/model.mjs`](app/model.mjs): estado e regras do cubo, giros, embaralhamento e interpretação dos gestos.
- [`app/page.js`](app/page.js): interface, cena 3D, câmera, interação e controles.
- [`test/model.test.mjs`](test/model.test.mjs): testes automatizados do modelo.

## Desenvolvimento local

Use Node.js 20.9 ou superior e npm. Com o repositório clonado:

```sh
npm ci
npm run dev
```

Abra http://127.0.0.1:3000. Para validar e gerar a exportação estática:

```sh
npm test
npm run build
```

Os testes cobrem distribuição de peças e adesivos, reversibilidade dos giros, embaralhamento e encaixe por gesto. O build gera `out/`; sirva essa pasta em um host estático. Para publicar em um subdiretório, configure o `basePath` antes do build.

## Limites e créditos

A versão interativa precisa de suporte a WebGL. Se o 3D não inicializar, a página exibe um aviso. Não há conta nem placar online.

[Shadow Tech Studio](https://sketchfab.com/3d-models/rubiks-cube-3d-3x3-customizable-7dd8dda9060449bda97c82983b3c68c5) e [BlackCube](https://sketchfab.com/3d-models/rubix-rubiks-magic-cube-animated-rigged-e26af7d1148f4e0ebcfce540d796e588) foram referências de modelagem e animação; nenhum dos assets é incluído. A cena usa [Three.js](https://threejs.org/manual/pages/creating-a-scene).
