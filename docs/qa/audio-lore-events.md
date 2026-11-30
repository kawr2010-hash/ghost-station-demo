# Ghost Station — mapa de eventos sonoros da Demo

**Estado:** mapa/especificação de implementação; a prova ainda não está validada. QA acústico e playtest humano permanecem pendentes; falas e lore continuam não canônicas. Este documento descreve a implementação na branch isolada, sem alterar o GDD, a planta-mestre ou a baseline original.

## Eventos implementados

| Evento | Gatilho/estado real | Área ou momento | Som e caption/alternativa visual | Intenção / prioridade |
|---|---|---|---|---|
| Cama dos trilhos | Zona `wagon` do mapa | Pátio dos vagões | Camada grave procedural de trilhos; não imita atividade da Eco | Identidade espacial abaixo de ameaça e interação |
| Cama da ventilação | Zona `vent` | Sala de Ventilação | Ruído filtrado e tons baixos procedurais | Infraestrutura sem competir com pistas da Eco |
| Cama de energia | Zona `power` | Sala de Energia | Tons elétricos e ruído filtrado procedurais | Identidade do setor; não indica perigo nem progresso |
| Bolsões de silêncio | Distância curta de três referências já existentes | Banco do Pátio, ventoinha e nota da Sala de Energia | Atenuação suave só da ambiência | Pausas de tensão sem introduzir área ou regra nova |
| Investigação | Transição real para `investigate`, depois de ruído ouvido pela Eco | Onde a Eco estiver | Dois pulsos fixos, pan/distância aproximados; caption descreve “dois pulsos ocos” e alcance/direção aproximados | Cue toca só com o estado real; prioridade 3 |
| Perseguição | Transição real para `chase`; repetição enquanto o estado continua ativo, no intervalo existente de 4,4 s | Onde a Eco estiver | Três pulsos graves; caption descreve batidas graves/ritmadas e alcance/direção aproximados | Comunicar pressão ativa sem grito, flash ou pico obrigatório; prioridade 3 |
| Busca após perda de visão | Transição real `chase` → `search` | Ponto conhecido mais recente | Usa os dois pulsos ocos; caption descreve o som, sem declarar o estado da IA | Distinguir pelo áudio, sem sugerir segurança |
| Perda de interesse | Transição real de `search`/`investigate` para `patrol` | Onde a Eco estiver | Pulsos metálicos mais espaçados; caption descreve o som e alcance/direção aproximados | A pressão cai gradualmente, sem marcar um instante exato de segurança; prioridade 3 |
| Reconhecimento de rota | `RouteMemory.record()` reconhece a terceira passagem pela mesma zona; janela atual de 45 s é parâmetro da implementação, não regra canônica do GDD | Zonas de rota existentes; previsão separada após o atraso técnico atual de 20 s, também não canônico | Três pulsos metálicos curtos com uma falha no ritmo; caption descreve somente o som | Sinalizar uma mudança aprendível, não anunciar ataque ou posição; prioridade 2 |
| Anúncio de abertura | Timer de abertura de 3,2 s; entra na fila de voz | Início da sessão | Portadora/ruído de PA e rascunho: “Atenção. A última composição já deixou a estação. Não é necessário aguardar.” Caption fiel à fala | Contrasta com o vagão imóvel; lore opcional, prioridade 1 |
| Retorno do anúncio | Primeira fuga, 2,6 s após feedback da grade | Perto do final | A mesma fala, com pausa e ruído de PA alterados; caption acompanha a pausa sem acrescentar palavras | Repetição inquietante, sem explicação ou regra nova |
| Registro 02:17 | Primeira transmissão no canal Interfone e Som por sessão | Rádio; totalmente opcional e não canônico | Texto provisório mostrado no rádio, com estática; sem instrução de sobrevivência | Sugere versões contraditórias sem resolver origem nem alterar mecânica |
| Ressonância dos trilhos | 2,4 s depois da primeira ativação de gerador da sessão | Fonte fixa entre os vagões existentes | Três tons graves que crescem e desaparecem; caption “Uma ressonância grave percorre os trilhos.” | Resposta ambígua da estação; não move nem sugere movimento visual do trem; prioridade 2 |

