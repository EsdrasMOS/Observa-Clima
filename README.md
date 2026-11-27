# ObservaClima

[![Python](https://img.shields.io/badge/Python-3.13-blue)](https://www.python.org/)
[![Django](https://img.shields.io/badge/Django-6.1-green)](https://www.djangoproject.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)](https://www.postgresql.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

Plataforma web para coleta, armazenamento, análise e visualização de dados meteorológicos de Recife/PE.

## Sobre o Projeto

O ObservaClima é um sistema completo de monitoramento climático que:
- Coleta dados históricos da API pública [Open-Meteo](https://open-meteo.com/)
- Processa e valida os dados através de um pipeline ETL modular
- Armazena em banco de dados PostgreSQL
- Disponibiliza via API REST própria (Django REST Framework)
- Visualiza em dashboard interativo com gráficos (Chart.js)

**Projeto acadêmico** desenvolvido para a disciplina de Estágio Supervisionado.

## Funcionalidades

### Pipeline ETL
- Extração automática de dados da API Open-Meteo
- Validação de integridade (nulos, consistência, faixas válidas)
- Transformação para formato estruturado (Pandas DataFrame)
- Carga no PostgreSQL com upsert (evita duplicatas)
- Agendamento diário via Task Scheduler (Windows)

### API REST (7 endpoints)
| Endpoint | Descrição |
|----------|-----------|
| `GET /api/weather/` | Lista paginada de registros |
| `GET /api/weather/{date}/` | Registro específico por data |
| `GET /api/weather/stats/` | Estatísticas gerais do período |
| `GET /api/weather/latest/` | Últimos 7 dias |
| `GET /api/weather/extremes/` | Dias mais quente, frio e chuvoso |
| `GET /api/weather/monthly/` | Agregação mensal de precipitação |
| `GET /api/weather/trends/` | Últimos 30 dias com média móvel de 7 dias |

### Dashboard
- Cards de estatísticas gerais (temperatura e precipitação)
- Gráfico de linha: temperatura diária + média móvel
- Gráfico de barras: precipitação mensal
- Cards de dias extremos (mais quente, frio, chuvoso)
- Layout responsivo (desktop e mobile)
- Loading states e animações suaves

## Tecnologias

### Backend
- Python 3.13
- Django 6.1
- Django REST Framework 3.18
- Pandas 3.1 + NumPy 2.5
- PostgreSQL 16
- psycopg 3

### Frontend
- HTML5 + CSS3
- JavaScript (ES6+)
- Bootstrap 5.3
- Chart.js 4.4
- Bootstrap Icons

### Infraestrutura
- Git + GitHub
- python-dotenv (gerenciamento de credenciais)
- Task Scheduler (agendamento de coletas)

## Instalação e Execução

### Pré-requisitos
- Python 3.13+
- PostgreSQL 16
- Git

### Passo a passo

1. **Clone o repositório:**
```bash
git clone https://github.com/seu-usuario/Projeto-de-Estagio.git
cd Projeto-de-Estagio
```

2. **Crie e ative o ambiente virtual:**
```bash
python -m venv .venv
source .venv/Scripts/activate  # Windows
# source .venv/bin/activate    # Linux/Mac
```

3. **Instale as dependências:**
```bash
pip install -r requirements.txt
```

4. **Configure o PostgreSQL:**
- Crie um banco chamado `observaclima`
- Crie um usuário dedicado com permissões no banco

5. **Configure as variáveis de ambiente:**

Crie um arquivo `.env` na raiz do projeto:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=observaclima
DB_USER=seu_usuario
DB_PASSWORD=sua_senha
DEBUG=True
SECRET_KEY=uma-chave-secreta-aqui
```

6. **Execute as migrations:**
```bash
python manage.py migrate
```

7. **Execute o pipeline ETL pela primeira vez:**
```bash
python manage.py collect_weather_data
```

8. **Inicie o servidor de desenvolvimento:**
```bash
python manage.py runserver
```

9. **Acesse o dashboard:**
```
http://127.0.0.1:8000/
```

## Estrutura do Projeto

```
Projeto-de-Estagio/
├── observaclima/          # Configuração principal do Django
│   ├── settings.py        # Configurações (banco, apps, logging)
│   ├── urls.py            # Rotas principais
│   └── wsgi.py            # Deploy em produção
├── climate/               # App de dados climáticos
│   ├── models.py          # Model WeatherRecord
│   ├── serializers.py     # Serializers DRF
│   ├── views.py           # ViewSet da API + view do dashboard
│   ├── urls.py            # Rotas do app
│   └── management/        # Commands customizados
│       └── commands/
│           └── collect_weather_data.py  # Pipeline automatizado
├── pipeline/              # Pipeline ETL
│   ├── extract.py         # Extração da API
│   ├── validate.py        # Validação de dados
│   ├── transform.py       # Transformação (Pandas)
│   └── load.py            # Carga no banco
├── templates/             # Templates HTML (Django)
│   ├── base.html          # Template base
│   └── dashboard.html     # Página principal
├── static/                # Arquivos estáticos
│   ├── css/style.css      # Estilos customizados
│   ├── js/dashboard.js    # Lógica do frontend
│   └── img/logo.png       # Logo do projeto
├── scripts/               # Scripts utilitários
├── docs/                  # Documentação
│   ├── escopo.md          # Escopo e evolução do projeto
│   └── arquitetura.md     # Diagrama e decisões técnicas
├── logs/                  # Logs de execução (gerado automaticamente)
├── .env                   # Variáveis de ambiente (NÃO commitar)
├── .gitignore
├── manage.py
└── requirements.txt
```

## Testes

### Testes manuais
```bash
# Verificar integridade do projeto
python manage.py check

# Executar pipeline completo
python manage.py collect_weather_data

# Executar com período customizado
python manage.py collect_weather_data --days 7

# Verificar contagem de registros
python manage.py shell -c "from climate.models import WeatherRecord; print(WeatherRecord.objects.count())"
```

### Testes da API
Com o servidor rodando, acesse:
- `http://127.0.0.1:8000/api/weather/stats/`
- `http://127.0.0.1:8000/api/weather/trends/`

## Arquitetura

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Open-Meteo │────▶│  Pipeline    │────▶│ PostgreSQL  │
│    API      │     │  ETL         │     │             │
└─────────────┘     └──────────────┘     └──────┬──────┘
                                                 │
┌─────────────┐     ┌──────────────┐     ┌──────▼──────┐
│  Chart.js   │◀────│  Django      │◀────│  Django     │
│  (Frontend) │     │  Templates   │     │  REST API   │
└─────────────┘     └──────────────┘     └─────────────┘
```

Para detalhes completos, consulte [docs/arquitetura.md](docs/arquitetura.md).

## Automação

A coleta de dados é agendada para executar **diariamente às 06:00** via Task Scheduler do Windows. Os logs são gravados em `logs/collect.log`.

Para configurar manualmente:
1. Abra o Task Scheduler (`taskschd.msc`)
2. Crie uma tarefa com:
   - **Programa:** `C:\caminho\para\.venv\Scripts\python.exe`
   - **Argumentos:** `manage.py collect_weather_data`
   - **Diretório:** `C:\caminho\para\Projeto-de-Estagio`

## Documentação Completa

- [Escopo e Evolução do Projeto](docs/escopo.md)
- [Arquitetura e Decisões Técnicas](docs/arquitetura.md)
- [Roteiro de Apresentação](docs/apresentacao.md)

## Autor

Desenvolvido como projeto de estágio acadêmico.

## Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para detalhes.