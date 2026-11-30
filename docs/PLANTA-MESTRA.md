# Planta-mestre da estação

A imagem enviada pelo criador define a estação completa. Ela é a referência de layout para expansões; a demo inicial pode bloquear ou deixar sem arte alguns setores, mas não deve substituir essa topologia por um mapa linear.

![Planta original desenhada pelo criador](../reference/ghost-station-map-original.jpg)

## Esquema de conexões

O diagrama abaixo traduz a planta em uma rede de salas e rotas. É um esquema funcional, **não está em escala**; larguras, distâncias, portas e geometrias serão calibradas no blockout 3D.

![Esquema funcional da planta-mestre](PLANTA-MESTRA.png)

Fonte editável: [`PLANTA-MESTRA.mmd`](PLANTA-MESTRA.mmd).

## Proposta visual de blockout — não é o mapa final

![Anotação visual proposta para o blockout](PLANTA-MESTRA-BLOCKOUT-AMBIENTES.png)

Esta anotação é uma proposta visual para orientar o greybox; não substitui a planta original nem confirma conectividade, distâncias ou portas. Sua nota antiga de “1 ou 3 geradores” foi supersedida pela decisão formal de Direção/Produção: **três geradores na Demo pública e fuga sudoeste; um gerador no protótipo interno**. A ligação direta **Gerador 1→Praça** continua nova/hipotética — não está confirmada na planta original — e precisa ser testada no greybox antes de entrar no fluxo oficial.

## Setores do desenho

- **Noroeste:** Gerador 2, Servidores e ligação para a Plataforma dos Trens.
- **Norte/Centro:** Plataforma; a leste, Sala dos Sistemas e Armazém.
- **Centro:** Bilheteria, Lojinhas e Praça de Alimentação, formando o principal nó de circulação.
- **Leste:** Segurança, Ventilação e Gerador 1.
- **Sul/Centro:** Sala de Serviço 1 e Sala de Som.
- **Sudoeste:** Gerador 3, Sala de Espera e Saída.

## Leitura de level design

A praça central é um ponto de risco e orientação; as alas de Ventilação e Plataforma permitem contornar o centro. O GDD e a decisão formal preveem três geradores separados para a Demo e o jogo completo, liberando a fuga sudoeste pela Sala de Espera após 3/3. O protótipo interno de 10–15 minutos usa um gerador. A Sala dos Sistemas e os três consoles são opcionais; a exigência atual `systemsDistributionComplete` é discrepância de fluxo aprovada para correção em branch separada após a sincronização, sem alterar a baseline/publicação corrente.

A regra principal é manter opções de rota que tenham custos diferentes — distância, exposição, ruído e cobertura — para que a Eco consiga pressionar padrões repetidos sem transformar a navegação em adivinhação.
