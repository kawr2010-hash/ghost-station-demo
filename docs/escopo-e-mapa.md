# Escopo e leitura da planta

## Estado da baseline e propósito do mapa

A build web jogável atual usa Three.js/Vite, mas sua topologia **ainda não segue a planta desenhada**. A planta original é o alvo de revisão do Level Design e o mapa-mestre para expansão; não é uma descrição do mapa atual. O blockout anotado em [`blockout-proposto.md`](blockout-proposto.md) é uma hipótese visual não aprovada.

Um playthrough automatizado em Chromium 151/WebGL2 ativo abriu título/objetivo, aceitou W e percorreu três geradores, três consoles, perseguições e extração, chegando aos créditos em 5min55s. Observou 6 mortes, 7 perseguições e 1 travamento breve, sem softlock/desencravar; sem erro fatal de JS. O 403 externo do Amplitude não teve impacto. A 800×450, SwiftShader marcou ~2,7 FPS por software, não GPU física. O percurso não comprova clareza/duração humana; comparar a topologia com GDD/planta e fazer playtest humano seguem pendentes. Ver [registro completo](playthrough-automatizado.md).

## Durações e marcos

| Escopo | Alvo | Status |
|---|---:|---|
| Protótipo interno | 10–15 min | Primeiro alvo para validar o ciclo; escopo formal de um gerador. |
| Demo pública Steam | 20–30 min | Escopo formal: três geradores e fuga sudoeste. Duração é hipótese a medir por playtest humano; ainda não há build Steam confirmada. |
| GDD original | 50–90 min; acima de 2 h é alerta | Referência de ritmo da visão ampliada original. Não é critério simultâneo de aceite da Demo curta. |

A diferença entre esses tempos precisa ser reconciliada com playtest e comparação de conteúdo. Ver [`ritmo-e-duracao.md`](ritmo-e-duracao.md).

## Energia: referência do GDD

O GDD descreve a energia da **estação** como progressão por três geradores em extremidades distintas. Podem ser ativados em qualquer ordem; cada gerador conta uma vez; o estado progride de 0/3 a 3/3; ao chegar a 3/3, a estação recupera energia e a saída sudoeste libera. Cada ativação gera ruído crítico. Energia não é bateria consumível do jogador, e a Sala dos Sistemas não é um pré-requisito de fuga no GDD.

Isso é referência de design para o mapa-mestre, não afirmação de implementação na build atual. Direção/Produção decidiu formalmente três geradores e fuga sudoeste para a futura Demo Steam; o protótipo interno terá um gerador. Não reduzir a Demo a um gerador por inferência silenciosa.

A revisão do Lead reafirma três geradores como intenção do jogo completo/mapa-mestre; escopos anteriores sugeriram um para a Demo Steam. A alternativa pública de um foi substituída pela decisão formal de três. A comparação da topologia e um playtest humano ainda devem medir a duração e confrontar a hipótese de 20–30 min com os 50–90 min do GDD.

## Leitura da planta original

A malha é assimétrica, com loops e alas de função distinta. Elementos de referência: Sala de Serviço e Saída no sul; Gerador 3 a sudoeste; Gerador 1, Sala de Som e Ventilação no sudeste; Gerador 2 e servidores no noroeste; Plataforma dos Trens no eixo central-norte; Praça de Alimentação no centro; Bilheteria e comércio a oeste; Segurança, Ventilação e Armazém a leste; Sala dos Sistemas ao norte.

A planta deve orientar revisão de adjacências, loops, marcos, cobertura, portas e rotas de retorno. Não abrir todas as áreas automaticamente: o recorte é uma decisão posterior baseada em playtest.

## Blockout compacto: hipótese a validar

A imagem revisada de [`blockout-proposto.md`](blockout-proposto.md) apresenta Serviço → Som/Gerador 1 → uma bifurcação Praça (atalho exposto) versus Ventilação/Segurança (contorno) → Espera/Saída. A proposta trata a Plataforma como marco visual bloqueado.

A conexão direta **Gerador 1 → Praça** desenhada é hipotética e não consta da planta original; precisa de validação em greybox e de confirmação de portas/proporções. Se não fizer sentido, refazer a bifurcação com conexões presentes na planta. Não aprovar a arte nem alterar código nesta etapa.

## Regras de revisão

- Design/Level Design deve confirmar todas as adjacências propostas sobre a planta original, começando pelo conector Gerador 1–Praça.
- QA deve verificar conectividade, loops, distribuição de itens, rotas de retorno e ausência de softlock em ordens variáveis de geradores.
- Uma única rota alternativa precisa oferecer escolha real de risco/tempo/cobertura; não deve ser apresentada como sempre segura.
- Portas fechadas e ramais sem saída precisam comunicar intenção e não parecer colisão ou conteúdo faltante.
- O escopo público de três geradores e fuga sudoeste está decidido; o playtest humano mede clareza e duração e a comparação com o GDD/planta valida o recorte espacial, não o número de geradores.
- Nenhuma alteração de código ou migração de engine faz parte desta etapa.

## Referências

- [GDD original](../reference/ghost-station-gdd.pdf)
- [Planta desenhada original](../reference/ghost-station-map-original.jpg)
- [Blockout proposto, não aprovado](blockout-proposto.md)
- [Estado da baseline web](estado-da-baseline-web.md)
