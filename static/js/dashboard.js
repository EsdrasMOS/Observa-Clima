/**
 * ObservaClima — Script principal do dashboard
 * 
 * Este arquivo será responsável por:
 * - Consumir os endpoints da API
 * - Renderizar os cards de estatísticas
 * - Criar os gráficos com Chart.js
 * - Atualizar a seção de dias extremos
 */

// URL base da API (ajuste se necessário)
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
 * Função principal — será chamada quando a página carregar
 */
async function initDashboard() {
    console.log('ObservaClima Dashboard inicializado');
    
    // Nas próximas subtarefas, vamos adicionar as chamadas aqui:
    // await loadStatsCards();
    // await loadTemperatureChart();
    // await loadPrecipitationChart();
    // await loadExtremes();
}

// Executa quando a página terminar de carregar
document.addEventListener('DOMContentLoaded', initDashboard);