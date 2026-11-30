# Hospedagem pública do jogo — GitHub Pages

## Opção sem custo

A opção escolhida é um GitHub Pages de projeto associado a este repositório, após habilitar a publicação. O endereço exato será enviado somente em mensagem privada após a publicação. A página oficial de planos informa GitHub Free por **US$ 0** e Pages disponível em repositórios públicos. A build estática será gerada sem alterar o snapshot Three.js ou a pasta original.

A documentação do Pages exige GitHub Actions quando o repositório contém links simbólicos. Por isso, a publicação usará um workflow **manual** (`workflow_dispatch`) no runner Linux padrão gratuito para repositórios públicos. O workflow chamará `pnpm run manus:build-source` no snapshot; **não** chamará o script `pnpm build` de compartilhamento do projeto nem colocará documentos de coordenação no site. Não serão usados runners maiores, serviços pagos, compras ou outros gastos.

## Prazo, limites e claim

A documentação oficial não descreve um claim link nem uma reserva de seis meses para Pages. Também não promete um prazo fixo de disponibilidade: os seis meses são a janela desejada pelo proprietário, não uma garantia contratual do host. **Não há etapa nem URL de claim**; para manter o endereço acessível, o repositório deve permanecer público, Pages habilitado e o workflow de publicação disponível.

Limites publicados: site até **1 GB**, limite suave de **100 GB de transferência por mês** e limite suave de **10 builds por hora** (o último não se aplica a workflow customizado de Actions). Rate limits ainda podem ser aplicados; se o site ultrapassar as cotas, o GitHub pode deixar de servi-lo. O build local em cópia isolada reportou cerca de **1,30 MB**, abaixo do teto; o tráfego real dependerá dos visitantes. O GitHub registra o IP dos visitantes de Pages por motivos de segurança.

## Estado desta preparação

Após concluir os testes e sincronizar os documentos/snapshot, publicar somente a build estática pela workflow manual e verificar a URL. A publicação será do estado atual não modificado do jogo, não de uma Demo Steam aprovada. Se a hospedagem gratuita não puder garantir seis meses — como a documentação não garante — comunicar isso claramente. Nenhuma URL de claim existe para enviar; o endereço público do jogo será o link de Pages.

## Fontes oficiais

- [Planos e preços do GitHub](https://github.com/pricing) — GitHub Free por US$ 0 e Pages em repositórios públicos.
- [O que é GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) — tipo de site, URL padrão de projeto e registro de IPs.
- [Limites do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) — 1 GB, 100 GB/mês, builds, rate limits e política de uso.
- [Configurar a origem de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) — publicação por branch ou Actions; repositórios com links simbólicos precisam de workflow do GitHub Actions.
- [Cobrança e uso do GitHub Actions](https://docs.github.com/en/actions/concepts/billing-and-usage) — runners padrão hospedados pelo GitHub são gratuitos em repositórios públicos.
