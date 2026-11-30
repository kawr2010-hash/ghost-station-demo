# 04 — Roteiro, mapa e conteúdo da demo

## 1. Mapa lógico

```text
                         ┌──────────────┐
                         │  SISTEMAS    │
                         │  (sul)       │
                         └──────┬───────┘
                                │ porta blindada
        ┌──────────────┐        │        ┌──────────────┐
        │   ENERGIA    │────────┼────────│  VENTILAÇÃO  │
        │  (oeste)     │        │        │   (leste)    │
        └──────┬───────┘        │        └──────┬───────┘
               │                │               │
        ┌──────┴───────┐  ┌─────┴──────┐  ┌─────┴───────┐
        │ PÁTIO DOS    │  │ CORREDOR   │  │  SEGURANÇA  │
        │ VAGÕES       │  │ CENTRAL    │  │  (leste)    │
        └──────┬───────┘  └─────┬──────┘  └─────┬───────┘
               │                │               │
               └────────────────┼───────────────┘
                                │
                         ┌──────┴───────┐
                         │   ENTRADA    │
                         │  ELEVADOR    │
                         └──────────────┘
```

A Entrada é o ponto de spawn e de respawn. O corredor central liga tudo. A Sala dos Sistemas fica a sul, atrás de uma porta blindada. A sala do NPC #3 está selada e não é acessível nesta demo.

## 2. Beat a beat

### Beat 0 — Elevador (0:00–1:30)

O jogador acorda dentro do elevador. A cabina range e para. O Interfone diz:

> “Turno da noite. Plataforma 9. 03:00.”
>
> “A cabina range, para, e não volta a responder.”

Aos 2,2 s, a porta abre. O corredor está escuro. O jogador sai e o objetivo `arrival.exit` é concluído.

**Se o jogador demorar:** aos 25 s, o Interfone repete: “A porta está aberta. Não fiques aí.”

### Beat 1 — O turno da noite (1:30–5:00)

O terminal do posto fica na Entrada, à esquerda. O jogador segura `E` durante 6 s. O ecrã do terminal lista:

- Verificação de rotina: OK.
- Iluminação: falha no sector B.
- Ventilação: a perder pressão.
- Relatório: por preencher.

Ao terminar, as luzes principais falham. Entra o **APAGÃO**.

**Frase do Lucas (rádio):** “Isso não é normal. Vai ao breaker. Eu fico aqui.”

### Beat 2 — Apagão (5:00–12:00)

O corredor fica vermelho. O oxigénio começa a descer. Três tarefas:

1. **Breaker** na parede oeste da Entrada, hold de 2,4 s. Restaura a luz de emergência.
2. **Crank da ventilação** na Sala de Ventilação, hold de 2,6 s. Repõe a ventilação.
3. **Relatório** no terminal, hold de 6 s. Fecha o turno.

O jogador pode explorar a Segurança e ler a nota com o código `2 · 9 · 4`. O Lucas está na Segurança e comenta o que se passa.

### Beat 3 — A revelação (12:00–15:00)

Ao fechar o relatório, o corredor central fica em silêncio. Uma figura atravessa o feixe da lanterna. A Eco aparece ao fundo, imóvel, e desaparece quando o jogador se aproxima.

> **Lucas:** “Viste aquilo? Não é um passageiro.”
>
> **Lucas:** “Os três geradores estão espalhados pela estação. Sem eles, a Sala dos Sistemas não abre.”

O HUD mostra **“ESTÁS A SER OBSERVADO”**. A Eco passa a patrulhar. A Criatura dos Armários acorda.

### Beat 4 — Três geradores (15:00–25:00)

O jogador precisa de três fusíveis e da chave inglesa.

| Gerador | Local | Puzzle | Requisito |
| --- | --- | --- | --- |
| A | Sala de Energia, oeste | Lights Out 3×3 | Fusível + chave inglesa |
| B | Pátio dos Vagões, norte | Gauge | Fusível |
| C | Sala de Ventilação, leste | Sequência `4-7-1` | Fusível |

**Pistas:** a placa `4 · 7 · 1` está na parede da ventilação; o código `2 · 9 · 4` está na nota da Segurança. O painel do Gerador A tem parafusos visíveis; sem a chave inglesa, o prompt diz “Precisas de uma chave inglesa”.

Cada gerador ligado faz subir o som industrial e acende uma luz na Sala dos Sistemas.

### Beat 5 — Chave e Sala dos Sistemas (25:00–30:00)

Quando os três geradores estão ligados, a chave aparece no quadro de distribuição da Energia. O jogador pega-a e desce ao sul. A porta blindada tem um prompt condicional:

- Sem chave: “Porta blindada · precisas da chave”.
- Com chave: “Abrir a Sala dos Sistemas”.

Dentro, três consolas:

| Consola | Puzzle | Efeito |
| --- | --- | --- |
| Segurança | Sequência `2-9-4` | Restaura câmaras e luz de segurança |
| Portas | Gauge | Desbloqueia o portão de saída |
| Iluminação e Ventilação | Lights Out 3×3 | Distribui energia pela estação |

Ao concluir a terceira, a energia é distribuída: luz plena, geradores estáveis, portão aberto. E a Eco aparece na porta.

### Beat 6 — Perseguição (30:00–35:00)

O jogador sai da Sala dos Sistemas. A Eco entra em `Chase`. O corredor de fuga tem duas portas que fecham atrás de si; a terceira é o painel da saída.

