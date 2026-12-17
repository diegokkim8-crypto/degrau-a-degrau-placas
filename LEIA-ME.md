# Desafio Degrau a Degrau · versão placas

Segunda opção do sistema: sem tablets. Cada andar tem uma placa com QR Code, e o colaborador faz o check-in pelo app no celular.

| Parte | Endereço |
| --- | --- |
| App do celular | `https://diegokkim8-crypto.github.io/degrau-a-degrau-placas/` |
| Painel da comissão | `https://diegokkim8-crypto.github.io/degrau-a-degrau-placas/painel/` |

## Regras do sistema
- Prédio de 5 andares. Degraus por andar: 1º = 12; do 2º ao 5º = 10.
- Quiz: a comissão libera um quiz no painel (aba Quiz). Ele aparece no celular de cada colaborador depois de um check-in feito com o quiz liberado. Quem acertar todas as perguntas ganha os pontos extras (padrão: +60 degraus). Cada pessoa responde uma vez só.
- Cadastro uma vez só no app (matrícula), e a matrícula fica ligada àquele celular. Troca de celular só com liberação no painel.
- Tempo mínimo de 5 segundos entre check-ins em andares diferentes.
- No mesmo andar, intervalo de 1 hora entre um check-in e outro (check-in sequencial não é aceito). O tempo pode ser mudado no painel, em Ajustes.
- Horário de expediente opcional (ligado no painel, em Ajustes).
- Códigos das placas trocados pela comissão no início de cada mês. Placa antiga deixa de valer.
- Tudo isso é conferido pelo banco de dados (arquivo `firestore.rules`), e não só pelo app.

## Como ligar o banco de dados (Firebase, gratuito)
1. Entre em https://console.firebase.google.com e crie um projeto (ex.: `degrau-placas`). O Google Analytics pode ficar desligado.
2. Na tela do projeto, toque no ícone **Web** (`</>`), dê um apelido e registre. Copie o bloco `firebaseConfig` e cole os valores em `config.js`.
3. **Authentication** → Começar → Método de login: ative **Anônimo** e **E-mail/senha**.
   - Aba Usuários → Adicionar usuário: e-mail e senha de quem vai usar o painel.
   - Configurações → Domínios autorizados → adicione `diegokkim8-crypto.github.io`.
4. **Firestore Database** → Criar banco de dados → local `southamerica-east1 (São Paulo)` → modo de produção.
   - Aba **Regras**: apague o conteúdo, cole o arquivo `firestore.rules` e toque em Publicar.
   - Aba **Dados**: Iniciar coleção `config` → documento com ID `acesso` → campo `admins`, tipo **array**, com o e-mail do painel em letras minúsculas.
5. Abra o painel, entre com o e-mail e a senha, cadastre as matrículas (aba Colaboradores) e gere os códigos (aba Placas).
6. Imprima as 5 placas (A5) e cole perto da porta da escada de cada andar.

## Arquivos
```
index.html            app do celular
painel/index.html     painel da comissão
config.js             dados do Firebase e regras de degraus
common.js, style.css  funções e visual compartilhados
firestore.rules       regras de segurança do banco (colar no console)
sw.js, manifest       app instalável e funcionando sem internet
lib/                  bibliotecas (Firebase, leitor e gerador de QR Code, Excel)
```

## Como soltar um quiz

1. No painel, abra a aba **Quiz**.
2. Cole o quiz no campo (título, perguntas numeradas, alternativas A–D e a linha "Resposta correta: X" depois de cada pergunta). Toque em **Conferir perguntas** e veja se as certas aparecem em verde.
3. Escolha os pontos extras e toque em **Salvar quiz**.
4. Na lista, toque em **Liberar** duas vezes. A partir daí, o quiz aparece para quem fizer o próximo check-in.
5. Acompanhe em **Resultados**. Para tirar do ar, toque em **Encerrar quiz** (duas vezes). Só um quiz fica liberado por vez.

## Avisos de quiz no celular

- Um robô no GitHub (pasta `avisos`, agendamento em `.github/workflows/avisos.yml`) roda a cada 5 minutos.
- Quando um quiz é liberado, ele manda uma notificação para os celulares que ativaram os avisos (menos quem já respondeu). Enquanto o quiz estiver liberado, manda um lembrete por dia útil, a partir das 10h, para quem ainda não respondeu. O botão "Enviar lembrete agora" do painel também é atendido.
- O GitHub pode atrasar o agendamento: o aviso chega em 5 a 15 minutos.
- Configuração (uma vez): usuário `avisos@degrau-placas.app` no Firebase Authentication e a mesma senha no segredo `AVISOS_SENHA` do GitHub (Settings → Secrets and variables → Actions).
- No iPhone, os avisos só funcionam com o app adicionado à Tela de Início (iOS 16.4 ou mais novo).
