<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:cd7c40fdb99bc30b40009916cfe3d1cedcf41743e143c4f627f2c2bc7cd988bd -->

# Serviço Fácil

A Serviço Fácil é uma aplicação web acadêmica que aproxima pessoas de oportunidades de trabalho. Empresas podem publicar vagas e consultar candidaturas; candidatos podem buscar por cargo, empresa, cidade ou modalidade e enviar uma apresentação.

**Demonstração acadêmica:** não há autenticação nem controle de acesso. Qualquer visitante pode publicar vagas e consultar as candidaturas, incluindo nome, e-mail e mensagem. Use somente dados fictícios. A aplicação não envia e-mails e não foi preparada para uso público com dados reais.

## Executar

Pré-requisitos: Docker e Docker Compose. Na pasta do projeto:

```sh
cp .env.example .env
docker compose up --build -d
```

Acesse **http://localhost:8000/app**. Para demonstrar, publique uma vaga, procure por ela e envie uma candidatura fictícia; o botão **Ver candidaturas** mostra os envios para cada vaga. A documentação interativa da API está em http://localhost:8000/docs.

Para parar: `docker compose down`. Os dados permanecem no volume `postgres_data`. Para apagar todos os dados e começar novamente, execute `docker compose down -v`.

O `.env.example` contém credenciais de exemplo para uso local. Altere usuário, senha e banco em `.env` e ajuste `DATABASE_URL` para os mesmos valores. No Compose o host do banco é `database`. Não publique o arquivo `.env`. A porta 5432 é exposta para ferramentas locais de banco; remova seu mapeamento do Compose se não for necessário.

## Arquitetura

```mermaid
flowchart LR
    U[Pessoa candidata ou empresa] -->|Navegador: HTML, CSS e JavaScript| A
    subgraph Containers Docker Compose
      A[FastAPI: interface e API] -->|SQLAlchemy| B[(PostgreSQL)]
      B --> V[(Volume postgres_data)]
    end
```

O frontend é servido pelo FastAPI e faz requisições HTTP à API na mesma origem. A API valida os dados e usa SQLAlchemy para acessar PostgreSQL. A tabela `vagas` armazena as oportunidades; `candidaturas` referencia a vaga por chave estrangeira. A tabela de produtos e seus endpoints foram preservados do projeto inicial. O Compose aguarda o banco ficar saudável antes de iniciar a aplicação.

O script [`sql/init.sql`](sql/init.sql) cria as tabelas e índices na primeira inicialização de um volume vazio. O modelo SQLAlchemy também cria tabelas ausentes quando a aplicação inicia. Scripts de inicialização do PostgreSQL não são executados novamente em um volume existente; alterações futuras em tabelas existentes exigem migrações.

### API principal

| Método e rota | Função |
| --- | --- |
| `GET /vagas` | Lista as vagas, da mais recente para a mais antiga. |
| `POST /vagas` | Publica uma vaga. |
| `POST /vagas/{id}/candidaturas` | Envia uma candidatura; retorna 404 se a vaga não existir. |
| `GET /vagas/{id}/candidaturas` | Lista as candidaturas de uma vaga. |

Exemplo de vaga para `POST /vagas`:

```json
{"titulo":"Assistente administrativo","empresa":"Empresa Exemplo","localidade":"Recife, PE","modalidade":"Híbrido","salario":"A combinar","descricao":"Atendimento e organização de documentos."}
```

Exemplo de candidatura para `POST /vagas/1/candidaturas`:

```json
{"nome":"Pessoa Exemplo","email":"pessoa@example.com","mensagem":"Tenho interesse na oportunidade."}
```

A rota `/` e a API `/produtos` do projeto original continuam disponíveis.

## Publicar no GitHub e no Docker Hub

1. Envie os arquivos deste projeto para o repositório GitHub, incluindo o Dockerfile, os arquivos Compose, `sql/init.sql` e esta documentação. Não envie `.env`.
2. Crie um repositório `minicurso-devops` no Docker Hub. Nas configurações do repositório GitHub, adicione os secrets `DOCKERHUB_USERNAME` e `DOCKERHUB_TOKEN`, usando um token do Docker Hub com permissão de escrita.
3. Ao enviar para a branch `main`, o workflow `.github/workflows/docker.yaml` constrói e publica a imagem com as tags `latest` e o hash curto do commit. Confira o resultado em **Actions** e no Docker Hub.
4. Para executar a imagem publicada, configure em `.env` o valor `APP_IMAGE=seu-usuario/minicurso-devops:latest` com o nome real. Depois execute:

```sh
docker compose -f docker-compose.prod.yaml up -d
```

O Compose de produção baixa a imagem indicada e usa o mesmo script SQL e um volume PostgreSQL. A publicação depende da configuração da conta e da conclusão do workflow; ter esses arquivos no projeto não publica a imagem automaticamente.


<!-- /coderabbit-ai-generated:v1 -->