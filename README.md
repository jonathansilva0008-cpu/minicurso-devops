<!-- coderabbit-ai-generated:v1 -->

# Serviço Fácil

A Serviço Fácil é uma aplicação web acadêmica que reúne oportunidades de trabalho. Empresas podem publicar vagas e consultar candidaturas; pessoas candidatas podem buscar vagas e enviar uma apresentação.

## Funcionalidades

- Publicar vagas com informações como cargo, empresa, localidade e modalidade.
- Buscar vagas e filtrar por modalidade.
- Enviar e consultar candidaturas para uma vaga.

## Tecnologias

- **HTML, CSS e JavaScript:** interface no navegador.
- **Python e FastAPI:** servidor e API.
- **PostgreSQL e SQLAlchemy:** armazenamento e acesso aos dados.
- **Docker e Docker Compose:** execução da aplicação e do banco em containers.
- **GitHub Actions:** construção e publicação da imagem no Docker Hub.

## Como executar

É necessário ter o Docker e o Docker Compose instalados. No Windows ou macOS, abra o Docker Desktop e espere ele iniciar. Abra um terminal na pasta que contém `docker-compose.yaml` e execute:

**Windows (PowerShell):**

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
docker compose up --build -d
```

**Linux ou macOS:**

```sh
test -f .env || cp .env.example .env
docker compose up --build -d
```

Acesse a aplicação em [localhost:8000/app](http://localhost:8000/app). A documentação interativa da API está em [localhost:8000/docs](http://localhost:8000/docs).

Para parar os containers, execute `docker compose down`. Os dados permanecem armazenados no volume do PostgreSQL.

## Documentação e links

- [Documentação da aplicação](APLICACAO.md): arquitetura, banco de dados, API e publicação.
- [Imagem no Docker Hub](https://hub.docker.com/r/jojas/minicurso-devops).
- [Conteúdo original do minicurso](MINICURSO.md).

## Sobre a demonstração

Este é um projeto acadêmico sem autenticação ou controle de acesso. Qualquer visitante pode publicar vagas e consultar os dados das candidaturas. Use somente dados fictícios na demonstração.
