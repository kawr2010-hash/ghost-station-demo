# Plano de produção — Demo de Ghost Station

## Resumo executivo

**Plano-base: 10 semanas de trabalho + 1–2 semanas de contingência**, contadas depois do alinhamento inicial. É uma estimativa de coordenação, não uma data de lançamento prometida. Pressupõe 1–2 pessoas de programação com familiaridade em Godot, direção de design/produção disponível e arte/áudio feitos internamente ou com ferramentas já disponíveis. **Não inclui contratação nem gasto externo.** Com uma pessoa desenvolvendo praticamente tudo, replanejar para aproximadamente 12–16 semanas após medir a capacidade real.

A sequência crítica é: **greybox → ciclo jogável → teste da Eco → congelamento do escopo → arte/áudio final → QA/build → materiais e publicação Steam**. Arte final e expansão do mapa não podem mascarar um ciclo que ainda não funciona.

## Cronograma relativo

| Janela | Marco e trabalho | Dependências / saída verificável |
|---|---|---|
| **Pré-semana (2–3 dias)** | Alinhar escopo, dono de cada sistema, PC de referência, formato de teste e convenção do repositório. Registrar decisões. | Aprovação do recorte; máquina de referência definida; nada de serviços pagos novos. |
| **Semanas 1–2** | **M1 — Rota em greybox.** Sala de Serviço, Sala de Som/Gerador 1, nó da Praça, contorno Ventilação/Segurança e saída; colisões, portas, iluminação provisória, controles e grafo de salas. | Depende do recorte. Saída: jogador percorre a rota e entende as opções de caminho sem arte final. |
| **Semanas 3–4** | **M2 — Ciclo principal funcional.** Ruído/isca, ocultação, sinais da Eco, objetivo de um gerador, retorno e saída; relógio; seed fixa; módulos desacoplados. | Depende de M1. Saída: uma partida completa de ponta a ponta com arte provisória e sem depender de conteúdo extra. |
| **Semana 5** | **M3 — Validação e trava de escopo.** Testes internos e com jogadores disponíveis; ajustar duração, telemetria e legibilidade da Eco. Decidir o que fica, muda ou é cortado. | M2 precisa funcionar. **Gate:** não iniciar produção de arte/áudio final antes de passar os critérios de ciclo e entendimento. Se falhar, usar a contingência para corrigir, não abrir o mapa. |
| **Semanas 6–7** | **M4 — Arte, áudio e onboarding.** Aplicar direção visual, sons/sinais da Eco, feedback de lanterna/rádio, placas de infraestrutura, tutorial contextual e iluminação final. | Depende de M3. Conteúdo limitado aos quatro conjuntos e aos sinais necessários para ensinar o ciclo. |
| **Semanas 8–9** | **M5 — Polimento e QA.** Ajustes de ritmo/dificuldade, acessibilidade básica, bugs, otimização, testes de 30 minutos, automação de testes lógicos e build Windows em CI. | Depende de M4 e de templates de exportação disponíveis. Saída: candidata estável, 60 FPS em 1080p no PC de referência e sem bloqueios conhecidos. |
| **Semana 10** | **M6 — Candidata Steam.** Capturas, texto, controles, trailer curto se houver capacidade interna, build de teste, checklist da página e preparação do lançamento da Demo. | Depende de M5 e do acesso/configuração Steamworks. Prazo de revisão ou aprovação da plataforma é externo e não está incluído. |
| **Contingência (1–2 semanas)** | Reservada para falhas de compreensão da Eco, correções técnicas, exportação ou feedback de playtest. | Não é uma janela para adicionar geradores, alas ou sistemas sem passar por nova decisão de escopo. |

### Dependências que não podem ser invertidas

1. **Escopo e PC de referência** vêm antes da estimativa final e da configuração do build.
2. **Grafo e greybox** vêm antes de calibrar percurso, tempos e cobertura.
3. **Ruído, busca, ocultação e resfriamento da Eco** vêm antes de qualquer produção final de áudio que dependa desses estados.
4. **Gerador e saída integrados ao ciclo** vêm antes do teste de duração.
5. **Teste do ciclo e trava de escopo** vêm antes de fechar arte/áudio e abrir conteúdo adicional.
6. **Build Windows reprodutível e QA** vêm antes de preparar a candidata de publicação.
7. **Steamworks, página e metadados** são dependências externas para lançamento; confirmar cedo, mas não presumir prazo de aprovação.

## Caminho crítico e paralelismo permitido

- Caminho crítico: **M0 → M1 → M2 → M3 → M4 → M5 → M6**.
- Durante M1–M2, direção de arte pode preparar referências e testes descartáveis; não deve produzir um conjunto grande de assets finais.
- Durante M3, produção pode rascunhar texto/capturas de referência da página; materiais finais dependem de a direção visual e o build estarem estáveis.
- O teste interno de 20–30 minutos sugerido pela equipe técnica é um **ensaio da vertical slice** (repetição, leitura e robustez), não a duração prometida da Demo pública. O soak de 30 minutos também é QA, não conteúdo adicional.

## Gates de decisão

- **Gate A — Greybox:** rota legível e sem bloqueios de navegação.
- **Gate B — Ciclo:** isca, sinais da Eco, esconderijo, gerador e escape funcionam juntos.
- **Gate C — Trava:** duração pública 10–15 min; jogadores entendem como ruído, busca e resfriamento se relacionam; escopo fixado.
- **Gate D — Candidata:** 10 execuções com seed fixa sem Eco presa/ignorando objetivos, teste de resistência sem softlock, desempenho aprovado e build Windows repetível.
- **Gate E — Steam:** conteúdo e build verificados no fluxo de teste da plataforma; data pública somente após dependências Steamworks confirmadas.

## Premissas a confirmar no início

- Disponibilidade semanal real de programação, design, arte, áudio e QA.
- PC Windows de referência (CPU/GPU/RAM) para a meta de 60 FPS em 1080p.
- Versão exata do Godot 4.7 e templates de exportação usados pela equipe.
- Acesso ao Steamworks e responsável por loja/builds.
- Se testes externos gratuitos estão disponíveis; não pressupor contratação de testers.
