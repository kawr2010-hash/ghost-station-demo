# Ghost Station — design da Demo

## Status e promessa

Há uma baseline web jogável em Three.js/TypeScript/Vite. O mapa atual não segue a planta enviada; não há build Steam confirmada nem migração aprovada para Godot. Este documento descreve direção e hipóteses — não recursos já implementados.

A promessa é um survival horror psicológico em primeira pessoa: o jogador restaura a energia e tenta escapar enquanto a Eco, uma predadora adaptativa, reage às rotas, aos hábitos e ao ruído. A experiência deve premiar leitura, escolha espacial e contrajogo, não alertas que conduzem o jogador.

## Durações por escopo

- **Protótipo interno:** 10–15 minutos, com um gerador, para validar o ciclo.
- **Demo pública Steam:** decisão formal de escopo — três geradores e fuga pelo sudoeste. A faixa de 20–30 minutos é hipótese, a medir com playtest humano; ainda não existe build Steam confirmada.
- **GDD original:** 50–90 minutos, com acima de 2 horas como alerta, descreve a visão ampliada. Comparar esses dados com a hipótese de 20–30 minutos e decidir a duração por evidência humana; ver [`ritmo-e-duracao.md`](ritmo-e-duracao.md).

## Energia: regra de referência do GDD

O GDD descreve progressão da estação por **três geradores nas extremidades**, em qualquer ordem. Cada gerador conta uma vez; o estado evolui de 0/3 a 3/3; ao chegar a 3/3, a energia volta e a saída sudoeste é liberada. Cada ativação provoca ruído crítico. Energia não é um recurso consumível do jogador, e a Sala dos Sistemas não é pré-requisito de extração no GDD.

A decisão de três geradores na futura Demo mantém a intenção do GDD/mapa-mestre. O protótipo interno usa um; a alternativa anterior de um gerador para a Demo pública foi substituída e não é o escopo vigente. A baseline atual segue sendo apenas baseline web, não a implementação aprovada da futura Demo.

## Ciclo proposto

1. Ler o espaço por marcos, som, movimento, luz e rádio.
2. Escolher entre rota principal, desvio ou espera; administrar ruído, corrida, agachamento e itens.
3. Usar isca, armário ou mudança de plano como contrajogo.
4. Cumprir o objetivo de energia, perceber a mudança no estado da estação e alcançar a saída.
5. Encerrar com um final claro, sem depender de walkthrough ou explicação oral.

## Planta e blockout

A planta original é o mapa-mestre de revisão e expansão, não a topologia atual da build web. O estudo em [`blockout-proposto.md`](blockout-proposto.md) não está aprovado. Ele ilustra uma rota compacta com Serviço, Som/Gerador 1, Praça, Ventilação/Segurança e Espera/Saída; a ligação direta **Gerador 1→Praça** não aparece na planta original e precisa ser validada em greybox. Se não for sustentada pela topologia, redesenhar a rota.

## Eco — proposta, não implementação

O GDD propõe confiança por setor, influência de ruído/visitas, limiar crítico interno (~85%), previsão da quarta entrada, iscas/ancoragem e queda gradual de pressão após cerca de 25 segundos sem estímulos. A direção é uma predadora que reage ao mundo, não um guia:

- Sem setas, barra numérica de confiança, marcador de posição ou alertas persistentes sobre estado oculto.
- Pistas de som, movimento e ritmo devem deixar inferir aproximação, investigação, perseguição e perda de interesse.
- Ruído sem contato visual deve levar à investigação; perseguição exige percepção real. Contato visual durante uma interceptação pode mudar investigação para perseguição.
- Evitar teleporte, onisciência, caminho através de paredes ou emboscada sem oportunidade de reação.
- A busca deve esfriar perto de 25 segundos sem estímulos, sem countdown explícito.

A baseline atual é diferente: awareness visual contínua para chase, emboscada após três entradas na mesma zona em 45 segundos e busca de cerca de 6 segundos. Essa diferença é um gap de design a decidir após testar a baseline, não um bug automaticamente.

## Áudio e acessibilidade — direção proposta

Música deve ceder a efeitos críticos; a mixagem precisa continuar legível em mono. Captions e pistas visuais alternativas devem usar textura, pose e direção, sem depender apenas de cor ou panorâmica. Reduzir flashes. Leitor de tela, hardware real e Safari/iOS/Firefox seguem como testes pendentes; essas recomendações ainda precisam ser implementadas e validadas.

## Controles canônicos

| Ação | Controle |
|---|---|
| Mover | WASD ou setas |
| Correr | Shift |
| Agachar | Q |
| Interação universal | E, toque ou segurar conforme a ação |
| Lanterna / rádio | L / R |
| Inventário | 1–5 |
| Pausa | Esc |

F/V/K/C não devem aparecer nos mapas de controle, prompts ou “Como Jogar”.

## Hipóteses para playtest

1. A Eco parece ameaçadora e justa sem marcadores de posição.
2. Jogadores percebem diferença entre investigação de ruído e perseguição visual.
3. O blockout preserva conexões reais, loops e rota de retorno; o conector G1→Praça é confirmado ou removido.
4. O protótipo de 10–15 minutos com um gerador comunica um ciclo completo; no playtest humano da futura versão de três geradores, medir a duração real e compará-la com a hipótese 20–30 min e com os 50–90 min do GDD.
