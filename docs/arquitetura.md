
# Arquitetura do ObservaClima

## Visão Geral

O ObservaClima segue uma arquitetura **cliente-servidor** com separação clara entre backend (Django + PostgreSQL) e frontend (HTML/JS/Chart.js), comunicando-se via API REST.

## Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  ┌─────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  HTML/Django│  │  CSS/Bootstrap│  │  JS/Chart.js      │  │
│  │  Templates  │  │  (style.css)  │  │  (dashboard.js)   │  │
│  └─────────────┘  └──────────────┘  └───────────────────┘  │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP/JSON
┌──────────────────────────────▼──────────────────────────────┐
│                         BACKEND                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Django + Django REST Framework           │   │
│  │  ┌────────────┐  ┌────────────┐  ┌───────────────┐  │   │
│  │  │  Views     │  │ Serializers│  │  URLs/Routes  │  │   │
│  │  └────────────┘  └────────────┘  └───────────────┘  │   │
│  └──────────────────────────┬───────────────────────────┘   │
│                             │ ORM                            │
│  ┌──────────────────────────▼───────────────────────────┐   │
│  │                    PostgreSQL 16                      │   │
│  │  ┌──────────────────────────────────────────────┐    │   │
│  │  │  climate_weatherrecord (tabela principal)    │    │   │
│  │  │  - date, temp_max, temp_min, temp_avg        │    │   │
│  │  │  - precipitation, city, created_at           │    │   │
│  │  └──────────────────────────────────────────────┘    │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                      PIPELINE ETL                            │
│  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌──────────┐   │
│  │ extract  │─▶│ validate  │─▶│ transform│─▶│   load   │   │
│  │ (API)    │  │ (regras)  │  │ (Pandas) │  │  (ORM)   │   │
│  └──────────┘  └───────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────┐
│                    FONTE EXTERNA                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              Open-Meteo Archive API                   │   │
│  │  https://archive-api.open-meteo.com/v1/archive        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Fluxo de Dados

### 1. Coleta Automática (diária)
```
Task Scheduler (06:00)
    → python manage.py collect_weather_data
        → pipeline/extract.py (busca dados da API)
        → pipeline/validate.py (valida integridade)
        → pipeline/transform.py (converte para DataFrame)
        → pipeline/load.py (salva no PostgreSQL via ORM)
        → logs/collect.log (registra execução)
```

### 2. Consulta via Dashboard
```
Usuário acessa http://127.0.0.1:8000/
    → Django renderiza templates/dashboard.html
    → dashboard.js faz fetch para /api/weather/*
    → Django REST Framework retorna JSON
    → Chart.js renderiza gráficos no navegador
```

## Decisões Técnicas (ADRs)

### ADR-001: Por que PostgreSQL em vez de SQLite?
- **Contexto:** Projeto acadêmico que simula ambiente de produção
- **Decisão:** Usar PostgreSQL 16
- **Justificativa:** PostgreSQL é o banco mais usado em produção na indústria. Demonstra conhecimento de bancos relacionais robustos, suporte a concorrência, e configurações de usuário/permissões.
- **Consequências:** Requer instalação separada, mas agrega valor ao portfólio.

### ADR-002: Por que Django REST Framework?
- **Contexto:** Precisávamos de uma API para o dashboard consumir
- **Decisão:** Usar DRF com ViewSets e Routers
- **Justificativa:** DRF é o padrão da indústria para APIs Django. ViewSets reduzem código repetitivo e Routers geram URLs automaticamente.
- **Consequências:** API bem documentada e escalável.

### ADR-003: Por que Chart.js via CDN?
- **Contexto:** Dashboard precisa de gráficos interativos
- **Decisão:** Chart.js carregado via CDN
- **Justificativa:** Simplicidade (sem npm/build tools), documentação excelente, e performance adequada para o volume de dados (90 registros).
- **Consequências:** Dependência de internet para carregar a biblioteca (aceitável para desenvolvimento).

