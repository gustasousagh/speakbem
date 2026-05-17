# SpeakBem

Pratique inglês profissional conversando com personagens de IA em situações reais de trabalho — standups, bugs, reuniões, promoções.

## Como funciona

Você escolhe um nível, um cenário e começa a conversa. A IA interpreta um personagem (ex: sua team lead Sarah) e você responde pelo microfone. Após cada mensagem você recebe feedback de inglês.

## Rodando localmente

```bash
npm install
```

Crie o arquivo `.env.local` na raiz:

```
GEMINI_API_KEY=sua_chave_aqui
```

Obtenha uma chave grátis em [aistudio.google.com](https://aistudio.google.com/apikey).

```bash
npm run dev
```

Acesse `http://localhost:3000`.

---

## Adicionando personagens e histórias

Tudo está em `src/data/stories.json`. A estrutura é:

```
Scenario (nível)
  └── Character (personagem que o usuário interpreta)
        └── Phase (cena da conversa)
```

### Estrutura de um cenário

```json
{
  "id": "meu-cenario",
  "name": "Nome do Cenário",
  "level": "beginner",
  "available": true,
  "icon": "🚀",
  "characters": [ ... ]
}
```

**Níveis disponíveis:** `beginner`, `intermediate`, `advanced`

---

### Estrutura de um personagem

```json
{
  "id": "meu-personagem",
  "name": "João",
  "role": "Junior Developer",
  "avatar": "👨‍💻",
  "tags": ["Daily Standup", "Beginner"],
  "userStory": "Apresentação do personagem que aparece antes da conversa começar.",
  "aiContext": "Não usado diretamente — cada fase tem seu próprio aiContext.",
  "phases": [ ... ]
}
```

---

### Estrutura de uma fase

```json
{
  "id": "fase-unica",
  "title": "Morning Daily",
  "description": "Subtítulo curto que aparece na tela",
  "context": {
    "userContext": "Você é João... (situação atual do personagem para o usuário saber o que responder)",
    "aiContext": "Sarah, a team lead amigável... (como a IA deve se comportar nesta fase)",
    "objectives": [
      "Descobrir o que João fez ontem",
      "Descobrir se há algum bloqueio"
    ]
  }
}
```

**`userContext`** — aparece para o usuário antes de começar como "contexto da situação". A IA **não** usa isso para assumir que o usuário já falou algo — ela faz perguntas para coletar cada informação.

**`aiContext`** — define a personalidade e objetivo da IA nesta fase.

**`objectives`** — lista de informações que a IA precisa coletar naturalmente. Quando todos forem cobertos, a conversa é marcada como completa.

---

### Exemplo completo

```json
{
  "id": "sales-call",
  "name": "Client Sales Call",
  "level": "intermediate",
  "available": true,
  "icon": "📞",
  "characters": [
    {
      "id": "ana-sales",
      "name": "Ana",
      "role": "Sales Representative",
      "avatar": "👩‍💼",
      "tags": ["Sales", "Client Communication"],
      "userStory": "Você é Ana, uma representante de vendas...",
      "aiContext": "",
      "phases": [
        {
          "id": "ana-s-intro",
          "title": "Discovery Call",
          "description": "Entenda as necessidades do cliente",
          "context": {
            "userContext": "Você é Ana. Você tem 30 minutos com um cliente em potencial...",
            "aiContext": "Marcus, um gerente de TI interessado mas cético. Faça perguntas sobre o orçamento e prazo.",
            "objectives": [
              "Entender o problema principal do cliente",
              "Descobrir o orçamento disponível",
              "Marcar uma próxima reunião"
            ]
          }
        }
      ]
    }
  ]
}
```

Basta adicionar o objeto no array `scenarios` do `stories.json` e reiniciar o servidor.

# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
