# 03 — Plano de montagem: 14 dias × 6 h/dia

**Total:** 84 h. **Pressuposto:** uma pessoa, Unity 6 URP, arte modular simples, voz sintetizada ou gravada em casa. O plano assume que a estação cinzenta (greybox) é feita nos Dias 1–2 e que a arte final entra no Dia 9.

## Regra diária

| Bloco | Tempo | Uso |
| --- | --- | --- |
| Aquecimento | 15 min | Rever o marco do dia e abrir a cena de teste. |
| Implementação | 3 h 30 | Trabalho profundo, sem notificações. |
| Teste jogado | 1 h | Jogar o beat do dia, não o jogo todo. |
| Correções | 45 min | Fechar bugs do teste. |
| Fecho | 30 min | Commit, nota de 5 linhas, atualizar TODO. |

**Nunca** avances de dia com um beat que não consegues jogar de início ao fim. Um bug de interação no Dia 3 custa 10 minutos; no Dia 13 custa um dia.

## Dia 1 — Projeto, cena e escala

**Objetivo:** projeto Unity limpo, URP, uma sala cinzenta jogável.

- Criar projeto Unity 6 URP, Git + LFS, `.gitignore` para `Library/`, `Temp/`, `Logs/`.
- Estrutura de pastas de [01-arquitetura.md](01-arquitetura.md).
- `GameConfig` com velocidades e tempos.
- Bloco de entrada/elevador com medidas reais: 8 m × 12 m, pé-direito 3,4 m; elevador 2,4 m × 2,6 m.
- Player cápsula, câmara, `CharacterController`, andar/correr.
- **Teste:** andar 30 s sem atravessar paredes; correr faz mais ruído no HUD de debug.

**Marco:** “consigo andar dentro de uma sala cinzenta e ver a minha posição”.

## Dia 2 — Interação, portas e HUD

**Objetivo:** o elevador abre e o primeiro prompt funciona.

- `InteractionSystem` com raycast e `IInteractable`.
- Porta do elevador com animação simples (rotação ou deslize).
- HUD: missão, oxigénio, ventilação, inventário, prompt, subtítulos.
- `MissionSystem` com a missão `arrival`.
- `SaveSystem` a gravar o primeiro checkpoint.
- **Teste:** sair do elevador, ver “Sair do elevador”, completar `arrival.exit`, HUD muda para “O TURNO DA NOITE”.

**Marco:** primeiro checkpoint persiste depois de reiniciar o Play Mode.

## Dia 3 — Segurança, apagão e ventilação

**Objetivo:** o primeiro ato completo.

- Sala de Segurança: secretária, monitor, nota, armário.
- Terminal do turno com hold de 6 s.
- `PowerSystem.SetPhase(Blackout)` com luz vermelha e flicker.
- Breaker com hold de 2,4 s.
- Crank da ventilação com hold de 2,6 s.
- `OxygenSystem` a drenar e a reagir ao crank.
- **Teste:** fazer o turno, apagão, breaker, ventilação, relatório; morrer por asfixia se ignorar o crank.

**Marco:** 8–10 minutos de jogo contínuo sem erro de consola.

## Dia 4 — A Eco

**Objetivo:** a criatura principal torna o corredor perigoso.

- NavMesh da estação cinzenta.
- `EcoAI`: patrulha, ouvir, investigar, perseguir.
- `RouteMemory` com três passagens e emboscada na quarta.
- Lanterna chama a Eco; esconder-se quebra a linha de visão.
- Som: passos pesados, clique, respiração.
- **Teste:** atravessar o corredor três vezes; à quarta, a Eco espera no ponto cego. Esconder-se num armário e falar mata.

**Marco:** a Eco assusta sem ser injusta; o jogador consegue explicar porque foi apanhado.

## Dia 5 — Geradores e puzzles

**Objetivo:** três geradores, três puzzles, um inventário.

- `InventorySystem` com 5 slots e stack de fusíveis.
- Pickups: chave inglesa, três fusíveis, chave.
- Gerador A: lights out 3×3 + fusível + chave inglesa.
- Gerador B: gauge.
- Gerador C: sequência 4-7-1.
- HUD de puzzle: grelha, teclado, manómetro.
- **Teste:** cada puzzle resolvido por um humano; cada falha dá feedback claro.

**Marco:** os três geradores ligam e o HUD marca os três objetivos.

## Dia 6 — Chave, porta e consolas

**Objetivo:** a Sala dos Sistemas e a distribuição de energia.

- Chave no quadro de distribuição, com brilho subtil.
- Porta blindada com prompt condicional (“precisas da chave”).
- Três consolas: sequência 2-9-4, gauge, lights out.
- `PowerSystem.SetPhase(Distribution)`.
- **Teste:** sem chave, a porta não abre; com chave, abre; as três consolas concluem.

**Marco:** a fase 3 de energia está visível e audível.

## Dia 7 — Perseguição, QTE e ending

**Objetivo:** fechar a demo.

- Trigger de saída da Sala dos Sistemas → `EcoAI.ForceChase`.
- Corredor de fuga com duas portas que fecham atrás do jogador.
- Painel da saída com QTE de 1,55 s.
- Falha → morte; sucesso → porta blindada fecha, portão abre.
- Aparição final, frase **“Nós veremos em breve.”**, fade, créditos, mensagem de demo.
- **Teste:** QTE falhado e bem-sucedido; ending volta ao menu.

**Marco:** demo completa do elevador aos créditos, sem atalhos.

