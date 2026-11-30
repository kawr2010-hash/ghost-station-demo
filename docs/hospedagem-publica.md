# Hospedagem pública do jogo — GitHub Pages

## Opção sem custo

A opção escolhida é um GitHub Pages de projeto associado a este repositório, após habilitar a publicação. O endereço exato será enviado somente em mensagem privada após a publicação. A página oficial de planos informa GitHub Free por **US$ 0** e Pages disponível em repositórios públicos. A build estática será gerada sem alterar o snapshot Three.js ou a pasta original.

A documentação do Pages exige GitHub Actions quando o repositório contém links simbólicos. Por isso, a publicação usará um workflow **manual** (`workflow_dispatch`) no runner Linux padrão gratuito para repositórios públicos. O workflow chamará `pnpm run manus:build-source` no snapshot; **não** chamará o script `pnpm build` de compartilhamento do projeto nem colocará documentos de coordenação no site. Não serão usados runners maiores, serviços pagos, compras ou outros gastos.

## Prazo, limites e claim

A documentação oficial não descreve um claim link nem uma reserva de seis meses para Pages. Também não promete um prazo fixo de disponibilidade: os seis meses são a janela desejada pelo proprietário, não uma garantia contratual do host. **Não há etapa nem URL de claim**; para manter o endereço acessível, o repositório deve permanecer público, Pages habilitado e o workflow de publicação disponível.

Limites publicados: site até **1 GB**, limite suave de **100 GB de transferência por mês** e limite suave de **10 builds por hora** (o último não se aplica a workflow customizado de Actions). Rate limits ainda podem ser aplicados; se o site ultrapassar as cotas, o GitHub pode deixar de servi-lo. O build local em cópia isolada reportou cerca de **1,30 MB**, abaixo do teto; o tráfego real dependerá dos visitantes. O GitHub registra o IP dos visitantes de Pages por motivos de segurança.

## Estado desta preparação

O repositório foi confirmado público em **2026-11-30 13:36:44 BRT (UTC−03:00)** no commit `c8581bd`, voltou temporariamente a privado às **13:45:23 BRT** para conter a exposição de um endereço de autoria e foi reaberto às **13:46:52 BRT**, após o proprietário aceitá-la expressamente. A configuração de Pages ainda não existe e nenhum novo build do jogo foi publicado nesta tarefa. O workflow manual está preparado, mas não foi executado: aguardar o CTO concluir e documentar um playthrough interativo até objetivo/extração e revisar o resultado.

Há uma **build web anterior já acessível publicamente**, verificada por HTTP e navegador em 2026-11-30. Seu endereço foi reportado em privado; não foi criada nem republicada aqui. Os nomes de assets diferem dos da build local verificada, portanto a equivalência exata com o snapshot não está estabelecida. Não foram confirmados o prazo de disponibilidade, custo, necessidade de claim ou controle dessa hospedagem anterior; não presumir seis meses nem que ela possa ser retirada por este workflow. O CTO reportou tentativa parcial nela, sem conclusão de rotina nem extração.

Depois da revisão e dos testes, decidir se a hospedagem existente já atende ao pedido antes de criar outra; caso se use Pages, publicar somente o recorte autorizado, verificar o endereço e registrar a hora efetiva. O host não garante seis meses: a disponibilidade depende de manter o repositório público e o Pages habilitado, além dos limites do serviço. Um site Pages publicado após o repositório não poderá necessariamente permanecer acessível por seis meses completos se depender dele e o repositório for revertido antes. Resolver essa dependência antes de publicar, sem prometer seis meses. O endereço do jogo e qualquer claim devem ser informados somente em mensagem privada.

O agendamento de reversão foi atualizado e está ativo para **2027-05-30 13:46:52 BRT**, seis meses após a reabertura confirmada. O prazo do futuro jogo é separado, contado da publicação efetiva; o modo de execução registrado é `ask_user`, então não prometer conclusão sem eventual interação e verificação.

## Fontes oficiais

- [Planos e preços do GitHub](https://github.com/pricing) — GitHub Free por US$ 0 e Pages em repositórios públicos.
- [O que é GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) — tipo de site, URL padrão de projeto e registro de IPs.
- [Limites do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) — 1 GB, 100 GB/mês, builds, rate limits e política de uso.
- [Configurar a origem de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) — publicação por branch ou Actions; repositórios com links simbólicos precisam de workflow do GitHub Actions.
- [Cobrança e uso do GitHub Actions](https://docs.github.com/en/actions/concepts/billing-and-usage) — runners padrão hospedados pelo GitHub são gratuitos em repositórios públicos.