O protótipo mantém **três camas específicas por zona** (trilhos, ventilação e energia), reutilizadas com variações leves sobre a ambiência comum. Não adicionar uma quarta cama agora; só reconsiderá-la se o teste humano mostrar que áreas existentes são indistinguíveis. Os bolsões usam pontos junto a objetos existentes (banco em torno de `(-18, 7.6)`, ventoinha em `(-9.7, 6.2)` e nota em `(8.8, -7.8)`); não criam salas, rotas ou objetos. Pan é limitado e distância aproximada: sem coordenadas, seta ou marcador persistente.

## Regras de mixagem e lore

- Cues da Eco só são disparados por transições/estados reais. A assinatura de rota só sai quando `RouteMemory.record()` confirma o reconhecimento; não é um susto aleatório. A previsão posterior é um evento separado.
- A janela de 45 s e o atraso de previsão de 20 s são ajustes atuais da implementação para consolidar e resolver a previsão. O GDD fala da aprendizagem/repetição de rota, mas não fixa esses valores; não os apresentar como cânone.
- Captions descrevem o som e, quando audível, alcance/direção aproximados. Não nomeiam investigação, perseguição, busca, patrulha ou outro estado interno da IA, nem revelam localização exata.
- Ao tocar cues críticos, ambiência e rádio diminuem temporariamente; passos e feedback de interação/objetivo ficam fora do atenuador de ambiência. Não usar stingers aleatórios como aviso de perigo.
- Captions de ameaça usam prioridade 3; rota/ressonância, 2; PA/lore, 1. São temporários e limpos em morte e na tela de créditos.
- O anúncio de abertura retorna perto da fuga; a gravação 02:17 é opcional e não canônica. As captions acompanham apenas o que é efetivamente dito. A origem da Eco continua sem resposta, e o objetivo continua compreensível sem lore opcional.
- Se a morte cancelar o timer da ressonância, o evento pendente é rearmado após o respawn; toca no máximo uma vez por sessão. Um anúncio de abertura ainda não iniciado também volta à fila após respawn.

## Gates de validação

### Gate primário — compreensão do padrão de rota (4/5)

Em sessões limpas com cinco pessoas de primeira viagem, sem contexto nem explicação externa, tocar o motivo depois de três passagens pela mesma rota. Com uma pergunta neutra (“O que você entendeu desse som e o que faria agora?”), pelo menos quatro devem inferir que a Eco percebeu/aprendeu a repetição e que repetir a rota aumenta o risco de interceptação. Não se exige localizar a Eco nem acreditar que o ataque é garantido. Se falhar, retunar o motivo e repetir com participantes não expostos à versão anterior.

### Verificações secundárias

- Registrar como as pessoas distinguem investigação, perseguição/interceptação e perda gradual de interesse; retunar se houver confusão. Nenhum cue pode tocar fora do estado real correspondente.
- Ouvir as três áreas com ambiência distinta e ao menos um bolsão de silêncio intencional; verificar que pausa não parece falha e não oculta pista crítica.
- Confirmar que rádio/lore são opcionais, que a progressão continua clara sem eles, que a gravação não atrai a Eco e que as versões contraditórias não resolvem sua origem.
- Confirmar que a ressonância ocorre uma vez após o gerador escolhido, não interrompe controle/progressão e não move o trem.
- Testar fones estéreo, mono e efeitos reduzidos. Captions e alternativa visual discreta mantêm pistas essenciais acessíveis sem posição exata; nenhum cue depende só de pan, volume extremo ou audição perfeita.

Typecheck e testes automatizados verificam regras e progressão, mas **não substituem o gate humano**. QA acústico estéreo/mono e playtest ainda precisam ser registrados antes de qualquer áudio final ou release. Nenhuma voz final, asset pago ou build publicada faz parte desta prova.

## Referências do projeto

- [Direção canônica de terror, áudio e lore](https://github.com/kawr2010-hash/ghost-station-demo/blob/0998cf5/docs/direcao-terror-audio-lore.md)
- [Rascunho suplementar não canônico](https://github.com/kawr2010-hash/ghost-station-demo/blob/0998cf5/docs/PROPOSTA-AUDIO-LORE.md)
- [Pacote de prova sonora](https://github.com/kawr2010-hash/ghost-station-demo/blob/38a31aba77a853016e47635bdb8c23eebd312d15/docs/pacote-prova-sonora.md)
