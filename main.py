import os
from pathlib import Path
from typing import List, Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text, create_engine, func
from sqlalchemy.orm import Session, declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL")
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# A API de produtos original permanece disponível para os consumidores existentes.
class ProdutoModel(Base):
    __tablename__ = "produtos"
    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String, index=True)
    preco = Column(Float)


class VagaModel(Base):
    __tablename__ = "vagas"
    id = Column(Integer, primary_key=True)
    titulo = Column(String(120), nullable=False)
    empresa = Column(String(120), nullable=False)
    localidade = Column(String(120), nullable=False)
    modalidade = Column(String(20), nullable=False)
    salario = Column(String(80), nullable=False, default="A combinar")
    descricao = Column(Text, nullable=False)
    criada_em = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


class CandidaturaModel(Base):
    __tablename__ = "candidaturas"
    id = Column(Integer, primary_key=True)
    vaga_id = Column(Integer, ForeignKey("vagas.id"), nullable=False, index=True)
    nome = Column(String(120), nullable=False)
    email = Column(String(254), nullable=False)
    mensagem = Column(Text, nullable=False)
    criada_em = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


Base.metadata.create_all(bind=engine)


class ProdutoSchema(BaseModel):
    nome: str
    preco: float


class ProdutoResponse(ProdutoSchema):
    id: int
    model_config = ConfigDict(from_attributes=True)


class VagaSchema(BaseModel):
    titulo: str = Field(min_length=1, max_length=120)
    empresa: str = Field(min_length=1, max_length=120)
    localidade: str = Field(min_length=1, max_length=120)
    modalidade: Literal["Presencial", "Híbrido", "Remoto"]
    salario: str = Field(default="A combinar", min_length=1, max_length=80)
    descricao: str = Field(min_length=1, max_length=3000)

    @field_validator("titulo", "empresa", "localidade", "salario", "descricao", mode="before")
    @classmethod
    def trim_text(cls, value):
        return value.strip() if isinstance(value, str) else value


class VagaResponse(VagaSchema):
    id: int
    model_config = ConfigDict(from_attributes=True)


class CandidaturaSchema(BaseModel):
    nome: str = Field(min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$")
    mensagem: str = Field(min_length=1, max_length=2000)

    @field_validator("nome", "email", "mensagem", mode="before")
    @classmethod
    def trim_text(cls, value):
        return value.strip() if isinstance(value, str) else value


class CandidaturaResponse(CandidaturaSchema):
    id: int
    vaga_id: int
    model_config = ConfigDict(from_attributes=True)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


app = FastAPI(title="Serviço Fácil")
static_dir = Path(__file__).resolve().parent / "static"
app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/app", include_in_schema=False)
def interface():
    return FileResponse(static_dir / "index.html")


@app.get("/")
def read_root():
    return {"message": "API rodando com Postgres!"}


@app.post("/vagas", response_model=VagaResponse, status_code=201)
def criar_vaga(vaga: VagaSchema, db: Session = Depends(get_db)):
    nova = VagaModel(**vaga.model_dump())
    db.add(nova)
    db.commit()
    db.refresh(nova)
    return nova


@app.get("/vagas", response_model=List[VagaResponse])
def listar_vagas(db: Session = Depends(get_db)):
    return db.query(VagaModel).order_by(VagaModel.id.desc()).all()


@app.post("/vagas/{vaga_id}/candidaturas", response_model=CandidaturaResponse, status_code=201)
def candidatar(vaga_id: int, candidatura: CandidaturaSchema, db: Session = Depends(get_db)):
    if not db.get(VagaModel, vaga_id):
        raise HTTPException(status_code=404, detail="Vaga não encontrada")
    nova = CandidaturaModel(vaga_id=vaga_id, **candidatura.model_dump())
    db.add(nova)
    db.commit()
    db.refresh(nova)
    return nova


@app.get("/vagas/{vaga_id}/candidaturas", response_model=List[CandidaturaResponse])
def listar_candidaturas(vaga_id: int, db: Session = Depends(get_db)):
    if not db.get(VagaModel, vaga_id):
        raise HTTPException(status_code=404, detail="Vaga não encontrada")
    return db.query(CandidaturaModel).filter(CandidaturaModel.vaga_id == vaga_id).order_by(CandidaturaModel.id.desc()).all()


@app.post("/produtos", response_model=ProdutoResponse)
def criar_produto(produto: ProdutoSchema, db: Session = Depends(get_db)):
    novo = ProdutoModel(**produto.model_dump())
    db.add(novo)
    db.commit()
    db.refresh(novo)
    return novo


@app.get("/produtos", response_model=List[ProdutoResponse])
def listar_produtos(db: Session = Depends(get_db)):
    return db.query(ProdutoModel).all()


@app.delete("/produtos/{produto_id}")
def deletar_produto(produto_id: int, db: Session = Depends(get_db)):
    produto = db.get(ProdutoModel, produto_id)
    if not produto:
        raise HTTPException(status_code=404, detail="Produto não encontrado")
    db.delete(produto)
    db.commit()
    return {"message": "Produto removido com sucesso"}
