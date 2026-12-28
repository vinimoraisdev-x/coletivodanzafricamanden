# DanzÁfrica Mandén

Site institucional do coletivo pernambucano de dança, percussão e canto do oeste africano, feito em Next.js, com CMS editorial próprio.

Demo: [https://coletivodanzafricamanden.vercel.app](https://coletivodanzafricamanden.vercel.app)

## Como rodar

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## CMS

Painel: [http://localhost:3000/admin](http://localhost:3000/admin)

O primeiro acesso cria o usuário `admin` com a senha de `CMS_PASSWORD`. Somente essa conta é administradora e gerencia as outras em `/admin/usuarios`. As demais contas entram como editoras. Pedidos de “esqueci a senha” aparecem nessa mesma área.

Defina em produção:

```
CMS_PASSWORD=
CMS_SECRET=
SUPABASE_URL=
SUPABASE_SECRET_KEY=
```

O conteúdo, os usuários e as mensagens ficam no Supabase. As fotos do site ficam no bucket público `media`, em WebP. Imagens com até 4000 pixels mantêm as dimensões originais; acima disso, o lado maior passa a 4000.

1. Crie um projeto no Supabase.
2. Execute `supabase/schema.sql` no SQL Editor.
3. Preencha `SUPABASE_URL` e `SUPABASE_SECRET_KEY` em `.env.local`.
4. Carregue o conteúdo atual com `npm run db:seed`.
5. Converta e envie as fotos com `npm run db:media`.

O editor organiza o conteúdo por área, com listas de itens, campos nomeados e envio de imagens.

## Páginas

- `/` início
- `/sobre` o coletivo
- `/tradicao` Malinke, Guiné e Pernambuco
- `/mestres` Keïta, Konaté, Oularé, Coulibaly
- `/ritmos` os dez atos do espetáculo
- `/espetaculo` Uma História de Encontros
- `/formacoes` oficinas e aulas
- `/galeria` álbuns de imagens (com zoom)
- `/videos` galeria de vídeos
- `/agenda` calendário
- `/noticias` imprensa
- `/contato` formulário (mensagens vão para o CMS)

## Identidade

Logos e formas em `public/brand/`, em WebP. Fontes Miskan e MADE TOMMY em `public/fonts/`. As fotos do acervo e os envios do editor ficam no Storage do Supabase.

## Fontes da pesquisa

Release do coletivo, Instagram [@danzafrica](https://www.instagram.com/danzafrica/), Linktree, Africas, Portal Cultura PE, Revista Continente e Revista O Grito!, além de referências públicas sobre os mestres do djembe.
