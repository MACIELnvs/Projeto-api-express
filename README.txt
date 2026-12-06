================================================================================
API DE SERVIÇOS DO PET SHOP
Express + TypeScript + Prisma + MySQL  |  Desenvolvimento Backend II
Autor: Alexandre Maciel
================================================================================

1. DESCRIÇÃO DO TEMA
--------------------------------------------------------------------------------
API RESTful para gerenciar os SERVIÇOS oferecidos por um pet shop (banho, tosa,
hidratação, escovação de dentes etc.). Cada serviço tem nome, preço, duração,
porte do animal atendido e descrição. Cada serviço pode ter vários AGENDAMENTOS
(relação um-para-muitos: Serviço 1 -> N Agendamentos).

Recurso principal: /servicos

Campos do serviço (regras do tema em destaque):
  nome            texto, 2 a 100 caracteres, ÚNICO
  preco           decimal (DECIMAL(10,2)), maior que zero
  duracaoMinutos  inteiro entre 5 e 480
  porteAnimal     SÓ "pequeno", "medio" ou "grande" (aceita também "médio")
  descricao       texto opcional (até 255 caracteres)

Campos de apoio exigidos pelo trabalho: ativo (Boolean, padrão true, criado
pela 2ª migration), criadoEm e atualizadoEm (controle automático) e id.

Agendamento (2º model): id, servicoId, nomePet, nomeTutor, dataHora, criadoEm,
atualizadoEm.

Banco: tabelas em snake_case (servicos, agendamentos) via @map/@@map; código em
camelCase.


2. ARQUITETURA (MVC EM CAMADAS)
--------------------------------------------------------------------------------
  Model       -> src/tipos + src/repositorios (Prisma) + prisma/schema.prisma
  View        -> respostas JSON (e Swagger UI em /docs)
  Controller  -> src/controllers (só traduz HTTP)
  Regras      -> src/services (não importa Express nem Prisma)

  src/
    app.ts            monta o Express (separado de servidor.ts)
    servidor.ts       sobe o servidor e encerra o pool do banco no Ctrl+C
    config/           ambiente.ts (valida .env), banco.ts (PrismaClient único)
    rotas/            URIs -> controllers (rotas fixas antes de /:id)
    controllers/      HTTP <-> service; lança ErroHttp (400, 422)
    services/         regras de negócio; lança ErroNegocio
    repositorios/     acesso ao banco, mapeamento registro -> interface
    middlewares/      registrarRequisicao, exigirJson, metodoNaoPermitido,
                      rotaNaoEncontrada, tratarErros (único ponto de erro)
    erros/            ErroHttp, ErroNegocio
    tipos/            interfaces e tipos
    validacao/        leitura/validação do corpo e da query string
    generated/        client do Prisma (gerado, não vai para o Git)
  prisma/             schema.prisma, migrations/, seed.ts
  docs/openapi.yaml   contrato OpenAPI (Swagger UI em /docs)
  postman/            collection + environment Local


3. LISTA DE ROTAS
--------------------------------------------------------------------------------
  GET     /servicos                      Lista com busca, filtros, ordenação
                                         e paginação          -> 200
  GET     /servicos/estatisticas         ROTA EXTRA (total, ativos, médias,
                                         contagem por porte)   -> 200
  GET     /servicos/:id                  Busca por id          -> 200 | 400 | 404
  GET     /servicos/:id/agendamentos     SUB-RECURSO: agendamentos do serviço
                                         (paginado)            -> 200 | 400 | 404
  POST    /servicos                      Cria                  -> 201 + Location
  PUT     /servicos/:id                  Substitui por completo -> 200
  PATCH   /servicos/:id                  Atualiza parcialmente  -> 200
  DELETE  /servicos/:id                  Remove                -> 204 (sem corpo)
  GET     /docs                          Swagger UI
  GET     /docs/openapi.json             Especificação em JSON

Query string da listagem (GET /servicos):
  busca       texto procurado em nome e descricao
  porte       pequeno | medio | grande
  ativo       true | false
  precoMin    preço mínimo         precoMax    preço máximo
  ordem       nome | preco | duracaoMinutos | criadoEm
  direcao     asc (padrão) | desc
  pagina      padrão 1             limite      padrão 10, MÁXIMO 100

Resposta da listagem: { "dados": [...], "total": 12, "pagina": 1, "limite": 10 }

Exemplo: GET /servicos?busca=banho&porte=pequeno&ordem=preco&direcao=desc&limite=5

Corpo do POST/PUT:
  { "nome": "Banho Pequeno Porte", "preco": 50, "duracaoMinutos": 45,
    "porteAnimal": "pequeno", "descricao": "Opcional", "ativo": true }
  (obrigatórios: nome, preco, duracaoMinutos, porteAnimal)

Formato de TODO erro (sempre JSON): { "erro": "mensagem" }


