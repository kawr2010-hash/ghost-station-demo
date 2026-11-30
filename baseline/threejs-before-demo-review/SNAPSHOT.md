# Snapshot da baseline Three.js — antes da revisão da Demo

**Data do snapshot:** 2026-11-30  
**Origem:** `/workspace/ghoststation_work/ghoststation`  
**Finalidade:** preservar uma cópia versionada de referência antes de revisar a Demo; não representa uma versão aprovada, correção de código ou build validada.

A pasta de origem foi copiada sem alterações. Este snapshot contém fonte, assets utilizados pelo projeto, documentação em texto, configurações e o lockfile `pnpm-lock.yaml`.

## Exclusões deliberadas

- `node_modules/`: dependências instaladas; podem ser recriadas pelo lockfile.
- `dist/`: saída de build/export gerada.
- Arquivos `.pdf` e `.zip`: exports/binários distribuídos, não necessários para reconstruir o projeto-fonte.
- `docs/qa/`: capturas e dados de execução gerados; são evidências históricas, não fonte do projeto.
- `.manus-webdev/` e `.manus-starter-init.json`: metadados locais da ferramenta/ambiente.
- Arquivos de ambiente, credenciais ou segredos, caso existissem: não são incluídos.

O `README.md` de raiz, arquivos `.ts`, `.mjs`, `.js`, `.css`, `.html`, documentação Markdown, assets em `assets/` e `public/`, configuração de build/teste, `assets.lock.json` e `pnpm-lock.yaml` foram preservados quando presentes.

## Limites de verificação

A origem não possuía `.git`; portanto, não há commit original que permita atribuir histórico. Este snapshot não foi executado/testado durante a cópia. Uma avaliação anterior foi bloqueada no ambiente com `AllowWebgl2:false`; isso não prova falha da build.

Em uma execução automatizada posterior, Chromium 151 com WebGL2 concluiu o fluxo atual em **5min55s de tempo de jogo**, com 6 mortes, 7 perseguições e um travamento breve; não foi reportado softlock. A execução ocorreu a 800×450 com SwiftShader, cerca de 2,7 FPS — renderização por software, não benchmark de GPU física. Esse percurso não mede duração humana nem clareza para iniciantes; ainda não houve playtest humano. QA segue parcial: 28 testes foram reportados, mas o teste de preview termina com `EMFILE`; `pnpm typecheck` passou isoladamente.

Qualquer revisão de implementação deve ocorrer em commits posteriores, com escopo aprovado e verificação reproduzível. Não altere silenciosamente este snapshot-base.
