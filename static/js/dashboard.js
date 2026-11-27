/**
 * ObservaClima — Script principal do dashboard
 * 
 * Responsável por:
 * - Consumir os endpoints da API
 * - Renderizar os cards de estatísticas
 * - Criar os gráficos com Chart.js
 * - Atualizar a seção de dias extremos
 */

// URL base da API
const API_BASE_URL = '/api/weather';

/**
 * Função utilitária para fazer requisições à API
 * @param {string} endpoint - O endpoint da API (ex: '/stats/')
 * @returns {Promise} - Promise com a resposta em JSON
 */
async function fetchAPI(endpoint) {
    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error(`Erro ao buscar ${endpoint}:`, error);
        throw error;
    }
}

/**
 * Carrega e renderiza os cards de estatísticas gerais
 * Consome o endpoint: /api/weather/stats/
 */
async function loadStatsCards() {
    try {
        const data = await fetchAPI('/stats/');
        
        // Atualiza cada card com o valor correspondente
        document.getElementById('stat-avg-max').textContent = `${data.avg_temp_max}°C`;
        document.getElementById('stat-avg-min').textContent = `${data.avg_temp_min}°C`;
        document.getElementById('stat-avg-temp').textContent = `${data.avg_temp_avg}°C`;
        document.getElementById('stat-total-precip').textContent = `${data.total_precipitation} mm`;
        
        console.log('Cards de estatísticas carregados com sucesso');
    } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
        // Em caso de erro, mostra mensagem nos cards
        document.getElementById('stat-avg-max').textContent = 'Erro';
        document.getElementById('stat-avg-min').textContent = 'Erro';
        document.getElementById('stat-avg-temp').textContent = 'Erro';
        document.getElementById('stat-total-precip').textContent = 'Erro';
    }
}

/**
 * Carrega e renderiza o gráfico de temperatura ao longo do tempo
 * Consome o endpoint: /api/weather/trends/
 */
async function loadTemperatureChart() {
    try {
        const data = await fetchAPI('/trends/');
        
        // Extrai as datas e formata para "DD/MM"
        const labels = data.map(item => {
            const date = new Date(item.date);
            return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        });
        
        // Extrai as temperaturas médias diárias
        const tempAvgData = data.map(item => item.temp_avg);
        
        // Extrai as médias móveis de 7 dias
        const movingAvgData = data.map(item => item.moving_avg_7d);
        
        // Seleciona o canvas do gráfico
        const ctx = document.getElementById('temperatureChart').getContext('2d');
        
        // Cria o gráfico
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Temp. Média Diária (°C)',
                        data: tempAvgData,
                        borderColor: '#7A4B2E',
                        backgroundColor: 'rgba(122, 75, 46, 0.1)',
                        borderWidth: 2,
                        pointRadius: 3,
                        pointHoverRadius: 5,
                        tension: 0.1,
                        fill: false
                    },
                    {
                        label: 'Média Móvel 7 dias (°C)',
                        data: movingAvgData,
                        borderColor: '#D97706',
                        backgroundColor: 'rgba(217, 119, 6, 0.1)',
                        borderWidth: 3,
                        pointRadius: 4,
                        pointHoverRadius: 6,
                        tension: 0.3,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y}°C`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Data'
                        },
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Temperatura (°C)'
                        },
                        beginAtZero: false,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
        
        console.log('Gráfico de temperatura carregado com sucesso');
    } catch (error) {
        console.error('Erro ao carregar gráfico de temperatura:', error);
    }
}

async function loadPrecipitationChart() {
    try {
        const data = await fetchAPI('/monthly/');
        
        // Extrai os meses (ex: "2026-08" → "Ago/2026")
        const labels = data.map(item => {
            const [year, month] = item.month.split('-');
            const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 
                               'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
            return `${monthNames[parseInt(month) - 1]}/${year}`;
        });
        
        // Extrai o total de precipitação de cada mês
        const precipitationData = data.map(item => item.total_precipitation_mm);
        
        // Seleciona o canvas do gráfico
        const ctx = document.getElementById('precipitationChart').getContext('2d');
        
        // Cria o gráfico de barras
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Precipitação Total (mm)',
                    data: precipitationData,
                    backgroundColor: 'rgba(232, 168, 56, 0.7)',
                    borderColor: '#E8A838',
                    borderWidth: 1,
                    borderRadius: 5,
                    hoverBackgroundColor: 'rgba(232, 168, 56, 0.9)',
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.dataset.label}: ${context.parsed.y} mm`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Mês'
                        },
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Precipitação (mm)'
                        },
                        beginAtZero: true,  // Começa do zero para não distorcer
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                }
            }
        });
        
        console.log('Gráfico de precipitação mensal carregado com sucesso');
    } catch (error) {
        console.error('Erro ao carregar gráfico de precipitação:', error);
    }
}

/**
 * Função principal — chamada quando a página carrega
 */
async function initDashboard() {
    console.log('ObservaClima Dashboard inicializado');
    
    // Carrega os cards de estatísticas
    await loadStatsCards();
    
    // Carrega o gráfico de temperatura
    await loadTemperatureChart();
    
    // Carrega o gráfico de precipitação mensal
    await loadPrecipitationChart();
    
}

// Executa quando a página terminar de carregar
document.addEventListener('DOMContentLoaded', initDashboard);