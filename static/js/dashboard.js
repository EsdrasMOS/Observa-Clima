const API_BASE_URL = '/api/weather';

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

async function loadStatsCards() {
    console.log('🔄 Carregando cards de estatísticas...');
    
    try {
        const data = await fetchAPI('/stats/');
        
        // Substitui o conteúdo (incluindo o spinner) pelo valor
        document.getElementById('stat-avg-max').textContent = `${data.avg_temp_max}°C`;
        document.getElementById('stat-avg-min').textContent = `${data.avg_temp_min}°C`;
        document.getElementById('stat-avg-temp').textContent = `${data.avg_temp_avg}°C`;
        document.getElementById('stat-total-precip').textContent = `${data.total_precipitation} mm`;
        
        console.log('✓ Cards carregados com sucesso');
    } catch (error) {
        console.error('✗ Erro ao carregar estatísticas:', error);
        document.getElementById('stat-avg-max').textContent = 'Erro';
        document.getElementById('stat-avg-min').textContent = 'Erro';
        document.getElementById('stat-avg-temp').textContent = 'Erro';
        document.getElementById('stat-total-precip').textContent = 'Erro';
    }
}

async function loadTemperatureChart() {
    console.log('🔄 Carregando gráfico de temperatura...');
    
    try {
        const data = await fetchAPI('/trends/');
        
        const labels = data.map(item => {
            const date = new Date(item.date);
            return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        });
        
        const tempAvgData = data.map(item => item.temp_avg);
        const movingAvgData = data.map(item => item.moving_avg_7d);
        
        const ctx = document.getElementById('temperatureChart').getContext('2d');
        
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
                    legend: { display: true, position: 'top' },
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
                        title: { display: true, text: 'Data' },
                        grid: { display: false }
                    },
                    y: {
                        title: { display: true, text: 'Temperatura (°C)' },
                        beginAtZero: false,
                        grid: { color: 'rgba(0, 0, 0, 0.05)' }
                    }
                },
                interaction: {
                    mode: 'nearest',
                    axis: 'x',
                    intersect: false
                }
            }
        });
        
        console.log('✓ Gráfico de temperatura carregado');
    } catch (error) {
        console.error('✗ Erro ao carregar gráfico de temperatura:', error);
    }
}

async function loadPrecipitationChart() {
    console.log('🔄 Carregando gráfico de precipitação...');
    
    try {
        const data = await fetchAPI('/monthly/');
        
        const labels = data.map(item => {
            const [year, month] = item.month.split('-');
            const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 
                               'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
            return `${monthNames[parseInt(month) - 1]}/${year}`;
        });
        
        const precipitationData = data.map(item => item.total_precipitation_mm);
        
        const ctx = document.getElementById('precipitationChart').getContext('2d');
        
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
                    hoverBackgroundColor: 'rgba(232, 168, 56, 0.9)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: true, position: 'top' },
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
                        title: { display: true, text: 'Mês' },
                        grid: { display: false }
                    },
                    y: {
                        title: { display: true, text: 'Precipitação (mm)' },
                        beginAtZero: true,
                        grid: { color: 'rgba(0, 0, 0, 0.05)' }
                    }
                }
            }
        });
        
        console.log('✓ Gráfico de precipitação carregado');
    } catch (error) {
        console.error('✗ Erro ao carregar gráfico de precipitação:', error);
    }
}

async function loadExtremes() {
    console.log('🔄 Carregando dias extremos...');
    
    try {
        const data = await fetchAPI('/extremes/');
        
        const formatDate = (dateStr) => {
            const [year, month, day] = dateStr.split('-');
            return `${day}/${month}/${year}`;
        };
        
        if (data.hottest_day) {
            document.getElementById('extreme-hottest-date').textContent = formatDate(data.hottest_day.date);
            document.getElementById('extreme-hottest-temp').textContent = `${data.hottest_day.temp_max}°C`;
        }
        
        if (data.coldest_day) {
            document.getElementById('extreme-coldest-date').textContent = formatDate(data.coldest_day.date);
            document.getElementById('extreme-coldest-temp').textContent = `${data.coldest_day.temp_min}°C`;
        }
        
        if (data.rainiest_day) {
            document.getElementById('extreme-rainiest-date').textContent = formatDate(data.rainiest_day.date);
            document.getElementById('extreme-rainiest-precip').textContent = `${data.rainiest_day.precipitation} mm`;
        }
        
        console.log('✓ Dias extremos carregados');
    } catch (error) {
        console.error('✗ Erro ao carregar dias extremos:', error);
    }
}

async function initDashboard() {
    console.log('🚀 ObservaClima Dashboard inicializado');
    
    await loadStatsCards();
    await loadTemperatureChart();
    await loadPrecipitationChart();
    await loadExtremes();
    
    console.log('✅ Dashboard carregado completamente');
}

document.addEventListener('DOMContentLoaded', initDashboard);