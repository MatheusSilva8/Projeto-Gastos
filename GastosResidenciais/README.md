# Livro-Caixa — Controle de Gastos Residenciais

Sistema de controle de gastos residenciais com cadastro de pessoas, cadastro
de transações (receitas/despesas) e consulta de totais.

- **Backend:** .NET 8 (ASP.NET Core Web API) + Entity Framework Core + SQLite
- **Frontend:** React + TypeScript (Vite)

## Pré-requisitos

Instale na sua máquina antes de começar:

1. **.NET SDK 8.0** — https://dotnet.microsoft.com/download
2. **Node.js 18+** (inclui o npm) — https://nodejs.org

Para conferir se já tem tudo instalado, rode no terminal:

```
dotnet --version
node --version
npm --version
```

## Passo a passo

### 1. Rodar o backend (API)

Abra um terminal na pasta `backend/GastosResidenciais.Api` e rode:

```
cd backend/GastosResidenciais.Api
dotnet restore
dotnet run
```

Na primeira execução, o `dotnet restore` vai baixar os pacotes NuGet
(Entity Framework Core, SQLite, Swagger) — isso exige internet.

Se tudo der certo, o terminal vai mostrar algo como:

```
Now listening on: http://localhost:5199
```

O banco de dados (`gastos.db`, arquivo SQLite) é criado automaticamente
na primeira execução, junto com as tabelas de Pessoas e Transações —
você não precisa rodar nenhum comando de migração manualmente.

Para conferir que a API está no ar e ver a documentação interativa dos
endpoints, acesse no navegador:

```
http://localhost:5199/swagger
```

**Deixe esse terminal aberto rodando o backend.**

### 2. Rodar o frontend (site)

Abra um **segundo terminal** (deixando o backend rodando no primeiro),
vá até a pasta `frontend` e rode:

```
cd frontend
npm install
npm run dev
```

O `npm install` baixa as dependências (React, React Router, Axios) —
também exige internet, e só precisa ser feito uma vez.

Quando terminar, o terminal vai mostrar algo como:

```
Local:   http://localhost:5173/
```

Acesse esse endereço no navegador — é o site.

### 3. Usando o sistema

O site tem três abas na barra lateral:

1. **Pessoas** — cadastre moradores (nome + idade) e veja/apague a lista.
   Ao apagar uma pessoa, todas as transações dela são apagadas junto.
2. **Transações** — lance receitas e despesas, escolhendo a pessoa dona
   da transação. Se a pessoa selecionada for menor de 18 anos, a opção
   "Receita" fica bloqueada automaticamente (só despesa é permitida).
3. **Totais** — mostra, para cada pessoa, o total de receitas, despesas
   e o saldo (receita − despesa); no final da tabela aparece o total
   geral somando todas as pessoas.

### Ordem recomendada de uso

Como uma transação sempre precisa de uma pessoa já existente, cadastre
primeiro alguém em **Pessoas** antes de tentar lançar uma transação em
**Transações**.

## Estrutura do projeto

```
GastosResidenciais/
├── backend/
│   └── GastosResidenciais.Api/
│       ├── Controllers/       Endpoints da API (Pessoas, Transacoes, Totais)
│       ├── Models/             Entidades do banco (Pessoa, Transacao)
│       ├── DTOs/                Objetos de entrada/saída da API
│       ├── Data/                 DbContext do Entity Framework Core
│       └── Program.cs             Configuração da aplicação
└── frontend/
    └── src/
        ├── api/               Funções que chamam a API (axios)
        ├── pages/              As três telas (Pessoas, Transações, Totais)
        ├── components/           Navegação lateral
        └── types/                 Tipos TypeScript compartilhados
```

Todo o código tem comentários explicando a lógica de cada parte,
especialmente as regras de negócio:
- deleção em cascata de transações ao apagar uma pessoa
  (`Data/AppDbContext.cs`, configuração `OnDelete(DeleteBehavior.Cascade)`);
- restrição de menores de idade a apenas despesas
  (`Controllers/TransacoesController.cs`, método `Criar`);
- cálculo dos totais por pessoa e geral
  (`Controllers/TotaisController.cs`).

## Solução de problemas comuns

- **"Não foi possível conectar à API"** no site: confirme que o terminal
  do backend ainda está rodando e que a URL é `http://localhost:5199`.
  Se você mudar a porta do backend, atualize também
  `frontend/src/api/client.ts`.
- **Erro de CORS** no navegador: confirme que o frontend está rodando na
  porta `5173` (padrão do Vite). Outras portas precisam ser adicionadas
  em `Program.cs`, na configuração de CORS.
- **`dotnet: command not found`**: o .NET SDK não está instalado ou não
  está no PATH — reinstale a partir do link de pré-requisitos.
