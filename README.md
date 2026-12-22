# CJM Infocell — site

Site institucional e Área do Cliente da CJM Infocell, feito com Next.js (App Router) e TypeScript.

## Rodando localmente

```bash
cp .env.example .env.local   # e ajuste CJM_API_URL
npm install
npm run dev                  # http://localhost:3000
```

## Estrutura

```
public/                  imagens estáticas (logo, fundo, favicon)
src/app/                 rotas (cada pasta = uma URL)
  page.tsx               página inicial (/)
  entrar/                login (/entrar)
  esqueci-senha/         recuperação de senha por código
  cadastro/              pedido de cadastro (via WhatsApp, a API ainda não tem a rota)
  cliente/               área logada (/cliente, /cliente/cadastro, /cliente/senha)
src/components/          componentes reutilizáveis (Header, Footer, ...)
src/lib/                 acesso à CJM API e utilitários
```

## Integração com a API do sisCJM (v1)

- Endereço padrão: `https://sistema-cjm.vercel.app/api/v1` (pode ser trocado por `CJM_API_URL`).
- As chamadas saem do **servidor** do site (Server Actions), nunca do navegador: a API não libera CORS.
- Login (`/auth/login`): o token Bearer fica em um cookie HttpOnly do site (`cjm_token`) que expira junto com o token;
  o JavaScript do navegador não tem acesso a ele. Os dados do usuário ficam em `cjm_usuario`.
- Esqueci a senha (`/auth/esqueci-senha` + `/auth/redefinir-senha`): fluxo em duas etapas com código de 6 números
  por e-mail, usado também em "Trocar senha" na área do cliente. As tentativas de código são contadas no site (máx. 3).
- Arquivos: `src/lib/cjmApi.ts`, `src/lib/sessao.ts`, `src/app/entrar/actions.ts`, `src/components/recuperar-senha/`.
