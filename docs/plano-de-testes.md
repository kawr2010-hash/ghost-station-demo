# Plano de testes — Ghost Station

## Objetivo e estágios

Validar primeiro um protótipo interno de 10–15 minutos com um gerador. A decisão formal da futura Demo Steam é três geradores e fuga sudoeste. A faixa de 20–30 minutos é hipótese a medir em playtest humano e comparar por dados com a referência do GDD de 50–90 minutos; acima de 2 horas é alerta do GDD. Não tratar os tempos como critérios simultâneos.

Não alterar código nesta etapa. Comparar a baseline web com GDD/planta e realizar playtest humano; a decisão de três geradores na Demo e um no protótipo já foi formalizada e não está pendente desse teste.

## Estado da baseline e condições

A build web jogável usa Three.js/Vite e save local via `localStorage`. O mapa atual não segue a planta desenhada. Playthrough automatizado em Chromium 151/WebGL2 ativo abriu título/objetivo, aceitou W e percorreu três geradores, três consoles, perseguições e extração, chegando aos créditos em 5min55s de tempo de jogo. Observou 6 mortes, 7 perseguições e 1 travamento breve, sem softlock/desencravar; sem erro fatal de JS. O 403 externo do Amplitude não teve impacto. Em 800×450 com SwiftShader: ~2,7 FPS por software, não GPU física. Playtest humano e comparação espacial permanecem pendentes; detalhes em [registro técnico](playthrough-automatizado.md).

`pnpm typecheck` isolado passou com exit 0, e 28 testes foram aprovados; a suíte completa ainda termina com `EMFILE` nos watchers do preview. O gate geral de QA continua aberto. Repetir em condição controlada e registrar a saída completa antes de afirmar QA limpo.

Registrar build, navegador, suporte WebGL2, sistema, hardware, controles, configuração de acessibilidade e armazenamento. Fazer teste sem ensinar a solução; gravação somente com consentimento. Separar claramente fatos observados na baseline de hipóteses derivadas do GDD.

## Matriz mínima

| Área | Teste executável | Resultado esperado / observação |
|---|---|---|
| Inicialização | Abrir em browser compatível com WebGL2; repetir no harness que bloqueia WebGL2 se necessário. | Registrar se a página e a estação iniciam. Falha exclusiva do harness não é falha confirmada do jogo. |
| Playthrough automatizado reportado | Chromium 151/WebGL2 ativo; completar três geradores, três consoles, perseguições e extração. | Créditos em 5min55s; 6 mortes, 7 perseguições e 1 travamento breve; sem softlock/desencravar; sem erro fatal de JS. 403 Amplitude sem impacto. 800×450 SwiftShader ~2,7 FPS (software). Não valida duração/clareza humana nem FPS em GPU física. |
| Controles | WASD/setas, Shift, Q, E, L/R, 1–5, Esc em movimento, interação, menus e reinício. | Correspondem a prompts; nenhuma ação exige F/V/K/C. |
| Mapa atual | Registrar a topologia real da baseline e compará-la com a planta original. | Não presumir que a build segue o desenho; documentar adjacências e divergências. |
| Save | Completar/alterar progresso e reabrir no mesmo navegador; abrir em outro ambiente. | Confirmar persistência local e ausência de sincronização entre dispositivos. |
| Energia GDD | Ativar os três geradores em ordens diferentes, testar cada um uma vez e verificar estados 0/3→3/3. | Como proposta do GDD: todos são aceitos em qualquer ordem; 3/3 restaura energia e abre a saída sudoeste; não exige Sala dos Sistemas. Comparar com baseline sem presumir que a proposta já esteja implementada. |
| Itens | Variar distribuição/localização de itens e cruzar com as ordens de gerador. | Nenhuma seed/ordem deve produzir softlock; registrar se a falta de um item impede o ciclo e qual feedback aparece. |
| Ruído | Correr, ativar gerador e criar isca sem contato visual. | Ruído sem percepção visual leva à investigação; ativação do gerador é um evento crítico; anotar reação, direção e tempo. |
| Visão e perseguição | Criar contato visual em rota e durante interceptação. | Chase começa apenas com percepção real conforme a proposta; comparar com awareness visual contínua atual. |
| Rotas repetidas | Testar a baseline com três entradas na mesma zona dentro de 45 s e uma quarta entrada; variar intervalo/rota. | Registrar a regra atual (emboscada após repetição) sem misturá-la com a previsão de 4ª entrada do GDD. Sem teleporte nem punição impossível de antecipar. |
| Busca/resfriamento | Após busca, permanecer sem novos estímulos e observar a Eco. | Registrar busca atual (~6 s) separadamente da proposta GDD (~25 s de queda sem estímulos); sem countdown explícito na direção futura. |
| Morte/reinício | Morrer durante exploração, após ruído, em armário e perto de objetivo; reiniciar. | Estado, inventário, portas, timers e objetivo ficam consistentes; sem loops de morte/softlock. |
| Esconderijos | Entrar/sair, esperar, observar, repetir ruído enquanto oculto. | Cobertura é legível e útil, mas não invulnerabilidade; saída não prende o jogador em geometria. |
| Mapa/blockout | Validar loops, conectividade, rotas de ida/volta, portas e a ligação G1→Praça proposta. | O conector é confirmado no greybox ou removido; nenhum ramal essencial fica desconectado. |
| Extração | Tentar saída antes/depois do estado de energia e por mais de uma rota. | Saída bloqueada/liberada com feedback claro; sem exigir a Sala dos Sistemas sem fundamento no GDD. |
| Acessibilidade | Reduzir volume, testar mono, captions, suporte visual de sinais e flashes; inspecionar textos/prompts. | SFX críticos legíveis; sinais não dependem só de cor/pan; registrar leitor de tela como pendência se não houver suporte. |
| Compatibilidade | Testar hardware real, Safari/iOS e Firefox. | Ainda pendentes até haver execução registrada; não anunciar como suportados antes do teste. |