## Dia 8 — Observadora, Criatura dos Armários e rádios

**Objetivo:** os três sistemas de horror e os seis sistemas pedidos.

- `ObserverAI` na ventilação; nunca ataca; dá informação.
- `WardrobeCreature` com verificação de 3 perguntas e respostas ilógicas.
- Microfone: medir nível, abrir armário se falar escondido.
- `RadioSystem` com três canais e comandos.
- Objetivos opcionais: entregar radinho ao Lucas, contactar o Interfone.
- **Teste:** falar escondido mata; verificar dois armários conclui; os três canais respondem.

**Marco:** os seis sistemas do brief estão jogáveis.

## Dia 9 — Arte e iluminação

**Objetivo:** a estação deixa de ser cinzenta.

- Materiais: azulejo sujo, betão húmido, metal oxidado, madeira, cartão.
- Kit modular: paredes, pilares, tetos, portas, grades, vagões.
- Iluminação: luz principal fria, emergência vermelha, lâmpadas âmbar, fog volumétrico.
- Decalques: cartazes, números de plataforma, riscos, ferrugem.
- **Teste:** cada área é reconhecível numa captura sem HUD.

**Marco:** o jogo tem identidade visual própria, não “asset store”.

## Dia 10 — Áudio e voz

**Objetivo:** o som faz metade do terror.

- Ambiente por zona: zumbido, gotejamento, ventoinhas, metal.
- Passos por superfície; correr e andar com volumes diferentes.
- Portas, breaker, crank, geradores, rádio, QTE.
- Vozes: Lucas, Passageira, Interfone, Eco, Criatura.
- Mixer: ducking da música quando há voz; limiter no master.
- **Teste:** jogar com auscultadores; nenhum som corta ou satura.

**Marco:** jogar de olhos fechados durante 10 s ainda dá informação.

## Dia 11 — UI, acessibilidade e definições

**Objetivo:** a interface parece um sistema de estação, não um template.

- HUD final: missão, objetivos, oxigénio, ventilação, ruído, lanterna, inventário, rádio.
- Ecrãs: título, briefing, pausa, definições, ajuda, créditos, morte, ending.
- Definições: volume, sensibilidade, inverter Y, qualidade, movimento reduzido, voz.
- Acessibilidade: legendas, contraste, tamanho de texto, QTE com duração ajustável.
- **Teste:** 1280×720, 1920×1080 e 16:10; teclado e rato.

**Marco:** nenhuma string em inglês; tudo em pt-PT.

## Dia 12 — Otimização e build

**Objetivo:** correr bem em WebGL e num PC modesto.

- Static batching, GPU instancing, LOD, oclusão.
- Luzes: máximo 4 sombras dinâmicas; resto baked.
- Texturas: 1024 para ambiente, 512 para props; compressão.
- Build WebGL: compressão Brotli, sem threads se o hosting não suportar.
- Build Windows.
- **Teste:** 30 fps mínimos em WebGL; 60 fps num GPU de 2019.

**Marco:** build jogável fora do Editor.

## Dia 13 — QA e correções

**Objetivo:** zero bugs bloqueantes.

- Jogar a demo três vezes: devagar, a correr, a tentar partir tudo.
- Testar morte em cada ato; confirmar que os checkpoints ficam.
- Testar QTE falhado, rádio sem bateria, armário ocupado, oxigénio a zero.
- Corrigir apenas bugs reproduzíveis; anotar o resto.
- **Teste:** 45 min sem crash, sem softlock, sem prompt preso.

**Marco:** demo estável.

## Dia 14 — Buffer, captura e entrega

**Objetivo:** margem e materiais de divulgação.

- 3 h de buffer para o bug que apareceu no Dia 13.
- Captura de 60–90 s: elevador, apagão, Eco, gerador, perseguição, frase final.
- OG cover, favicon, descrição, créditos.
- Tag `v1.0-demo`, build final, README com controlos.

**Marco:** pacote pronto a publicar.

## Critérios de aceitação da demo

1. O jogador sai do elevador e completa o turno sem instruções externas.
2. O apagão muda a iluminação e o HUD de forma inequívoca.
3. A Eco é vista antes de ser perigosa; a primeira perseguição é sobrevivível.
4. Os três geradores exigem três puzzles diferentes.
5. A chave e a porta dos sistemas têm prompts condicionais claros.
6. A perseguição termina num QTE de 1,55 s.
7. A frase final é exatamente **“Nós veremos em breve.”**
8. Os créditos incluem **“Obrigado por ver a nossa Demonstração”**.
9. Morrer repõe o início sem itens, mas mantém missões.
10. A demo dura 25–40 minutos e não tem Finais 1 ou 3.

## Riscos e mitigação

| Risco | Probabilidade | Mitigação |
| --- | --- | --- |
| NavMesh mal construído | Média | Greybox com `NavMeshSurface` e testes de path desde o Dia 4. |
| IA injusta | Média | Raio de visão generoso para o jogador, tempo de fuga, esconderijos funcionais. |
| Puzzles frustrantes | Média | Feedback imediato, solução impressa no cenário, reset sem custo. |
| WebGL lento | Alta | Qualidade baixa por defeito, sombras baked, luzes limitadas. |
| Microfone indisponível | Alta | O microfone é opcional; ações de voz podem ser substituídas por controles visuais quando o projeto for montado. |
| Vozes artificiais | Média | Processar com filtro e reverb; assumir a estranheza como estética. |
