# Ghost Station — Demo jogável

Uma build web de survival horror em primeira pessoa para testar o ciclo principal de Ghost Station. A publicação do jogo usa somente `playable-demo/`; os snapshots e materiais históricos do repositório não fazem parte da build online.

## Jogar

**[Abrir Ghost Station Demo no navegador](https://kawr2010-hash.github.io/ghost-station-demo/)** — exige um navegador atualizado com suporte a WebGL2. Se a página ainda não carregar, o deploy do GitHub Pages pode estar em andamento.

O objetivo é ativar três geradores em alas diferentes, em qualquer ordem, e então escapar pela saída sudoeste, passando pela Sala de Espera. A Sala dos Sistemas e seus consoles são opcionais.

### Controles

| Ação | Tecla |
|---|---|
| Mover | WASD ou setas |
| Correr | Shift |
| Agachar | Q |
| Interagir (toque ou segurar, conforme a situação) | E |
| Alternar lanterna | L |
| Alternar rádio | R |
| Itens do inventário | 1–5 |
| Pausar | Esc |

As instruções também estão disponíveis no menu **Como Jogar** dentro do jogo.

## Rodar localmente

Requer Node.js e pnpm. No terminal, a partir da raiz do repositório:

```sh
cd playable-demo
pnpm install --frozen-lockfile
pnpm dev
```

O Vite mostrará o endereço local para abrir no navegador. Para gerar os arquivos estáticos, use `pnpm build`.

## Verificações automatizadas

- `pnpm typecheck`: passou.
- `pnpm test`: 29/29 testes passaram.
- `pnpm build`: passou; transferência estimada de 2,13 MB, incluindo a imagem de prévia social.
- `pnpm sim:reach`: 136/136 verificações passaram.
- `pnpm sim:nav` no estado bloqueado encontra 23/27 interativos; os quatro inacessíveis são os três consoles e a nota da Sala dos Sistemas opcional. Com essa porta aberta (`pnpm sim:nav -- --doors open`), 27/27 interativos e todas as salas são alcançáveis.
- QA profundo no navegador: passou, incluindo a regressão da recarga repetida de oxigênio pelo manípulo de ventilação.
- Uma partida completa automatizada, sem teletransportes e com Eco ativa, passou: três geradores e fuga concluídos, sem travamentos, sem uso de desencravar e sem frames dentro de colisores; houve duas mortes durante a partida.

Esses resultados são testes automatizados, não um playtest humano. Ainda é necessário testar em hardware real para avaliar desempenho, conforto e clareza das instruções.

## Publicação e baseline

O workflow compila `playable-demo/` e envia somente os arquivos estáticos do jogo para GitHub Pages. O repositório é público e não houve gasto para publicar. A disponibilidade gratuita por seis meses não é garantida. A baseline de desenvolvimento original foi preservada separadamente da cópia de trabalho.
