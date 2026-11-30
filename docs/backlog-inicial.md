# Backlog inicial da Demo

Use este arquivo como backlog de coordenação até haver projeto Godot e issues suficientes. Cada tarefa deve ter um responsável e estimativa depois de confirmada a capacidade semanal da equipe.

## M0 — Preparação

- [ ] **B-001** Confirmar escopo público: 10–15 min, 1 gerador, 4 conjuntos, 1 final. — depende de decisão de direção/produção.
- [ ] **B-002** Definir PC Windows de referência para 1080p/60 FPS. — bloqueia aceite de performance.
- [ ] **B-003** Confirmar equipe/disponibilidade, versão exata do Godot 4.7 e templates. — bloqueia cronograma detalhado/CI.
- [ ] **B-004** Confirmar acesso Steamworks e responsável por página/build. — iniciar cedo; não bloqueia greybox.
- [ ] **B-005** Definir padrão de nomes/pastas, branches e política LFS. — antes dos binários de produção.

## M1 — Greybox da rota

- [ ] **B-101** Criar projeto Godot e cena de teste com movimento/câmera em primeira pessoa.
- [ ] **B-102** Greyboxar Serviço, Som/Gerador 1, Praça, Ventilação/Segurança e Saída como grafo navegável.
- [ ] **B-103** Criar rota principal e bifurcação (atalho exposto vs contorno), portas e limites.
- [ ] **B-104** Implementar controles previstos e prompts; checar ausência de F/V/K/C.
- [ ] **B-105** Adicionar spawn, relógio simples, interações e saída bloqueada.
- [ ] **B-106** Revisar cobertura, linhas de visão e esconderijo no mapa cinza.

## M2 — Ciclo principal

- [ ] **B-201** Publicar eventos de ruído por origem/intensidade/tempo.
- [ ] **B-202** Implementar Eco: investigar ruído, perseguir visão, buscar, resfriar e retomar.
- [ ] **B-203** Comunicar estados por som/luz/relógio, inclusive enquanto o jogador se esconde.
- [ ] **B-204** Fazer isca sem contato visual atrair investigação, não perseguição automática.
- [ ] **B-205** Ativar Gerador 1, produzir consequência de áudio e liberar a saída.
- [ ] **B-206** Implementar fim da Demo e reinício consistente.
- [ ] **B-207** Tornar seed e eventos determinísticos para regressão.
- [ ] **B-208** Criar painel de debug interno para estado/destino/timers da Eco.

## M3 — Validação e congelamento

- [ ] **B-301** Rodar a rota do início ao fim com arte provisória.
- [ ] **B-302** Testar a janela de resfriamento de aproximadamente 25 s e sua leitura.
- [ ] **B-303** Fazer teste observado sem instrução oral e registrar confusões.
- [ ] **B-304** Medir duração e ajustar percurso para 10–15 min.
- [ ] **B-305** Revisar o backlog; aprovar apenas mudanças que reforçam o ciclo; registrar scope lock.

## M4 — Conteúdo final (somente após B-305)

- [ ] **B-401** Aplicar estilo visual aos quatro conjuntos aprovados.
- [ ] **B-402** Gravar/montar sinais sonoros distintos de aproximação, busca e resfriamento.
- [ ] **B-403** Finalizar feedback da lanterna e do rádio após teste de entendimento.
- [ ] **B-404** Criar sinalização ambiental e prompts contextuais mínimos.
- [ ] **B-405** Adicionar a vista da Plataforma e identidade sonora/visual do metrô sem abrir a ala.

## M5/M6 — Qualidade e Steam

- [ ] **B-501** Adicionar testes lógicos/headless da Eco, gerador, portas e saída.
- [ ] **B-502** Automatizar build Windows em CI depois de fixar versão e templates.
- [ ] **B-503** Rodar 10 execuções de seed fixa e corrigir Eco presa/objetivos ignorados.
- [ ] **B-504** Rodar teste de resistência de 30 minutos e testar reinício/softlocks.
- [ ] **B-505** Validar 1080p/60 FPS no PC de referência e registrar resultados.
- [ ] **B-506** Revisar controles/tutorial e conferir que F/V/K/C não aparecem.
- [ ] **B-507** Preparar capturas/texto/build candidata e validar no fluxo Steamworks.
- [ ] **B-508** Decidir data de lançamento só após aprovação técnica, material pronto e dependências Steamworks confirmadas.

## Regra de entrada de novas tarefas

Toda tarefa nova deve declarar qual critério da Demo melhora, esforço aproximado e dependência. Se não melhora a leitura da Eco, o ciclo, a clareza do objetivo ou a confiabilidade do build, fica em “depois da Demo”.