## Eco: proposta a validar

Tratar awareness de percepção imediata e confiança por setor como camadas distintas. A baseline reportada usa awareness visual contínua para chase, emboscada após três entradas na mesma zona em 45 s e busca de cerca de 6 s. O GDD propõe confiança por setor (~85% limiar interno), influência de ruído/visitas, previsão/interceptação da quarta entrada, isca/ancoragem e resfriamento sem estímulos perto de 25 s.

Esse gap não é bug automaticamente. Em testes de direção futura, a Eco deve investigar ruído sem visão, perseguir após percepção real, não conhecer posição sem pista, não atravessar paredes e dar oportunidade de reação. Não expor números internos, setas, marcadores, countdown ou alertas persistentes.

## Roteiro curto de playtest

1. Confirmar consentimento e explicar apenas que é um jogo de terror em metrô; não apontar o objetivo.
2. Observar início e controles sem coaching; anotar primeiro objetivo inferido, confusões e compreensão de prompts.
3. Deixar o participante jogar até completar ou até o limite do teste; observar rota, uso de ruído, pistas, armários, morte e retorno.
4. Perguntar: “O que você achou que a Eco percebeu?”, “Por que escolheu esse caminho?”, “O que mudou quando repetiu a rota?” e “O que destravou a saída?”.
5. Registrar se a pessoa consegue distinguir baseline de proposta quando fizer teste de design; corrigir antes de adicionar conteúdo.

## Metas iniciais para validação humana

São limiares sugeridos, não resultados observados: em amostra de 5 participantes, pelo menos 4 identificam o objetivo e a saída sem explicação externa; pelo menos 4 interpretam duas famílias de pistas; pelo menos 3 percebem risco de repetição e explicam uma escolha de contrajogo; nenhum fica softlocked. Medir o tempo individual da Demo de três geradores; comparar a distribuição resultante com a hipótese de 20–30 min e o GDD de 50–90 min. A decisão do número de geradores já é três para Demo e um para protótipo.

## Severidade e pronto

**S0 bloqueador:** impede iniciar/concluir, crash ou softlock. **S1 crítico:** quebra objetivo, energia, IA legível ou saída. **S2 alto:** contorno possível, mas mecânica/prompt essencial confunde. **S3 médio:** erro localizado sem bloqueio. **S4 baixo:** cosmético/editorial.

O gate interno exige execução real com participantes em browser compatível, testes de energia/ordem/itens, conectividade, controle, Eco, morte e saída sem bloqueador. O gate para Demo pública requer avaliação humana da clareza e duração da versão de três geradores, QA limpo e feedback legível; os 20–30 min são hipótese até haver dados. Nenhuma afirmação de publicação/compatibilidade sem evidência.
