
# Roteiro de Apresentação — ObservaClima

## Duração estimada: 15-20 minutos

## 1. Abertura (2 min)
- Apresentar o nome do projeto e o problema que resolve
- Mostrar a logo e o dashboard aberto no navegador
- Frase de impacto: "Um sistema que transforma dados brutos de APIs públicas em insights visuais sobre o clima de Recife"

## 2. Demonstração do Dashboard (5 min)
- Mostrar os 4 cards de estatísticas
- Interagir com o gráfico de temperatura (passar mouse, clicar na legenda)
- Mostrar o gráfico de precipitação mensal
- Destacar os dias extremos
- Redimensionar a janela para mostrar responsividade
- Acessar pelo celular (se possível) para demonstrar mobile

## 3. Arquitetura Técnica (5 min)
- Explicar o fluxo: API Open-Meteo → Pipeline ETL → PostgreSQL → API Django → Dashboard
- Mostrar o arquivo `pipeline/extract.py` e explicar a modularidade
- Mostrar o model `WeatherRecord` e explicar o ORM
- Mostrar os endpoints da API acessando `/api/weather/stats/` no navegador

## 4. Diferenciais Técnicos (3 min)
- **Pipeline ETL modular:** separação clara de responsabilidades
- **Tratamento de erros robusto:** exceções personalizadas
- **API REST profissional:** paginação, endpoints customizados
- **Indicadores avançados:** média móvel, agregação mensal, extremos
- **Automação:** coleta diária via Task Scheduler
- **Segurança:** credenciais em `.env`, usuário dedicado no banco

## 5. Decisões de Design (3 min)
- Por que PostgreSQL em vez de SQLite?
- Por que Django REST Framework?
- Por que média móvel de 7 dias?
- Por que Chart.js via CDN?

## 6. Encerramento (2 min)
- Mostrar o repositório GitHub com histórico de commits organizado
- Mencionar que o código está documentado e pronto para evolução
- Abrir para perguntas

## Dicas para a apresentação
- **Não leia slides** — fale naturalmente sobre o que está mostrando
- **Tenha o projeto rodando** antes de começar (evita imprevistos)
- **Leve prints** caso a internet falhe
- **Destaque o que você aprendeu** — avaliadores valorizam crescimento
- **Seja honesto sobre limitações** — mostra maturidade
```