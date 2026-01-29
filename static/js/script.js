// Main JavaScript for Crime Prediction System

// Global variables
let currentAnalysis = 'trend';
let currentPredictions = [];
let currentStats = {};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApplication();
    setupEventListeners();
    loadInitialData();
});

function initializeApplication() {
    console.log('Crime Prediction System Initialized');
    
    // Set current year in footer
    const currentYear = new Date().getFullYear();
    document.querySelector('.current-year').textContent = currentYear;
    
    // Initialize tooltips
    initializeTooltips();
}

function setupEventListeners() {
    // Form submission
    document.getElementById('analysisForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        analyzeCrime();
    });
    
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            switchTab(tabId);
        });
    });
    
    // Year range slider
    const yearSlider = document.getElementById('yearRange');
    if (yearSlider) {
        yearSlider.addEventListener('input', function() {
            document.getElementById('yearValue').textContent = this.value;
            updateYearDependentControls(parseInt(this.value));
        });
    }
    
    // City comparison toggle
    document.getElementById('compareCities')?.addEventListener('change', function() {
        toggleCityComparison(this.checked);
    });
}

function loadInitialData() {
    Promise.all([
        fetchCities(),
        fetchCrimeTypes(),
        fetchYears()
    ]).then(() => {
        // Auto-analyze with default values
        setTimeout(() => {
            if (validateSelections()) {
                analyzeCrime();
            }
        }, 1000);
    }).catch(error => {
        console.error('Error loading initial data:', error);
        showAlert('Error loading application data. Please refresh the page.', 'danger');
    });
}

// API Functions
async function fetchCities() {
    try {
        const response = await fetch('/api/cities');
        const cities = await response.json();
        populateSelect('citySelect', cities, 'Select City', 'Mumbai');
    } catch (error) {
        console.error('Error fetching cities:', error);
    }
}

async function fetchCrimeTypes() {
    try {
        const response = await fetch('/api/crime-types');
        const crimes = await response.json();
        populateSelect('crimeSelect', crimes, 'Select Crime Type', 'Cyber Crime');
    } catch (error) {
        console.error('Error fetching crime types:', error);
    }
}

async function fetchYears() {
    try {
        const response = await fetch('/api/years');
        const years = await response.json();
        const currentYear = Math.max(...years.filter(y => y <= new Date().getFullYear()));
        populateSelect('yearSelect', years, 'Select Year', currentYear);
    } catch (error) {
        console.error('Error fetching years:', error);
    }
}

function populateSelect(selectId, options, placeholder, defaultValue = '') {
    const select = document.getElementById(selectId);
    if (!select) return;
    
    select.innerHTML = `<option value="">${placeholder}</option>` +
        options.map(option => 
            `<option value="${option}" ${option === defaultValue ? 'selected' : ''}>${option}</option>`
        ).join('');
}

// Main Analysis Function
async function analyzeCrime() {
    const city = document.getElementById('citySelect').value;
    const crimeType = document.getElementById('crimeSelect').value;
    const year = document.getElementById('yearSelect').value;
    
    if (!validateSelections()) {
        showAlert('Please select city, crime type, and year.', 'warning');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                city: city,
                crime_type: crimeType,
                year: parseInt(year)
            })
        });
        
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        // Store data globally
        currentStats = data.statistics;
        currentPredictions = data.predictions;
        
        // Update UI
        updateStatistics(currentStats);
        renderGraphs(data.graphs);
        renderPredictions(currentPredictions);
        updateSafetyGauge(currentStats.safety_score);
        
        // Load additional data
        await loadModelMetrics();
        await loadFeatureImportance();
        
        showAlert('Analysis complete!', 'success');
        
    } catch (error) {
        console.error('Error analyzing crime:', error);
        showAlert(`Error: ${error.message}`, 'danger');
    } finally {
        showLoading(false);
    }
}

// Validation
function validateSelections() {
    const city = document.getElementById('citySelect').value;
    const crimeType = document.getElementById('crimeSelect').value;
    const year = document.getElementById('yearSelect').value;
    
    return city && crimeType && year;
}

