# Ordens de trabalho — Ghost Station

**Ordem geral:** manter o repositório privado e preservar a baseline web, sem alterações de código ou migração nesta etapa. O autopiloto em Chromium 151/WebGL2 concluiu o percurso em 5min55s (3 geradores, 3 consoles, perseguições e extração); houve 6 mortes, 7 perseguições e 1 travamento breve, sem softlock/desencravar. Em 800×450, SwiftShader ficou em ~2,7 FPS por software. Isso não substitui playtest humano nem mede GPU física. Comparar baseline/GDD/planta e medir em humanos o protótipo de um gerador (10–15 min) e a hipótese 20–30 min da futura Demo de três geradores/fuga sudoeste.

## Design e Level Design

- Comparar a planta original com a topologia atual da build web e registrar diferenças, sem fingir que a build já segue o desenho.
- Revisar o blockout anexado como hipótese não aprovada; confirmar cada adjacência e, em especial, validar ou remover o conector hipotético Gerador 1→Praça.
- Manter como referência do GDD a progressão de energia 0/3–3/3 por três geradores em qualquer ordem; não modelar energia como bateria nem adicionar Sala dos Sistemas como requisito de fuga.
- O protótipo interno usa um gerador. A decisão formal para a futura Demo Steam é três geradores e fuga sudoeste; validar recorte e clareza sem reabrir esse escopo por inferência.
- Propor fluxo com objetivo macro de restaurar energia e escapar, uma rota alternativa relevante e final claro; registrar hipóteses separadas de decisões.

## Sistemas/IA

- Descrever o comportamento da IA atual sem classificá-lo como bug: awareness visual contínua para chase, emboscada após três entradas na mesma zona em 45 s e busca por cerca de 6 s.
- Separar esse comportamento da proposta do GDD: confiança por setor (~85% limiar interno), ruído/visitas, previsão da quarta entrada, isca/ancoragem e perda de pressão sem estímulos perto de 25 s.
- Especificar investigação por ruído sem visão, perseguição somente após percepção real, busca sem countdown, sem teleporte, onisciência ou caminho através de paredes.
- Entregar recomendação de escopo e testes; não implementar nem substituir sistemas nesta etapa.

## Level Art, áudio e acessibilidade

- Usar a planta como alvo de revisão, não como descrição da build web existente.
- Priorizar marcos, loops e rota de volta; rejeitar adjacências não comprovadas até validação.
- Tratar a Eco como predadora, não guia: sem setas, barra numérica, marcador de posição ou alerta persistente de estado oculto.
- Propor gramática de som/movimento/ritmo; música cede a SFX críticos e a mixagem permanece legível em mono.
- Planejar captions e equivalentes visuais por textura, pose e direção, sem depender apenas de cor ou pan; reduzir flashes. Marcar tudo como direção proposta até implementação e teste.

## QA/Playtest

- Usar o registro automatizado Chromium 151/WebGL2 como smoke até créditos; realizar playtest humano sem coaching e repetir em GPU física. O harness anterior `AllowWebgl2:false` não contradiz a execução posterior.
- Revalidar a suíte que termina em `EMFILE` no watcher de preview; o `typecheck` passou isoladamente, mas o gate geral não está limpo.
- Cobrir distribuição de itens, ordem variável dos três geradores, contagem 0/3–3/3, conectividade, loops e softlocks; distinguir comportamento da baseline de critérios propostos pelo GDD.
- Testar a 3ª passagem dentro de 45 s e a 4ª entrada; repetir sem visão e com contato visual; comparar busca atual (~6 s) com proposta GDD (~25 s sem estímulos, sem countdown).
- Testar mortes, reinícios, armários, iscas, mortes/respawn, rota alternativa, saída e duração; guardar resultados como metas de teste, não como resultados observados.
- Cobrir leitor de tela, hardware real, Safari/iOS/Firefox como pendências.

## Produção/Release

- Guardar no repositório privado a baseline, originais, decisões, blockout não aprovado, resultados e versões dos documentos.
- Manter a distinção entre baseline web jogável, proposta de Godot 4.7 sem build e futura Demo Steam ainda não confirmada.
- Coordenar os gates: QA sem `EMFILE` → comparação baseline/GDD/planta → protótipo humano de 10–15 min com um gerador → playtest humano da versão futura de três geradores e fuga sudoeste; medir duração contra a hipótese 20–30 min e o GDD 50–90 min.
- Tratar 20–30 min como hipótese, não como resultado; acima de 2 h permanece alerta do GDD. O percurso automatizado de 5min55s não substitui duração humana.
- Não marcar data, orçamento, engine ou publicação como compromisso sem decisão registrada.