**Regra:** a Eco é mais rápida, mas perde a linha de visão nas curvas e nos armários. O jogador pode usar o rádio para a desviar, ao custo de ruído.

### Beat 7 — QTE e aparição final (35:00–38:00)

No painel da saída, o QTE dura **1,55 s**. O ecrã escurece nas bordas e o som abafa.

- **Falha:** a Eco apanha o jogador. Morte normal; volta ao início sem itens, mantendo missões.
- **Sucesso:** a porta blindada fecha-se, o portão abre-se e a luz da saída brilha.

Quando o jogador atravessa o portão, a Criatura dos Armários está do outro lado. A voz falha e diz:

> **“Nós veremos em breve.”**

Fade para preto. Créditos. No fim:

> **“Obrigado por ver a nossa Demonstração”**
>
> “Esta é apenas uma demonstração. Os Finais 1 e 3 não estão incluídos.”

## 3. Elenco e vozes

| Personagem | Papel | Tom | Frases-chave |
| --- | --- | --- | --- |
| Interfone e Som | Sistema da estação | Neutro, ligeiramente atrasado | “Turno da noite. Plataforma 9. 03:00.” |
| Lucas | Colega na Segurança | Cansado, direto | “Isso não é normal.” |
| Passageira | Mulher no Pátio dos Vagões | Medo contido, informação útil | “Ela vê a lanterna antes de te ver a ti.” |
| Eco | Criatura principal | Sem palavras; respiração e passos | — |
| Observadora | Criatura da ventilação | Sussurros sobrepostos | “Eu vi o que fizeste.” |
| Criatura dos Armários | Criatura final | Voz que falha e reinicia | “Nós veremos em breve.” |

## 4. Os seis sistemas pedidos

| Sistema | Implementação na demo | Verificação |
| --- | --- | --- |
| Verificação em armários por microfone | Painel de 3 perguntas; microfone mede o nível e atrai a criatura | Perguntar duas vezes conclui a verificação |
| Luz interna | Lanterna com bateria implícita; `L` liga/desliga | A lanterna revela a Eco e chama-a |
| Som interno | Passos, respiração, ruído de correr | Correr aumenta o ruído no HUD |
| Som externo | Microfone opcional; falar escondido faz ruído | Falar dentro do armário pode atrair a criatura |
| Oxigénio/ventilação | Drenagem lenta; crank repõe | Ignorar a ventilação mata |
| Radinhos | Três canais com comandos | `R` abre; `1` Lucas, `2` Passageira, `3` Interfone; `E` transmite |

## 5. Localizações exatas (greybox)

Coordenadas em metros, com o eixo X para leste e Z para norte. O spawn é `(0, 24,5)`.

| Elemento | Posição | Notas |
| --- | --- | --- |
| Elevador | `(0, 28,4)` | Porta em `(0, 26,4)` |
| Terminal do turno | `(-6,2, 20,9)` | Entrada, parede oeste |
| Breaker | `(-8,3, 17,5)` | Entrada, parede oeste |
| Crank da ventilação | `(-8,6, 4,2)` | Sala de Ventilação |
| Nota da Segurança | `(9,5, 5,35)` | Secretária do Lucas |
| Lucas | `(10,2, 6,9)` | Segurança |
| Passageira | `(-18, 6,3)` | Pátio dos Vagões |
| Fusível A | `(13,2, 5,1)` | Segurança |
| Fusível B | `(-11,2, 4,0)` | Pátio, junto ao vagão |
| Fusível C | `(-13,6, 2,2)` | Ventilação |
| Chave inglesa | `(8,2, 23,2)` | Entrada, caixa de ferramentas |
| Gerador A | `(17,5, -15,9)` | Energia |
| Gerador B | `(-22,4, -6,0)` | Pátio |
| Gerador C | `(-13,2, 8,6)` | Ventilação |
| Chave | `(10,2, -7,6)` | Quadro de distribuição |
| Porta dos Sistemas | `(0, -26,4)` | Sul |
| Consola 1 | `(-4,2, -32,2)` | Sequência `2-9-4` |
| Consola 2 | `(0, -33,4)` | Gauge |
| Consola 3 | `(4,2, -32,2)` | Lights Out |
| Painel da saída | `(8,4, 24,9)` | Entrada |
| Armários | `w1` a `w8` | Ver [01-arquitetura.md](01-arquitetura.md) |

## 6. Regras de morte e checkpoint

A morte é sempre a mesma: o ecrã corta para negro, ouve-se um grito, e o jogador acorda na Entrada.

- Perde: posição, rotação, inventário (exceto a lanterna), oxigénio e ruído.
- Mantém: objetivos concluídos, armários verificados, número de mortes, radinhos entregues.
- Todos os pickups de itens reaparecem depois da morte; os que já foram instalados continuam consumidos pelos puzzles, para evitar softlocks.
- Não há checkpoints de posição nem de inventário.

## 7. Finais excluídos

Os Finais 1 e 3 não fazem parte desta demo. O único final é o descrito no Beat 7. Qualquer texto ou menu que sugira os outros finais deve ser removido ou marcado como “não incluído nesta demonstração”.

## 8. Textos que não podem mudar

Estas frases são canónicas e devem aparecer exatamente assim:

- “Turno da noite. Plataforma 9. 03:00.”
- “Nós veremos em breve.”
- “Obrigado por ver a nossa Demonstração”
- “Esta é apenas uma demonstração. Os Finais 1 e 3 não estão incluídos.”
