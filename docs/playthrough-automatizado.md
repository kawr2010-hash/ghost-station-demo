# Playthrough automatizado — registro técnico

## Resultado resumido

Em **Chromium 151 com WebGL2 ativo**, o título e o objetivo abriram, W moveu o personagem e o autopiloto completou o percurso até os créditos em **5min55s de tempo de jogo**. O caminho passou por **três geradores, três consoles, perseguições e extração**. Foram observadas **6 mortes, 7 perseguições e um travamento breve**; não houve softlock nem necessidade de botão para desencravar. Não foi reportado erro fatal de JavaScript.

## Ambiente e limitações

A execução foi feita a **800×450 com SwiftShader**, aproximadamente **2,7 FPS**. Isso é renderização por software e **não mede o desempenho em GPU física**. O tempo de 5min55s é de um percurso automatizado, não representa duração ou clareza em playtest humano e não valida a hipótese de 20–30 minutos da futura Demo.

Foi observado um **403 de uma chamada externa do Amplitude**, sem impacto no percurso. Não foi reportado como erro fatal de JavaScript.

## QA separado do playthrough

`pnpm typecheck` isolado passou com exit 0. Foram reportados 28 testes aprovados, mas a suíte completa termina com `EMFILE` nos watchers do preview; portanto, o gate geral de QA continua aberto. O playthrough automatizado até os créditos não substitui a resolução desse erro nem a avaliação humana.

## Escopo e próximos gates

A decisão formal de Direção/Produção é: **protótipo interno de 10–15 minutos com um gerador**; **futura Demo Steam com três geradores e fuga pelo sudoeste**. A faixa de **20–30 minutos é hipótese**, a medir por playtest humano e a comparar com os **50–90 minutos** do GDD. A baseline web continua distinta da futura Demo e não está confirmada como build Steam.

Pendências: playtest humano sem coaching; comparação da topologia atual com GDD/planta; repetição da suíte sem `EMFILE`; avaliação em GPU física; e interpretação do travamento breve. Não declarar duração humana, clareza, FPS real ou prontidão Steam com base nesta execução.
