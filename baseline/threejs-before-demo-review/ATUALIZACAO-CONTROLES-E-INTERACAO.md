# Ghost Station Demo — atualização de controles e interação

## Alterações

**Controles.** WASD/setas andam; Shift segurado corre; Q segurado agacha; E aciona interações rápidas e longas; L e R alternam lanterna e rádio; 1–5 selecionam itens; Esc pausa. O menu inclui **DESENCRAVAR POSIÇÃO**. F, V, K e C não fazem parte do mapa principal de teclado.

**Interações.** E funciona com qualquer item equipado onde não há requisito específico. Geradores e a porta da Sala dos Sistemas verificam os itens necessários e exibem um aviso visual curto se estiverem faltando ou não equipados. As três perguntas dos armários são feitas do lado de fora por voz ou pelos controles 1–3; E abre o armário, com risco de emboscada do Mimic se a verificação não for feita.

**Fluxo e estado.** Corrigidos avisos e prompts que persistiam após reinício, instruções e progresso visual de ações seguradas, reutilização da manivela, ordem das consolas e desbloqueio da saída. Ao renascer, oxigênio e ventilação são preservados; se o oxigênio chegou a zero, há uma reserva mínima de 18%, sem restaurar artificialmente a ventilação. O “Como Jogar”, prompts, README e documentação Unity também foram atualizados.

**Unity.** Atualizados os scripts C# de jogador, interação, HUD, oxigênio e direção do jogo, além do pacote de documentação/scripts incluído no ZIP.

## Verificações executadas

`pnpm test`: **28 testes passaram** (19 de núcleo e 9 de pré-visualização). `pnpm typecheck`, `pnpm run manus:build-source` e `pnpm smoke` passaram. O `pnpm qa:deep` aprovou **17 cenários**, incluindo reinício/retomada, respawn, armários, sequência das consolas, saída e viewport móvel.

No teste adicional de navegador, Q agachou enquanto pressionado e voltou ao normal ao soltar; Esc abriu a pausa; **DESENCRAVAR POSIÇÃO** corrigiu a posição e retomou o jogo. E mostrou 10% após 0,25 s segurado na manivela e completou a ação ao atingir o tempo necessário. Uma busca no mapa de teclas e nos scripts Unity não encontrou bindings ativos para F, V, K ou C.

## Ainda não confirmado

Os scripts C# e a documentação Unity foram atualizados, mas não foi montada nem executada uma cena Unity. A ligação de campos de UI, prefabs e referências deve ser conferida no Inspector e compilada no projeto Unity de destino; os gates de itens e as referências finais dos objetos não foram validados numa cena Unity, embora a regra correspondente da demo web tenha passado por typecheck e build.

Também não foram testados o microfone físico nem as permissões de áudio do navegador. A interface e a alternativa de perguntas pelos controles foram verificadas no QA.