### ADR-004: Por que Management Commands para automação?
- **Contexto:** Coleta de dados precisa ser automatizada
- **Decisão:** Criar `collect_weather_data` como Management Command
- **Justificativa:** Padrão oficial do Django, acesso nativo ao ORM, fácil de agendar via Task Scheduler/cron.
- **Consequências:** Código limpo e integrado ao ecossistema Django.

### ADR-005: Por que média móvel de 7 dias?
- **Contexto:** Análise de tendências climáticas
- **Decisão:** Janela de 7 dias para média móvel
- **Justificativa:** 7 dias é um período comum em meteorologia para suavizar variações diárias e revelar tendências semanais. Balanceia responsividade e suavização.
- **Consequências:** Tendências mais claras sem perder granularidade excessiva.

## Segurança

- **Credenciais:** Armazenadas em `.env` (não versionado no Git)
- **Usuário do banco:** Dedicado (`observaclima_user`), sem privilégios de superusuário
- **DEBUG:** `True` apenas em desenvolvimento; deve ser `False` em produção
- **ALLOWED_HOSTS:** Restrito a `localhost` e `127.0.0.1` em desenvolvimento

## Escalabilidade

O projeto foi construído com escalabilidade em mente:
- **Múltiplas cidades:** O campo `city` no model permite expansão (basta adicionar coordenadas em `pipeline/extract.py`)
- **Mais variáveis climáticas:** Adicionar campos ao model e atualizar o pipeline
- **Frontend separado:** A API REST permite trocar o frontend Django por React/Vue no futuro
- **Deploy em nuvem:** A arquitetura é compatível com serviços como Render, Railway ou AWS
```

### 4.3. Tarefa 13.3 — Atualizar `docs/escopo.md`

Abra `docs/escopo.md` e **substitua a tabela "Registro de Evolução"** pela versão final:

```markdown
## 11. Registro de Evolução do Projeto (Diário de Bordo)

| Etapa | Descrição | Status | Data |
|-------|-----------|--------|------|
| **1** | Definição do escopo e requisitos | ✅ Concluído | 30/10/2026 |
| **2** | Módulo de extração da API Open-Meteo | ✅ Concluído | 31/10/2026 |
| **3** | Estruturação do repositório (`.gitignore`, READMEs) | ✅ Concluído | 31/10/2026 |
| **4** | Pipeline ETL: Validação e Transformação | ✅ Concluído | 03/11/2026 |
| **5** | PostgreSQL + `.env` + teste de conexão | ✅ Concluído | 03/11/2026 |
| **6** | Projeto Django + integração com PostgreSQL | ✅ Concluído | 04/11/2026 |
| **7** | Model `WeatherRecord` + migrations + load | ✅ Concluído | 04/11/2026 |
| **8** | API REST com DRF (4 endpoints iniciais) | ✅ Concluído | 05/11/2026 |
| **9** | Indicadores avançados (extremes, monthly, trends) | ✅ Concluído | 05/11/2026 |
| **10** | Dashboard completo (cards, gráficos, extremos) | ✅ Concluído | 05/11/2026 |
| **11** | Automatização via Management Command + Task Scheduler | ✅ Concluído | 27/11/2026 |
| **12** | Testes finais (pipeline, API, dashboard) | ✅ Concluído | 27/11/2026 |
| **13** | Documentação final e preparação para entrega | ✅ Concluído | 27/11/2026 |
```

E atualize a seção **Entregáveis**:

```markdown
## 10. Entregáveis
- [x] Repositório GitHub com código-fonte versionado e documentado
- [x] Documento de escopo e arquitetura do sistema
- [x] Pipeline ETL funcional (Extract, Validate, Transform, Load)
- [x] Banco de dados PostgreSQL configurado e populado (114+ registros)
- [x] API REST desenvolvida e testada (7 endpoints)
- [x] Dashboard web integrado e responsivo
- [x] Sistema de autenticação (nativo do Django)
- [x] Automatização das coletas (Task Scheduler)
- [x] Documentação completa (README, escopo, arquitetura)
```
