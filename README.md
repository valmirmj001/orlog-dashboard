# Orlog · Centro de Operações

Painéis da operação da Orlog Soluções em Next.js, prontos para GitHub e Vercel.

- **/tv** · painel da TV: 4 telas que trocam a cada 30 segundos (visão geral, marketing, Cappta e projetos), com faixa de alertas e animações a cada troca. Busca dados novos a cada 5 minutos sem recarregar a página.
- **/ceo** · painel do CEO: resumo executivo, financeiro, custos recorrentes, unit economics e operação.
- **/login** · tela de entrada para os dois painéis.

> Os números atuais são **dados de exemplo**. Eles ficam em `lib/fontes/` e devem ser trocados pelas integrações reais (veja "Ligando as fontes reais").

## Acesso

Existem dois usuários, definidos por variáveis de ambiente:

| Usuário | Acessa | Duração da sessão |
|---|---|---|
| CEO | `/ceo` e `/tv` | 12 horas |
| TV | só `/tv` | 30 dias, renovada sozinha a cada 7 dias de uso |

As senhas nunca ficam no código: guardamos apenas o hash (scrypt). A sessão é um cookie `httpOnly` assinado. O acesso é verificado duas vezes, no `middleware.ts` e de novo em cada página.

## Rodando no seu computador

Requer Node.js 20 ou mais novo.

```bash
npm install
cp .env.example .env.local
```

Preencha o `.env.local`:

```bash
# 1. Segredo das sessões
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
# cole o resultado em AUTH_SECRET

# 2. Hash da senha do CEO e da TV (mínimo 10 caracteres)
npm run hash-senha -- "senha-forte-do-ceo"
npm run hash-senha -- "senha-forte-da-tv"
# cole cada resultado em CEO_SENHA_HASH e TV_SENHA_HASH
```

Depois:

```bash
npm run dev
```

Abra http://localhost:3000 e entre com o e-mail e a senha que você definiu.

## Publicando no GitHub e na Vercel

1. Crie um repositório **privado** no GitHub e envie o projeto:
   ```bash
   git init
   git add .
   git commit -m "Painéis Orlog"
   git branch -M main
   git remote add origin https://github.com/SUA-ORGANIZACAO/orlog-dashboard.git
   git push -u origin main
   ```
   O `.gitignore` já impede o envio do `.env.local` e de outros arquivos locais.
2. Na Vercel, clique em **Add New > Project**, importe o repositório e mantenha as configurações padrão de Next.js.
3. Em **Settings > Environment Variables**, cadastre `AUTH_SECRET`, `CEO_EMAIL`, `CEO_SENHA_HASH`, `TV_EMAIL` e `TV_SENHA_HASH` (os mesmos do `.env.local` ou novos, para produção).
4. Faça o deploy. A cada `git push` na `main`, a Vercel publica uma nova versão automaticamente.

Para trocar uma senha: gere um novo hash, atualize a variável na Vercel e faça um novo deploy (Deployments > Redeploy).

## Colocando na TV (Fire Stick)

1. Instale o **Fully Kiosk Browser** no Fire Stick (pelo app Downloader).
2. Em **Start URL**, coloque `https://SEU-DOMINIO.vercel.app/login?painel=tv`.
3. Na primeira vez, entre com o usuário da TV. A sessão fica salva por 30 dias e é renovada sozinha enquanto a TV estiver usando o painel.
4. Nas configurações do Fully, ative manter a tela ligada, iniciar com o aparelho e recarregar ao reconectar.

Em telas grandes, o painel da TV se ajusta para caber inteiro na tela, sem rolagem. Se o Fire Stick ficar lento, o efeito de vidro (`backdrop-filter` em `app/globals.css`) é o que mais pesa: reduza o `blur(22px)` para `blur(10px)`.

## Estrutura

```
app/
  login/          tela de login e ações de entrar/sair
  tv/             painel da TV (PainelTv.tsx tem as 4 telas)
  ceo/            painel do CEO (PainelCeo.tsx tem as 5 abas)
  globals.css     visual de vidro, animações e layout
components/       gráficos, ícones, fundo, relógio
lib/
  fontes/         UMA FONTE POR ARQUIVO: é aqui que entram as APIs reais
  indicadores.ts  fórmulas (CPL, CAC, LTV, margem, metas...)
  metas.ts        metas e premissas da gestão
  dados.ts        junta as fontes e calcula tudo para cada painel
  sessao.ts, usuarios.ts, auth.ts   autenticação
middleware.ts     bloqueia /tv e /ceo sem login
```

## Ligando as fontes reais

Cada arquivo em `lib/fontes/` exporta funções como `buscarCampanhas()`. Hoje elas devolvem dados de exemplo. Para integrar, troque o corpo da função pela chamada à API, **mantendo o mesmo formato de retorno** (definido em `lib/tipos.ts`). O resto do painel não precisa mudar.

Exemplo (Meta Ads):

```ts
export async function buscarCampanhas(): Promise<Campanha[]> {
  const url = `https://graph.facebook.com/v21.0/act_${process.env.META_AD_ACCOUNT_ID}/insights?level=campaign&fields=campaign_name,spend&date_preset=this_month`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}` },
    next: { revalidate: 900 }, // consulta no máximo a cada 15 minutos
  });
  if (!res.ok) throw new Error(`Meta Ads respondeu ${res.status}`);
  const json = await res.json();
  // ...converter para o formato Campanha, somando leads e qualificados vindos do CRM
}
```

Regras importantes:

- **Tokens só em variáveis de ambiente**, nunca no código. As fontes rodam apenas no servidor, então os tokens não chegam ao navegador da TV.
- Use `next: { revalidate: ... }` em cada `fetch` para não estourar o limite das APIs.
- Quando quiser histórico (comparar meses, guardar o funil dia a dia), grave os dados num banco (por exemplo, Supabase alimentado pelo n8n) e faça as fontes lerem do banco.
- As metas ficam em `lib/metas.ts`.

## Próximos passos sugeridos

- Ligar as fontes na ordem de valor: CRM e Meta/Google Ads, depois Cappta, projetos e por último o financeiro.
- Trocar o fundo desenhado por uma foto da empresa (em `components/Cena.tsx`).
- Quando houver mais pessoas com acesso, migrar os usuários das variáveis de ambiente para o Supabase Auth.
