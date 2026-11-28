-- Executado pelo PostgreSQL somente na criação de um volume vazio.
-- Tabela anterior preservada para compatibilidade com a API de produtos.
CREATE TABLE IF NOT EXISTS produtos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR,
    preco DOUBLE PRECISION
);
CREATE INDEX IF NOT EXISTS ix_produtos_id ON produtos (id);
CREATE INDEX IF NOT EXISTS ix_produtos_nome ON produtos (nome);

CREATE TABLE IF NOT EXISTS vagas (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(120) NOT NULL,
    empresa VARCHAR(120) NOT NULL,
    localidade VARCHAR(120) NOT NULL,
    modalidade VARCHAR(20) NOT NULL,
    salario VARCHAR(80) NOT NULL DEFAULT 'A combinar',
    descricao TEXT NOT NULL,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS candidaturas (
    id SERIAL PRIMARY KEY,
    vaga_id INTEGER NOT NULL REFERENCES vagas(id),
    nome VARCHAR(120) NOT NULL,
    email VARCHAR(254) NOT NULL,
    mensagem TEXT NOT NULL,
    criada_em TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS ix_candidaturas_vaga_id ON candidaturas (vaga_id);