// UI Update Functions
function updateStatistics(stats) {
    const container = document.getElementById('statsContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="stat-card">
            <div class="stat-header">
                <h3 class="stat-title"><i class="fas fa-chart-line"></i> Crime Trend</h3>
                <i class="fas ${stats.trend === 'increasing' ? 'fa-arrow-up trend-up' : 'fa-arrow-down trend-down'} stat-icon"></i>
            </div>
            <div class="stat-value ${stats.change_percentage > 0 ? 'trend-up' : 'trend-down'}">
                ${stats.change_percentage > 0 ? '+' : ''}${stats.change_percentage}%
            </div>
            <p>Year-over-year change</p>
            <p class="stat-detail">${stats.current_total} incidents in ${stats.current_year}</p>
        </div>
        
        <div class="stat-card">
            <div class="stat-header">
                <h3 class="stat-title"><i class="fas fa-shield-alt"></i> Safety Score</h3>
                <i class="fas fa-safety stat-icon"></i>
            </div>
            <div class="stat-value safety-score">${stats.safety_score || 'N/A'}</div>
            <p>Out of 100</p>
            <p class="stat-detail">Higher is safer</p>
        </div>
        
        <div class="stat-card">
            <div class="stat-header">
                <h3 class="stat-title"><i class="fas fa-mountain"></i> Peak Year</h3>
                <i class="fas fa-chart-area stat-icon"></i>
            </div>
            <div class="stat-value">${stats.peak_year || 'N/A'}</div>
            <p>Highest crime rate</p>
            <p class="stat-detail">${stats.peak_value || 0} incidents</p>
        </div>
        
        <div class="stat-card">
            <div class="stat-header">
                <h3 class="stat-title"><i class="fas fa-flag"></i> Next Year Prediction</h3>
                <i class="fas fa-crystal-ball stat-icon"></i>
            </div>
            <div class="stat-value">${stats.next_year_prediction || 'N/A'}</div>
            <p>Predicted incidents</p>
            <p class="stat-detail">${stats.prediction_growth || 0}% change</p>
        </div>
    `;
}

function renderGraphs(graphs) {
    // Render trend chart
    if (graphs.trend_chart) {
        const trendData = JSON.parse(graphs.trend_chart);
        Plotly.newPlot('crimeGraph', trendData.data, trendData.layout);
    }
    
    // Render monthly chart
    if (graphs.monthly_chart) {
        const monthlyData = JSON.parse(graphs.monthly_chart);
        Plotly.newPlot('monthlyGraph', monthlyData.data, monthlyData.layout);
    }
    
    // Render severity chart
    if (graphs.severity_chart) {
        const severityData = JSON.parse(graphs.severity_chart);
        Plotly.newPlot('severityGraph', severityData.data, severityData.layout);
    }
    
    // Render feature importance chart
    if (graphs.feature_chart) {
        const featureData = JSON.parse(graphs.feature_chart);
        Plotly.newPlot('featureGraph', featureData.data, featureData.layout);
    }
}

function renderPredictions(predictions) {
    const container = document.getElementById('predictionsContainer');
    if (!container || !predictions || predictions.length === 0) return;
    
    // Group predictions by year
    const predictionsByYear = predictions.reduce((acc, pred) => {
        if (!acc[pred.year]) {
            acc[pred.year] = [];
        }
        acc[pred.year].push(pred);
        return acc;
    }, {});
    
    let html = '<div class="predictions-grid">';
    
    Object.entries(predictionsByYear).forEach(([year, yearPredictions]) => {
        const total = yearPredictions.reduce((sum, pred) => sum + pred.predicted_incidents, 0);
        const avg = total / yearPredictions.length;
        const max = Math.max(...yearPredictions.map(p => p.predicted_incidents));
        const min = Math.min(...yearPredictions.map(p => p.predicted_incidents));
        
        html += `
            <div class="prediction-card">
                <div class="prediction-year">${year}</div>
                <div class="prediction-total">${Math.round(total)}</div>
                <p>Total Predicted Incidents</p>
                <div class="prediction-details">
                    <p><small>Monthly Avg: ${Math.round(avg)}</small></p>
                    <p><small>Range: ${Math.round(min)} - ${Math.round(max)}</small></p>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function updateSafetyGauge(score) {
    const gauge = document.getElementById('safetyGauge');
    if (!gauge || !score) return;
    
    // Update needle position (assuming 0-100 scale)
    const needle = gauge.querySelector('.needle');
    if (needle) {
        const rotation = -135 + (score * 2.7); // Convert 0-100 to -135 to 135 degrees
        needle.style.transform = `translateX(-50%) rotate(${rotation}deg)`;
    }
    
    // Update score display
    const scoreDisplay = gauge.querySelector('.gauge-score');
    if (scoreDisplay) {
        scoreDisplay.textContent = score;
    }
}

// Tab Management
function switchTab(tabId) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab content
    const selectedContent = document.getElementById(`${tabId}Tab`);
    if (selectedContent) {
        selectedContent.classList.add('active');
    }
    
    // Activate selected tab button
    const selectedTab = document.querySelector(`[data-tab="${tabId}"]`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    currentAnalysis = tabId;
}

// Loading State
function showLoading(show) {
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
        loadingElement.style.display = show ? 'block' : 'none';
    }
    
    // Disable/enable controls
    const controls = ['citySelect', 'crimeSelect', 'yearSelect', 'analyzeBtn'];
    controls.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.disabled = show;
        }
    });
}

