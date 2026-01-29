// Advanced Charting Functions for Crime Prediction System

class CrimeCharts {
    constructor() {
        this.charts = {};
        this.theme = {
            colors: ['#FF6B00', '#138808', '#1A237E', '#D50000', '#00C853'],
            background: 'rgba(26, 35, 126, 0.8)',
            grid: 'rgba(255, 255, 255, 0.1)'
        };
    }
    
    // Initialize all charts
    init() {
        this.initTrendChart();
        this.initMonthlyChart();
        this.initComparisonChart();
        this.initDistributionChart();
        this.initPredictionChart();
    }
    
    // Trend Chart with Historical and Predicted Data
    initTrendChart() {
        const ctx = document.getElementById('trendChart');
        if (!ctx) return;
        
        this.charts.trend = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Historical',
                        data: [],
                        borderColor: this.theme.colors[0],
                        backgroundColor: this.theme.colors[0] + '20',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Predicted',
                        data: [],
                        borderColor: this.theme.colors[1],
                        backgroundColor: this.theme.colors[1] + '20',
                        borderWidth: 3,
                        borderDash: [5, 5],
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: 'white',
                            font: {
                                size: 14
                            }
                        }
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false,
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: 'white',
                        bodyColor: 'white'
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    }
                }
            }
        });
    }
    
    // Monthly Distribution Chart
    initMonthlyChart() {
        const ctx = document.getElementById('monthlyChart');
        if (!ctx) return;
        
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        
        this.charts.monthly = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    {
                        label: 'Current Year',
                        data: [],
                        backgroundColor: this.theme.colors[0],
                        borderColor: this.theme.colors[0],
                        borderWidth: 1
                    },
                    {
                        label: 'Previous Year',
                        data: [],
                        backgroundColor: this.theme.colors[2],
                        borderColor: this.theme.colors[2],
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            color: 'white'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    }
                }
            }
        });
    }
    
    // City Comparison Chart
    initComparisonChart() {
        const ctx = document.getElementById('comparisonChart');
        if (!ctx) return;
        
        this.charts.comparison = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        angleLines: {
                            color: this.theme.grid
                        },
                        grid: {
                            color: this.theme.grid
                        },
                        pointLabels: {
                            color: 'white'
                        },
                        ticks: {
                            color: 'white',
                            backdropColor: 'transparent'
                        }
                    }
                },
                plugins: {
                    legend: {
                        labels: {
                            color: 'white'
                        }
                    }
                }
            }
        });
    }
    
    // Crime Distribution Pie Chart
    initDistributionChart() {
        const ctx = document.getElementById('distributionChart');
        if (!ctx) return;
        
        this.charts.distribution = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#FF6B00', '#138808', '#1A237E', '#D50000', '#00C853',
                        '#FF9800', '#4CAF50', '#2196F3', '#F44336', '#009688'
                    ],
                    borderWidth: 2,
                    borderColor: 'rgba(255, 255, 255, 0.2)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: {
                            color: 'white',
                            padding: 20
                        }
                    }
                }
            }
        });
    }
    
    // Prediction Confidence Chart
    initPredictionChart() {
        const ctx = document.getElementById('predictionChart');
        if (!ctx) return;
        
        this.charts.prediction = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Prediction',
                        data: [],
                        borderColor: this.theme.colors[0],
                        backgroundColor: 'transparent',
                        borderWidth: 3
                    },
                    {
                        label: 'Upper Bound',
                        data: [],
                        borderColor: this.theme.colors[1],
                        backgroundColor: this.theme.colors[1] + '20',
                        borderWidth: 1,
                        borderDash: [2, 2],
                        fill: '+1'
                    },
                    {
                        label: 'Lower Bound',
                        data: [],
                        borderColor: this.theme.colors[2],
                        backgroundColor: this.theme.colors[2] + '20',
                        borderWidth: 1,
                        borderDash: [2, 2],
                        fill: '-1'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: 'white'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    },
                    y: {
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    }
                }
            }
        });
    }
    
    // Update Trend Chart
    updateTrendChart(historicalData, predictedData) {
        if (!this.charts.trend) return;
        
        const years = [...historicalData.map(d => d.year), ...predictedData.map(d => d.year)];
        const historicalValues = historicalData.map(d => d.incidents);
        const predictedValues = predictedData.map(d => d.predicted_incidents);
        
        this.charts.trend.data.labels = years;
        this.charts.trend.data.datasets[0].data = historicalValues;
        this.charts.trend.data.datasets[1].data = predictedValues;
        this.charts.trend.update();
    }
    
    // Update Monthly Chart
    updateMonthlyChart(currentYearData, previousYearData) {
        if (!this.charts.monthly) return;
        
        this.charts.monthly.data.datasets[0].data = currentYearData;
        this.charts.monthly.data.datasets[1].data = previousYearData;
        this.charts.monthly.update();
    }
    
    // Update Comparison Chart
    updateComparisonChart(citiesData) {
        if (!this.charts.comparison) return;
        
        const crimeTypes = Object.keys(citiesData[0]?.values || {});
        const datasets = citiesData.map((city, index) => ({
            label: city.name,
            data: crimeTypes.map(type => city.values[type] || 0),
            backgroundColor: this.theme.colors[index] + '40',
            borderColor: this.theme.colors[index],
            borderWidth: 2
        }));
        
        this.charts.comparison.data.labels = crimeTypes;
        this.charts.comparison.data.datasets = datasets;
        this.charts.comparison.update();
    }
    
    // Update Distribution Chart
    updateDistributionChart(distributionData) {
        if (!this.charts.distribution) return;
        
        this.charts.distribution.data.labels = distributionData.map(d => d.type);
        this.charts.distribution.data.datasets[0].data = distributionData.map(d => d.count);
        this.charts.distribution.update();
    }
    
    // Update Prediction Chart with Confidence Intervals
    updatePredictionChart(predictions, confidence = 0.95) {
        if (!this.charts.prediction) return;
        
        const months = predictions.map(p => `${p.year}-${p.month}`);
        const values = predictions.map(p => p.predicted_incidents);
        const upper = values.map(v => v * (1 + confidence));
        const lower = values.map(v => v * (1 - confidence));
        
        this.charts.prediction.data.labels = months;
        this.charts.prediction.data.datasets[0].data = values;
        this.charts.prediction.data.datasets[1].data = upper;
        this.charts.prediction.data.datasets[2].data = lower;
        this.charts.prediction.update();
    }
    
    // Create Heatmap for Crime Hotspots
    createHeatmap(data, elementId) {
        const ctx = document.getElementById(elementId);
        if (!ctx) return;
        
        // Process data for heatmap
        const hours = Array.from({length: 24}, (_, i) => i);
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        
        const heatmapData = {
            labels: days,
            datasets: hours.map((hour, hourIndex) => ({
                label: `${hour}:00`,
                data: days.map((day, dayIndex) => {
                    return data.find(d => d.hour === hour && d.day === dayIndex)?.count || 0;
                }),
                backgroundColor: this.getHeatmapColor(hourIndex / 24)
            }))
        };
        
        return new Chart(ctx, {
            type: 'bar',
            data: heatmapData,
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Crimes: ${context.raw}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        stacked: true,
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    },
                    y: {
                        stacked: true,
                        grid: {
                            color: this.theme.grid
                        },
                        ticks: {
                            color: 'white'
                        }
                    }
                }
            }
        });
    }
    
    // Helper function for heatmap colors
    getHeatmapColor(value) {
        // Red (high) to Green (low) gradient
        const r = Math.floor(255 * value);
        const g = Math.floor(255 * (1 - value));
        const b = 0;
        return `rgba(${r}, ${g}, ${b}, 0.7)`;
    }
    
    // Create Gauge Chart for Safety Score
    createGaugeChart(score, elementId) {
        const ctx = document.getElementById(elementId);
        if (!ctx) return;
        
        return new Chart(ctx, {
            type: 'doughnut',
            data: {
                datasets: [{
                    data: [score, 100 - score],
                    backgroundColor: [
                        this.getSafetyColor(score),
                        'rgba(255, 255, 255, 0.1)'
                    ],
                    borderWidth: 0,
                    circumference: 270,
                    rotation: 225
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '80%',
                plugins: {
                    tooltip: {
                        enabled: false
                    },
                    legend: {
                        display: false
                    }
                }
            },
            plugins: [{
                id: 'text',
                beforeDraw: function(chart) {
                    const width = chart.width;
                    const height = chart.height;
                    const ctx = chart.ctx;
                    
                    ctx.restore();
                    const fontSize = (height / 5).toFixed(2);
                    ctx.font = fontSize + "px Arial";
                    ctx.textBaseline = "middle";
                    ctx.fillStyle = 'white';
                    
                    const text = score + "%";
                    const textX = Math.round((width - ctx.measureText(text).width) / 2);
                    const textY = height / 2;
                    
                    ctx.fillText(text, textX, textY);
                    ctx.save();
                }
            }]
        });
    }
    
    // Helper function for safety score colors
    getSafetyColor(score) {
        if (score >= 70) return '#00C853'; // Green
        if (score >= 40) return '#FFEB3B'; // Yellow
        return '#F44336'; // Red
    }
    
    // Destroy all charts
    destroy() {
        Object.values(this.charts).forEach(chart => {
            if (chart) chart.destroy();
        });
        this.charts = {};
    }
}

// Initialize charts when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.crimeCharts = new CrimeCharts();
    crimeCharts.init();
});