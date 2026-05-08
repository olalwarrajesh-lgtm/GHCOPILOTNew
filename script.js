// Bucks2Bar - Income & Expense Tracker
// Data Model and Application Logic

// ==================== DATA MODEL ====================

// Array of months for the year
const MONTHS = [
    { id: 0, name: 'January' },
    { id: 1, name: 'February' },
    { id: 2, name: 'March' },
    { id: 3, name: 'April' },
    { id: 4, name: 'May' },
    { id: 5, name: 'June' },
    { id: 6, name: 'July' },
    { id: 7, name: 'August' },
    { id: 8, name: 'September' },
    { id: 9, name: 'October' },
    { id: 10, name: 'November' },
    { id: 11, name: 'December' }
];

// Main data structure: array of month objects with income and expense
let monthlyData = [];

// Chart instance (global reference)
let chart = null;

// ==================== UTILITY FUNCTIONS ====================

/**
 * Format a number as USD currency
 * @param {number} value - The value to format
 * @returns {string} - Formatted currency string
 */
function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

/**
 * Parse currency string to number (e.g., "$1,000.00" -> 1000)
 * @param {string} currencyString - The currency string
 * @returns {number} - The numeric value
 */
function parseCurrency(currencyString) {
    if (!currencyString) return 0;
    const cleaned = currencyString.replace(/[^\d.-]/g, '');
    const num = parseFloat(cleaned);
    return isNaN(num) ? 0 : num;
}

/**
 * Initialize monthly data structure with zero values
 */
function initializeData() {
    monthlyData = MONTHS.map(month => ({
        ...month,
        income: 0,
        expense: 0
    }));
}

/**
 * Get total income across all months
 * @returns {number} - Total income
 */
function getTotalIncome() {
    return monthlyData.reduce((sum, month) => sum + month.income, 0);
}

/**
 * Get total expenses across all months
 * @returns {number} - Total expenses
 */
function getTotalExpenses() {
    return monthlyData.reduce((sum, month) => sum + month.expense, 0);
}

/**
 * Update a specific month's income or expense value
 * @param {number} monthId - The month index (0-11)
 * @param {string} type - 'income' or 'expense'
 * @param {number} value - The value to set
 */
function updateMonthData(monthId, type, value) {
    if (monthId >= 0 && monthId < monthlyData.length) {
        const numValue = parseCurrency(String(value));
        // Prevent negative values
        monthlyData[monthId][type] = Math.max(0, numValue);
    }
}

/**
 * Reset all monthly data to zero
 */
function resetData() {
    monthlyData.forEach(month => {
        month.income = 0;
        month.expense = 0;
    });
}

// ==================== UI GENERATION ====================

/**
 * Generate income and expense input fields for all months
 */
function generateInputFields() {
    const incomeContainer = document.getElementById('income-inputs');
    const expenseContainer = document.getElementById('expense-inputs');

    incomeContainer.innerHTML = '';
    expenseContainer.innerHTML = '';

    MONTHS.forEach((month) => {
        // Income input
        const incomeCard = document.createElement('div');
        incomeCard.className = 'month-card';
        incomeCard.innerHTML = `
            <label class="month-label">${month.name}</label>
            <div class="input-group">
                <span class="input-group-text">$</span>
                <input 
                    type="number" 
                    class="form-control income-input" 
                    data-month-id="${month.id}"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value="0"
                >
            </div>
        `;
        incomeContainer.appendChild(incomeCard);

        // Expense input
        const expenseCard = document.createElement('div');
        expenseCard.className = 'month-card';
        expenseCard.innerHTML = `
            <label class="month-label">${month.name}</label>
            <div class="input-group">
                <span class="input-group-text">$</span>
                <input 
                    type="number" 
                    class="form-control expense-input" 
                    data-month-id="${month.id}"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                    value="0"
                >
            </div>
        `;
        expenseContainer.appendChild(expenseCard);
    });
}

// ==================== EVENT HANDLERS ====================

/**
 * Attach event listeners to all input fields
 */
function attachInputListeners() {
    // Income inputs
    document.querySelectorAll('.income-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const monthId = parseInt(e.target.dataset.monthId);
            const value = parseFloat(e.target.value) || 0;
            updateMonthData(monthId, 'income', value);
            updateChart();
        });
    });

    // Expense inputs
    document.querySelectorAll('.expense-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const monthId = parseInt(e.target.dataset.monthId);
            const value = parseFloat(e.target.value) || 0;
            updateMonthData(monthId, 'expense', value);
            updateChart();
        });
    });

    // Clear button
    document.getElementById('clearBtn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all data?')) {
            resetData();
            // Clear input fields
            document.querySelectorAll('.income-input, .expense-input').forEach(input => {
                input.value = '0';
            });
            updateChart();
        }
    });
}

/**
 * Handle tab switching - redraw chart when switching to chart tab
 */
function attachTabListeners() {
    const chartTab = document.getElementById('chart-tab');
    chartTab.addEventListener('shown.bs.tab', () => {
        if (chart) {
            chart.resize();
        }
    });
}

// ==================== CHART INITIALIZATION & UPDATE ====================

/**
 * Initialize Chart.js bar chart
 */
function initializeChart() {
    const ctx = document.getElementById('incomeExpenseChart').getContext('2d');
    
    // Prepare data for chart
    const labels = MONTHS.map(m => m.name.substring(0, 3)); // Jan, Feb, Mar, etc.
    const incomeData = monthlyData.map(m => m.income);
    const expenseData = monthlyData.map(m => m.expense);

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Income',
                    data: incomeData,
                    backgroundColor: 'rgba(39, 174, 96, 0.8)', // Green
                    borderColor: 'rgba(39, 174, 96, 1)',
                    borderWidth: 2,
                    borderRadius: 4,
                    hoverBackgroundColor: 'rgba(39, 174, 96, 1)',
                },
                {
                    label: 'Expenses',
                    data: expenseData,
                    backgroundColor: 'rgba(231, 76, 60, 0.8)', // Red
                    borderColor: 'rgba(231, 76, 60, 1)',
                    borderWidth: 2,
                    borderRadius: 4,
                    hoverBackgroundColor: 'rgba(231, 76, 60, 1)',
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
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 },
                    cornerRadius: 4,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ': ' + formatCurrency(context.parsed.y);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '$' + value.toLocaleString();
                        },
                        font: { size: 11 }
                    },
                    title: {
                        display: true,
                        text: 'Amount (USD)',
                        font: { size: 12, weight: 'bold' }
                    }
                },
                x: {
                    ticks: {
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

/**
 * Update the chart with current data
 */
function updateChart() {
    if (chart) {
        // Update data
        chart.data.datasets[0].data = monthlyData.map(m => m.income);
        chart.data.datasets[1].data = monthlyData.map(m => m.expense);
        chart.update();
    }
}

// ==================== PAGE INITIALIZATION ====================

/**
 * Initialize the application on page load
 */
function initializeApp() {
    console.log('Initializing Bucks2Bar Application...');
    
    // Initialize data
    initializeData();
    
    // Generate UI elements
    generateInputFields();
    
    // Attach event listeners
    attachInputListeners();
    attachTabListeners();
    
    // Initialize chart
    initializeChart();
    
    console.log('Bucks2Bar Application initialized successfully!');
}

// Run initialization when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initializeApp);