// Alert System
function showAlert(message, type = 'info') {
    // Remove existing alerts
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    // Create new alert
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <i class="fas ${getAlertIcon(type)}"></i>
        <span>${message}</span>
        <button class="alert-close" onclick="this.parentElement.remove()">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add to page
    const container = document.querySelector('.container') || document.body;
    container.insertBefore(alertDiv, container.firstChild);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (alertDiv.parentElement) {
            alertDiv.remove();
        }
    }, 5000);
}

function getAlertIcon(type) {
    switch(type) {
        case 'success': return 'fa-check-circle';
        case 'warning': return 'fa-exclamation-triangle';
        case 'danger': return 'fa-times-circle';
        default: return 'fa-info-circle';
    }
}

// Model Metrics
async function loadModelMetrics() {
    try {
        const response = await fetch('/api/model-metrics');
        const metrics = await response.json();
        
        const container = document.getElementById('modelMetrics');
        if (container && metrics.cv_scores) {
            container.innerHTML = `
                <div class="metric-item">
                    <span class="metric-label">CV MAE:</span>
                    <span class="metric-value">${metrics.cv_mean.toFixed(2)} ± ${metrics.cv_std.toFixed(2)}</span>
                </div>
                <div class="metric-item">
                    <span class="metric-label">Scores:</span>
                    <span class="metric-value">[${metrics.cv_scores.map(s => s.toFixed(2)).join(', ')}]</span>
                </div>
            `;
        }
    } catch (error) {
        console.error('Error loading model metrics:', error);
    }
}

// Feature Importance
async function loadFeatureImportance() {
    try {
        const response = await fetch('/api/feature-importance');
        const features = await response.json();
        
        const container = document.getElementById('featureImportance');
        if (container && features.length > 0) {
            let html = '<h4>Top Features:</h4><ul>';
            features.slice(0, 5).forEach(feature => {
                html += `<li>${feature.feature}: ${feature.importance.toFixed(4)}</li>`;
            });
            html += '</ul>';
            container.innerHTML = html;
        }
    } catch (error) {
        console.error('Error loading feature importance:', error);
    }
}

// Export Functions
function exportToCSV() {
    if (!currentPredictions || currentPredictions.length === 0) {
        showAlert('No data to export. Please run analysis first.', 'warning');
        return;
    }
    
    const city = document.getElementById('citySelect').value;
    const crimeType = document.getElementById('crimeSelect').value;
    const year = document.getElementById('yearSelect').value;
    
    // Create CSV content
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `Crime Analysis Report - ${city}, ${crimeType}, ${year}\n\n`;
    csvContent += "Year,Month,Predicted Incidents\n";
    
    currentPredictions.forEach(pred => {
        csvContent += `${pred.year},${pred.month},${pred.predicted_incidents}\n`;
    });
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `crime_prediction_${city}_${crimeType}_${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('Data exported successfully!', 'success');
}

// Helper Functions
function initializeTooltips() {
    const tooltips = document.querySelectorAll('[data-tooltip]');
    tooltips.forEach(element => {
        element.addEventListener('mouseenter', function() {
            const tooltipText = this.getAttribute('data-tooltip');
            showTooltip(this, tooltipText);
        });
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(element, text) {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip-box';
    tooltip.textContent = text;
    tooltip.style.position = 'absolute';
    tooltip.style.background = 'rgba(0,0,0,0.8)';
    tooltip.style.color = 'white';
    tooltip.style.padding = '5px 10px';
    tooltip.style.borderRadius = '4px';
    tooltip.style.zIndex = '1000';
    
    const rect = element.getBoundingClientRect();
    tooltip.style.top = (rect.top - 30) + 'px';
    tooltip.style.left = (rect.left + rect.width / 2) + 'px';
    tooltip.style.transform = 'translateX(-50%)';
    
    document.body.appendChild(tooltip);
    element._tooltip = tooltip;
}

function hideTooltip() {
    if (this._tooltip) {
        this._tooltip.remove();
        this._tooltip = null;
    }
}

// Keyboard Shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter to analyze
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        analyzeCrime();
    }
    
    // Escape to clear
    if (e.key === 'Escape') {
        document.querySelectorAll('.alert').forEach(alert => alert.remove());
    }
});

// Initialize safety gauge if present
function initializeSafetyGauge() {
    const gaugeContainer = document.getElementById('safetyGauge');
    if (gaugeContainer) {
        gaugeContainer.innerHTML = `
            <div class="gauge">
                <div class="gauge-background"></div>
                <div class="needle"></div>
                <div class="gauge-center"></div>
                <div class="gauge-score">0</div>
            </div>
            <div class="gauge-labels">
                <span class="gauge-label" style="color: #00c853;">Safe</span>
                <span class="gauge-label" style="color: #ffeb3b;">Moderate</span>
                <span class="gauge-label" style="color: #ff5722;">Concern</span>
            </div>
        `;
    }
}

// Initialize when page loads
window.onload = function() {
    initializeSafetyGauge();
};