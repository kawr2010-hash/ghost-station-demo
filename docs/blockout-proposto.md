# Blockout de ambientes — estudo não aprovado

**Status: proposta para revisão de Level Design.** Este estudo visual é uma marcação conceitual sobre a planta original; não é mapa final, não descreve a build web atual e não autoriza mudanças de código.

![Estudo conceitual de blockout sobre a planta original](../proposals/planta-mestra-blockout-nao-aprovado.png)

## O que a proposta ilustra

O recorte compacto parte da Sala de Serviço, apresenta a Sala de Som/Gerador 1 como objetivo candidato e sugere uma bifurcação visual entre a Praça e Ventilação/Segurança, terminando na Sala de Espera/Saída. A Plataforma aparece como silhueta visual fechada. Isso é somente um estudo de blockout não aprovado: as bifurcações desenhadas não confirmam conexões físicas nem podem ser implementadas por inferência; a imagem também não representa o mapa completo da Demo pública de três geradores.

A ligação direta **Gerador 1 → Praça** desenhada nesta proposta não consta da planta original e **não está aprovada**. Não a contar, testar como rota implementada ou adicionar ao blockout sem evidência visual clara e nova aprovação explícita. Este estudo visual é material histórico de proposta, não autorização para alterar a topologia; a única nova conexão atualmente aprovada é Praça–Plataforma.

## Decisões formais e pontos de blockout ainda abertos

- O protótipo interno de 10–15 minutos usa um gerador; o Gerador 1 é apenas uma localização candidata, a confirmar no greybox.
- A decisão formal da Demo pública é três geradores e fuga sudoeste. A duração de 20–30 minutos é hipótese a medir por playtest humano, não compromisso; comparar com os 50–90 minutos do GDD usando dados das primeiras partidas.
- O blockout não está aprovado, e as funções/silhuetas sugeridas são hipóteses de leitura espacial.
- Não alterar o código da baseline nesta etapa.

## Regra de energia do GDD a preservar como referência

O GDD descreve progressão da estação por três geradores nas extremidades, em qualquer ordem: cada um conta uma vez, o estado vai de 0/3 a 3/3, e 3/3 restaura a energia e libera a saída sudoeste. Energia não é bateria consumível do jogador; a Sala dos Sistemas não é pré-requisito de fuga no GDD. O recorte do blockout não deve redefinir essas regras sem decisão explícita.

## Próxima revisão

Design e Level Design devem sobrepor o trajeto proposto à planta original, confirmar cada adjacência, verificar conectividade e softlocks, e comparar o caminho de volta com a rota alternativa. A contagem pública de três geradores já foi decidida; esta revisão valida conexões, recorte, rota alternativa e extração. Qualquer mudança de escopo exige nova decisão formal.

Referências: [planta original](../reference/ghost-station-map-original.jpg), [GDD original](../reference/ghost-station-gdd.pdf) e [estado da baseline web](estado-da-baseline-web.md).
