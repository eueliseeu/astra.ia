# Astro.ia

**Uma tutora de IA que ajuda você a pensar, em vez de pensar por você.**

Astro.ia é uma tutora acadêmica desenvolvida como artefato do Trabalho de Conclusão de Curso de Engenharia de Software do Centro Universitário de Belo Horizonte (UniBH). O projeto enfrenta um desafio concreto: usar IA para apoiar o estudo sem transformar a aprendizagem em mera cópia de respostas prontas. Sua proposta é manter o estudante ativo, guiando-o por conceitos, perguntas e etapas de resolução.

O protótipo web implementa essa proposta com modelos de linguagem existentes, instruções pedagógicas próprias, histórico de conversa e personalização. Ele demonstra a viabilidade técnica da solução; medir se ela melhora a aprendizagem é o próximo passo de pesquisa.

## O problema e as evidências

O TCC investiga a terceirização do raciocínio para modelos de linguagem e seus possíveis efeitos sobre pensamento crítico, aprendizagem e autonomia intelectual. A preocupação não é o uso de IA por si só, mas a substituição repetida do esforço de compreender, resolver e explicar — especialmente durante a aquisição de fundamentos.

Os dados brasileiros mostram por que oferecer mediação é relevante:

- Na pesquisa **TIC Educação 2024**, divulgada pelo CGI.br/Cetic.br em 2025, **7 em cada 10 estudantes do Ensino Médio que usam a Internet** disseram recorrer à IA generativa para pesquisas escolares; **32%** afirmaram ter recebido orientação da escola sobre como usar essas ferramentas.
- Considerando estudantes usuários da Internet do Ensino Fundamental e do Ensino Médio, **37%** relataram uso de IA generativa em pesquisas escolares; **19%** disseram ter recebido orientação de professores para aplicar a tecnologia em atividades de aprendizagem.

Esses números medem **adoção e orientação**, não uma queda cognitiva. A TIC Educação não avaliou se o uso de IA causou perda de aprendizagem ou de pensamento crítico no Brasil.

O referencial do TCC também discute resultados de estudos internacionais:

- Em um experimento de campo com cerca de mil estudantes de matemática do Ensino Médio, o grupo que usou um assistente de IA sem salvaguardas teve desempenho **17% inferior ao grupo sem acesso quando a ferramenta foi retirada**. Uma versão configurada para apoiar a aprendizagem atenuou em grande parte esse efeito (Bastani et al., 2025).
- Em um estudo correlacional com 666 participantes, o uso mais frequente de ferramentas de IA apareceu associado a menor pensamento crítico, com o descarregamento cognitivo como mediador (Gerlich, 2025). **Associação não demonstra causa.**

O TCC é uma revisão bibliográfica exploratória e o desenvolvimento de um protótipo; não coletou dados cognitivos próprios nem demonstrou que a IA cause declínio cognitivo. “Neuroplasticidade reversa” e “dívida cognitiva transversal” são conceitos propostos no trabalho para organizar riscos e hipóteses, não diagnósticos ou efeitos comprovados.

## A solução da Astro

A Astro foi desenhada para apoiar o processo, não substituir o raciocínio do estudante. Na interação, suas instruções pedagógicas orientam o modelo a:

1. explicar o conceito sem entregar diretamente a solução;
2. fazer perguntas que ajudem o estudante a analisar o problema;
3. propor uma pequena etapa para o estudante resolver com as próprias palavras;
4. usar o histórico para dar continuidade ao estudo e aceitar preferências de ritmo e estilo, sem substituir as regras pedagógicas.

Assim, a contribuição do projeto é uma forma concreta de aplicar à tutoria os requisitos derivados da pesquisa: assistência guiada, participação ativa e continuidade. A solução é um protótipo funcional; sua eficácia pedagógica ainda precisa ser avaliada com estudantes.

### A equipe treinou um modelo de IA?

Não. A equipe **não treinou nem fez fine-tuning de um modelo** e não criou um modelo fundacional próprio. A Astro utiliza modelos existentes da OpenAI ou do Google Gemini. O que a equipe desenvolveu foi a aplicação e sua abordagem pedagógica: as instruções de sistema, o fluxo da tutoria, a personalização e a experiência de estudo. A cada chamada, a aplicação envia ao provedor as instruções, o histórico da conversa e as preferências do estudante.

## O que a Astro oferece

- **Tutoria guiada:** orienta por conceitos, perguntas e pequenas etapas, em vez de se apresentar como um gerador de gabaritos.
- **Ajuda contextual:** mantém conversas e histórico para retomar o percurso de estudo.
- **Personalização:** permite ajustar o nome, o ritmo e o estilo da orientação sem substituir as diretrizes pedagógicas.
- **Autenticação e persistência:** usa Firebase Authentication e Cloud Firestore para contas, preferências e conversas.
- **Pesquisas globais:** apresenta perguntas recentes da comunidade, limitadas em tamanho e tempo de exibição.
- **Dois provedores de IA:** permite configurar OpenAI ou Gemini.

As diretrizes são enviadas ao modelo como instruções, não incorporadas por treinamento. Como a geração depende do provedor, o prompt orienta o comportamento, mas não garante que toda resposta recusará uma solução pronta. O bloqueio de seleção e cópia na interface é uma barreira de experiência para incentivar a reformulação, não um mecanismo de segurança nem uma garantia contra plágio.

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

## Como funciona

1. O estudante cria uma conta ou entra com e-mail e senha.
2. A aplicação carrega as preferências e conversas associadas à conta.
3. Ao enviar uma mensagem, a Astro combina a pergunta, o histórico da conversa e as instruções pedagógicas.
4. O provedor configurado gera uma orientação, que é exibida na conversa e persistida no Firestore.

O comportamento de tutoria é orientado por instruções de sistema e pelo contexto enviado a cada chamada; a geração usa temperatura `0.7` e não integra busca na web nem recuperação de documentos.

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

O TCC reúne uma revisão bibliográfica e o desenvolvimento do protótipo. A Astro.ia mostra que os requisitos derivados da literatura podem ser implementados em uma aplicação funcional; não é apresentada como comprovação de que a ferramenta melhora a aprendizagem. Uma avaliação com estudantes é necessária para medir esse efeito.

### Fontes

- [TIC Educação 2024 — CGI.br/Cetic.br: dados sobre uso de IA generativa por estudantes](https://cetic.br/noticia/sete-em-cada-dez-alunos-do-ensino-medio-usam-ia-generativa-em-pesquisas-escolares-revela-tic-educacao/)
- Bastani et al. (2025), [“Generative AI without guardrails can harm learning”](https://doi.org/10.1073/pnas.2422633122), *Proceedings of the National Academy of Sciences*.
- Gerlich (2025), [“AI tools in society: impacts on cognitive offloading and the future of critical thinking”](https://doi.org/10.3390/soc15010006), *Societies*.

## Créditos

Desenvolvido por Bruno Resende Ribeiro, Eliseu Pereira da Silva, Nicolas Ribeiro Rocha, Rian Douglas Soares Santos, Ryan Victor Vieira Quintiliano Martins e Victor Rodrigues da Silva, sob orientação de Rodrigo Cezar da Silveira Romero e Francisco José Rodrigues da Silva Junior.

Trabalho de Conclusão de Curso em Engenharia de Software, Centro Universitário de Belo Horizonte (UniBH), 2026.