4. STATUS HTTP
--------------------------------------------------------------------------------
  200  OK                         GET, PUT, PATCH
  201  Created (+ Location)       POST
  204  No Content (sem corpo)     DELETE
  400  Bad Request                id inválido, pagina/limite inválidos (limite
                                  > 100), filtro inválido, JSON malformado
  404  Not Found                  serviço inexistente ou rota inexistente
  405  Method Not Allowed         método não previsto na URI (ex.: DELETE /servicos)
  409  Conflict                   nome duplicado; serviço com agendamentos
  413  Payload Too Large          corpo maior que LIMITE_CORPO
  415  Unsupported Media Type     Content-Type diferente de application/json
  422  Unprocessable Entity       campos ausentes/tipo errado; regra de valor
  500  Internal Server Error      erro inesperado


5. REGRAS DE NEGÓCIO (src/services/servicos.service.ts)
--------------------------------------------------------------------------------
  Regra                                                           Status
  --------------------------------------------------------------  ------
  R1  preco deve ser maior que zero (e ter no máximo 2 casas)       422
  R2  duracaoMinutos deve ser inteiro entre 5 e 480                 422
  R3  porteAnimal só pode ser pequeno, medio ou grande              422
  R4  nome deve ter de 2 a 100 caracteres                           422
  R5  nome é único (vale no POST, PUT e PATCH)                      409
  R6  serviço com agendamentos NÃO pode ser removido (relação)      409
  R7  PATCH precisa de ao menos um campo                            422
  R8  serviço inexistente (GET/PUT/PATCH/DELETE/sub-recurso)        404

Quem monta a resposta: os services lançam ErroNegocio, os controllers lançam
ErroHttp e o middleware tratarErros é o único lugar que transforma erro em
resposta JSON (ErroNegocio: invalido->422, conflito->409, nao_encontrado->404).


6. PASSO A PASSO PARA RODAR DO ZERO
--------------------------------------------------------------------------------
Pré-requisitos: Node.js 20.19+ (ou 22.12+), npm e MySQL 8 em execução.
O usuário do MySQL precisa poder criar bancos (ex.: root), pois o
`prisma migrate dev` cria o banco e um banco "shadow" temporário.

  1) Entre na pasta do projeto:
         cd api-express-Alexandre-Maciel

  2) Crie o arquivo .env a partir do exemplo e ajuste a senha do MySQL:
         cp .env.example .env          (Windows: copy .env.example .env)
     Edite a DATABASE_URL, por exemplo:
         DATABASE_URL="mysql://root:minhaSenha@localhost:3306/petshop"
     (se a senha tiver caracteres especiais, codifique-os: @ vira %40 etc.)

  3) Instale as dependências (o postinstall já roda `prisma generate`):
         npm install

  4) Valide o schema do Prisma:
         npx prisma validate

  5) Crie o banco e aplique as 3 migrations (servicos, campo ativo, agendamentos):
         npx prisma migrate dev

  6) Popule o banco (12 serviços e 14 agendamentos). Pode repetir quando quiser;
     o seed limpa as tabelas e reinicia os ids:
         npx prisma db seed

  7) Rode em desenvolvimento:
         npm run dev
     ou em produção:
         npm run build
         npm start

  8) Acesse:
         http://localhost:3000/servicos
         http://localhost:3000/docs          (Swagger UI)

Comandos de verificação do projeto:
         npx tsc --noEmit
         npm run build  &&  npm start
         npx prisma validate
         npx @redocly/cli lint docs/openapi.yaml --extends=spec
         npx prisma db seed

Se o `prisma migrate dev` pedir para resetar o banco ou acusar divergência
(banco já usado antes), rode:  npx prisma migrate reset  (apaga e recria tudo,
inclusive roda o seed).

Scripts do package.json:
  dev          tsx watch src/servidor.ts
  build        tsc
  start        node dist/servidor.js
  postinstall  prisma generate


7. TESTANDO NO POSTMAN
--------------------------------------------------------------------------------
  1) Rode `npx prisma db seed` e deixe a API no ar (npm run dev).
  2) No Postman: Import -> selecione os dois arquivos da pasta postman/:
       - API de Serviços do Pet Shop.postman_collection.json
       - Local.postman_environment.json
  3) Escolha o environment "Local" (base_url = http://localhost:3000).
  4) Collection Runner -> execute a collection inteira.

A collection tem 30 requisições, todas com teste de status:
  Pasta 1 - CRUD: listar, listar com filtros, estatísticas, criar (guarda o id
            em ultimo_id), buscar, sub-recurso, PUT, PATCH, DELETE e buscar o
            removido (404). Ela mesma cria e apaga seu registro, então pode ser
            rodada várias vezes.
  Pasta 2 - Regras de negócio: R1, R2, R3, R5 (POST e PATCH), R6 e R7.
  Pasta 3 - Contrato HTTP: 400, 404, 405, 415 e 422.

As regras R6 e a do sub-recurso usam o serviço de id 1, que o seed cria com 3
agendamentos. Se a collection for interrompida no meio e sobrar um registro de
teste, rode o seed de novo.


8. VARIÁVEIS DE AMBIENTE (.env)
--------------------------------------------------------------------------------
  PORTA         porta HTTP (obrigatória)                      ex.: 3000
  NODE_ENV      development | production | test               ex.: development
  LIMITE_CORPO  tamanho máximo do corpo das requisições       ex.: 10kb
  DATABASE_URL  conexão MySQL (obrigatória), sem senha real no .env.example
