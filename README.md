# Astro.ia

**Uma tutora de IA que ajuda você a pensar, em vez de pensar por você.**

Astro.ia é uma aplicação web de tutoria acadêmica desenvolvida como artefato do Trabalho de Conclusão de Curso de Engenharia de Software do Centro Universitário de Belo Horizonte (UniBH). O projeto investiga como a terceirização do raciocínio para modelos de linguagem pode afetar a autonomia intelectual e a formação profissional, e transforma essa preocupação em uma experiência de estudo guiada.

Em vez de entregar respostas finais, gabaritos ou código pronto, a Astro conduz o estudante por explicações conceituais, perguntas orientadoras e pequenas etapas de resolução. A proposta é manter o estudante ativo durante a aprendizagem. O protótipo é funcional, mas sua eficácia pedagógica ainda não foi avaliada com estudantes.

## O que a Astro oferece

- **Tutoria socrática:** explica conceitos, faz perguntas para orientar o raciocínio e propõe um próximo passo.
- **Ajuda contextual:** mantém conversas e histórico para retomar o percurso de estudo.
- **Personalização:** permite ajustar o nome, o ritmo e o estilo da orientação sem substituir as diretrizes pedagógicas.
- **Autenticação e persistência:** usa Firebase Authentication e Cloud Firestore para contas, preferências e conversas.
- **Pesquisas globais:** apresenta perguntas recentes da comunidade, limitadas em tamanho e tempo de exibição.
- **Dois provedores de IA:** permite configurar OpenAI ou Gemini.

As diretrizes da tutora são enviadas como instruções ao modelo de linguagem. Como essa abordagem depende do comportamento do provedor, ela não garante que toda resposta recusará uma solução pronta. O bloqueio de seleção e cópia na interface também é uma barreira de experiência, não um mecanismo de segurança ou prevenção de plágio.

## Tecnologias

- React 19 e Vite 8
- React Router
- Tailwind CSS 4
- Firebase Authentication e Cloud Firestore
- API da OpenAI ou API do Google Gemini
- React Markdown e Highlight.js

## Começar

### Requisitos

- Node.js compatível com Vite 8
- pnpm
- Um projeto Firebase com Authentication por e-mail/senha e Cloud Firestore habilitados
- Uma chave de API para OpenAI ou Gemini

### Instalação

```bash
pnpm install
cp .env.example .env
```

Preencha o `.env` com as configurações do Firebase e do provedor de IA. Depois, inicie o servidor local:

```bash
pnpm dev
```

O Vite exibirá no terminal o endereço local da aplicação. Para validar o projeto:

```bash
pnpm lint
pnpm build
```

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Sim | Chave de configuração do app Web do Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Sim | Domínio de autenticação do Firebase |
| `VITE_FIREBASE_PROJECT_ID` | Sim | Identificador do projeto Firebase |
| `VITE_FIREBASE_STORAGE_BUCKET` | Sim | Bucket configurado no Firebase |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sim | Sender ID do Firebase |
| `VITE_FIREBASE_APP_ID` | Sim | App ID do Firebase para Web |
| `VITE_AI_PROVIDER` | Não | `openai` (padrão) ou `gemini` |
| `VITE_AI_API_KEY` | Sim | Chave de API do provedor escolhido |
| `VITE_AI_MODEL` | Não | Modelo; padrão `gpt-4o-mini` ou `gemini-2.0-flash`, conforme o provedor |

Ao trocar o provedor ou as variáveis, reinicie o servidor de desenvolvimento.

> **Atenção para implantação:** variáveis com prefixo `VITE_` são incorporadas ao código enviado ao navegador. Neste protótipo, a chave do provedor de IA é usada diretamente no frontend e pode ser extraída por usuários. Não use essa configuração em produção com uma chave privada: mova as chamadas de IA para um backend ou função serverless, aplique limites de uso e configure restrições e regras adequadas no Firebase. As configurações do Firebase para aplicações Web não substituem regras de segurança do Firestore e do Authentication.

## Como funciona

1. O estudante cria uma conta ou entra com e-mail e senha.
2. A aplicação carrega as preferências e conversas associadas à conta.
3. Ao enviar uma mensagem, a Astro combina a pergunta, o histórico da conversa e as instruções pedagógicas.
4. O provedor configurado gera uma orientação, que é exibida na conversa e persistida no Firestore.

O modelo não foi treinado ou ajustado pela equipe. O comportamento de tutoria é orientado por instruções de sistema e pelo contexto enviado a cada chamada; a geração usa temperatura `0.7` e não integra busca na web nem recuperação de documentos.

## Estrutura do projeto

```text
src/
├── config/          # Firebase e rotas
├── features/
│   ├── auth/        # Autenticação e acesso
│   ├── chat/        # Tutoria, conversas e provedores de IA
│   └── dashboard/   # Tela principal
├── shared/          # Layout, componentes e utilitários comuns
├── App.jsx
└── main.jsx
```

## Privacidade e uso institucional

As conversas e preferências são armazenadas no Firebase. A área de pesquisas globais pode exibir trechos das perguntas de usuários; portanto, antes de usar a aplicação com uma turma ou instituição, configure controles de acesso, informe os participantes e avalie consentimento, retenção e anonimização conforme a LGPD. Não envie dados pessoais ou informações confidenciais às conversas.

## Escopo acadêmico

Os conceitos de **neuroplasticidade reversa** e **dívida cognitiva transversal** são hipóteses analíticas propostas no TCC, não diagnósticos ou efeitos causais estabelecidos. O trabalho reúne uma revisão bibliográfica e o desenvolvimento do protótipo; não realizou avaliação pedagógica com participantes. Assim, a Astro.ia demonstra uma implementação possível dos requisitos derivados da literatura, não a comprovação de que a ferramenta melhora a aprendizagem.

## Créditos

Desenvolvido por Bruno Resende Ribeiro, Eliseu Pereira da Silva, Nicolas Ribeiro Rocha, Rian Douglas Soares Santos, Ryan Victor Vieira Quintiliano Martins e Victor Rodrigues da Silva, sob orientação de Rodrigo Cezar da Silveira Romero e Francisco José Rodrigues da Silva Junior.

Trabalho de Conclusão de Curso em Engenharia de Software, Centro Universitário de Belo Horizonte (UniBH), 2026.
