# Planta-mestre da estação

A imagem desenhada pelo criador é a referência espacial da estação completa e permanece **inalterada**. A Demo usa essa planta grande como base física — não um laboratório de uma sala —, mas isso não significa que todas as áreas estejam abertas ou acessíveis. O GDD original continua sendo a referência canônica do design geral; as regras de acesso e entradas abaixo são decisões específicas da Demo.

![Planta original desenhada pelo criador](../reference/ghost-station-map-original.jpg)

## Overlay das decisões fixas da Demo

![Overlay das decisões de mapa da Demo](PLANTA-MESTRA.png)

Fonte editável: [`PLANTA-MESTRA.mmd`](PLANTA-MESTRA.mmd). Este overlay mostra **somente** os pontos das decisões atuais; não é um novo mapa topológico, não substitui a imagem original e não afirma que as relações existentes estejam implementadas na build atual.

- **Bilheteria e Armazém:** existem fisicamente no mapa da Demo, mas permanecem trancados e inacessíveis porque a chave não está disponível nesta versão.
- **Praça de Alimentação–Plataforma dos Trens:** única nova conexão aprovada.
- Não abrir áreas seladas nem criar, inferir ou presumir outras conexões. A planta original é a fonte para relações já desenhadas; qualquer leitura incerta precisa de revisão.
- A ligação direta **Gerador 1–Praça** da anotação antiga não está confirmada pela planta nem aprovada; não contar nem implementar. A anotação visual de blockout é material de proposta, não autorização para alterar a topologia.
- A planta original não confirma **Servidores–Bilheteria**. Não contar essa ligação como existente nem implementá-la sem nova evidência visual clara. A revisão da topologia permanece pendente enquanto esse ponto não for resolvido.

## Regra de entradas físicas e acesso

Cada sala física, com exceção da **Saída**, precisa ter pelo menos duas entradas físicas confirmadas. Uma entrada é uma porta/abertura física distinta para dentro da sala. Contagem de portas e acessibilidade são separadas: uma porta trancada continua sendo entrada física, mas não é uma entrada acessível ao jogador; uma abertura inferida não conta como porta confirmada. A regra é um critério de revisão do blockout, não autorização para inventar uma conexão.

| Área | Entradas físicas confirmadas | Entradas acessíveis na Demo | Estado de revisão |
|---|---:|---:|---|
| Armazém | 1 | 0 | Possível segunda abertura ao norte pendente de revisão visual; não confirmada e não contada. O mínimo de duas entradas permanece não resolvido. |

O Armazém continua fisicamente presente, trancado e inacessível porque a chave não está disponível na Demo. Não presumir destino para a possível abertura norte nem acrescentar ligação para satisfazer o mínimo.

Se qualquer outro cômodo da planta original parecer ter menos de duas entradas, ou se a leitura das aberturas for ambígua, registrar para revisão antes do blockout final. Não “corrigir” o desenho com uma conexão presumida. A exigência não altera o GDD original nem a planta desenhada.

## Setores representados no desenho original

- **Noroeste:** Gerador 2, Servidores e Plataforma dos Trens.
- **Norte/Centro:** Plataforma; a leste, Sala dos Sistemas e Armazém.
- **Centro:** Bilheteria, Lojinhas e Praça de Alimentação.
- **Leste:** Segurança, Ventilação e Gerador 1.
- **Sul/Centro:** Sala de Serviço 1 e Sala de Som.
- **Sudoeste:** Gerador 3, Sala de Espera e Saída.

A baseline jogável existente tem um layout diferente; esta documentação registra uma decisão de design e não afirma que a planta ou a regra de portas já tenham sido implementadas em código. Consulte [Escopo e mapa](escopo-e-mapa.md), [Decisões de escopo](decisoes-e-escopo.md) e [Estado da baseline](ESTADO-BASELINE.md).
