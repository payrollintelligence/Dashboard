// PostPayrollReports.js - Post Payroll Reports Component
import React, { useState, useEffect } from 'react';
import { DataTable } from './DataTable';

const PostPayrollReports = ({ data }) => {
  const [reportData, setReportData] = useState(data || {});
  const [selectedReport, setSelectedReport] = useState('summary');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [filters, setFilters] = useState({
    department: '',
    employeeType: '',
    payGrade: ''
  });

  const reportTypes = [
    { id: 'summary', label: 'Payroll Summary', icon: 'file-text' },
    { id: 'tax', label: 'Tax Reports', icon: 'calculator' },
    { id: 'benefits', label: 'Benefits Reports', icon: 'heart' },
    { id: 'gl', label: 'GL Reports', icon: 'book' },
    { id: 'compliance', label: 'Compliance Reports', icon: 'shield-check' }
  ];

  const generateReport = async (reportType) => {
    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: reportType,
          filters,
          dateRange
        })
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportType}-report-${new Date().toISOString().split('T')[0]}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error generating report:', error);
    }
  };

  return (
    <div className="post-payroll-reports">
      <div className="section-header">
        <h2>Post Payroll Reports</h2>
        <div className="report-actions">
          <button 
            className="btn-primary"
            onClick={() => generateReport(selectedReport)}
          >
            <i className="icon-download"></i>
            Generate Report
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="report-selector">
        {reportTypes.map(report => (
          <button
            key={report.id}
            className={`report-type-btn ${selectedReport === report.id ? 'active' : ''}`}
            onClick={() => setSelectedReport(report.id)}
          >
            <i className={`icon-${report.icon}`}></i>
            {report.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="report-filters">
        <div className="filter-group">
          <label>Date Range:</label>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
          />
          <span>to</span>
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
          />
        </div>

        <div className="filter-group">
          <label>Department:</label>
          <select 
            value={filters.department}
            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
          >
            <option value="">All Departments</option>
            <option value="engineering">Engineering</option>
            <option value="sales">Sales</option>
            <option value="marketing">Marketing</option>
            <option value="hr">HR</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Employee Type:</label>
          <select 
            value={filters.employeeType}
            onChange={(e) => setFilters({ ...filters, employeeType: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
          </select>
        </div>
      </div>

      {/* Report Content */}
      <div className="report-content">
        {selectedReport === 'summary' && (
          <PayrollSummaryReport data={reportData.summary} />
        )}
        
        {selectedReport === 'tax' && (
          <TaxReports data={reportData.tax} />
        )}
        
        {selectedReport === 'benefits' && (
          <BenefitsReports data={reportData.benefits} />
        )}
        
        {selectedReport === 'gl' && (
          <GLReports data={reportData.gl} />
        )}
        
        {selectedReport === 'compliance' && (
          <ComplianceReports data={reportData.compliance} />
        )}
      </div>
    </div>
  );
};

// Payroll Summary Report Component
const PayrollSummaryReport = ({ data }) => {
  const summaryMetrics = [
    { label: 'Total Gross Pay', value: data?.totalGrossPay || 0, format: 'currency' },
    { label: 'Total Deductions', value: data?.totalDeductions || 0, format: 'currency' },
    { label: 'Total Net Pay', value: data?.totalNetPay || 0, format: 'currency' },
    { label: 'Average Pay per Employee', value: data?.avgPayPerEmployee || 0, format: 'currency' }
  ];

  const columns = [
    { key: 'department', title: 'Department' },
    { key: 'employeeCount', title: 'Employees' },
    { key: 'grossPay', title: 'Gross Pay', type: 'currency' },
    { key: 'deductions', title: 'Deductions', type: 'currency' },
    { key: 'netPay', title: 'Net Pay', type: 'currency' },
    { key: 'avgPay', title: 'Avg Pay', type: 'currency' }
  ];

  return (
    <div className="payroll-summary-report">
      <h3>Payroll Summary</h3>
      
      {/* Summary Metrics */}
      <div className="summary-metrics">
        {summaryMetrics.map((metric, index) => (
          <div key={index} className="metric-card">
            <span className="metric-label">{metric.label}</span>
            <span className="metric-value">
              {metric.format === 'currency' ? `$${metric.value.toLocaleString()}` : metric.value}
            </span>
          </div>
        ))}
      </div>

      {/* Department Breakdown Table */}
      <DataTable
        columns={columns}
        data={data?.departmentBreakdown || []}
        title="Department-wise Breakdown"
      />

      {/* Quick Actions */}
      <div className="report-actions">
        <button className="btn-secondary" onClick={() => generateReport('payroll-summary')}>
          <i className="icon-file-text"></i>
          Download PDF
        </button>
        <button className="btn-secondary" onClick={() => exportToExcel(data)}>
          <i className="icon-download"></i>
          Export Excel
        </button>
        <button className="btn-secondary" onClick={() => emailReport('summary')}>
          <i className="icon-mail"></i>
          Email Report
        </button>
      </div>
    </div>
  );
};

// Account Reconciliation Component
const AccountReconciliation = ({ data }) => {
  const [reconciliationData, setReconciliationData] = useState(data || {});
  const [selectedAccount, setSelectedAccount] = useState('payroll');
  const [reconciliationStatus, setReconciliationStatus] = useState('pending');

  const accounts = [
    { id: 'payroll', name: 'Primary Payroll Account', balance: 2456789, status: 'reconciled' },
    { id: 'tax', name: 'Tax Payment Account', balance: 245678, status: 'reconciled' },
    { id: 'benefits', name: 'Benefits Account', balance: 156789, status: 'variance' },
    { id: 'petty', name: 'Petty Cash Account', balance: 5000, status: 'reconciled' }
  ];

  const reconciliationItems = [
    { id: 1, type: 'Payroll Transfer', amount: -2456789, date: '2025-02-28', status: 'matched' },
    { id: 2, type: 'Tax Payment', amount: -245678, date: '2025-02-28', status: 'matched' },
    { id: 3, type: 'Benefits Payment', amount: -156800, date: '2025-02-28', status: 'variance', variance: 11 },
    { id: 4, type: 'Bank Charges', amount: -25, date: '2025-02-28', status: 'unmatched' }
  ];

  const performAutoReconciliation = async () => {
    try {
      setReconciliationStatus('processing');
      const response = await fetch('/api/auto-reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId: selectedAccount })
      });
      
      const result = await response.json();
      setReconciliationData(result);
      setReconciliationStatus('completed');
    } catch (error) {
      console.error('Auto-reconciliation failed:', error);
      setReconciliationStatus('error');
    }
  };

  return (
    <div className="account-reconciliation">
      <div className="section-header">
        <h2>Account Reconciliation</h2>
        <div className="reconciliation-actions">
          <button 
            className="btn-primary"
            onClick={performAutoReconciliation}
            disabled={reconciliationStatus === 'processing'}
          >
            <i className="icon-refresh-cw"></i>
            {reconciliationStatus === 'processing' ? 'Processing...' : 'Auto Reconcile'}
          </button>
          <button className="btn-secondary">
            <i className="icon-upload"></i>
            Import Bank Statement
          </button>
        </div>
      </div>

      {/* Account Status Overview */}
      <div className="account-status-grid">
        {accounts.map(account => (
          <div 
            key={account.id} 
            className={`account-card ${account.status} ${selectedAccount === account.id ? 'selected' : ''}`}
            onClick={() => setSelectedAccount(account.id)}
          >
            <div className="account-header">
              <h4>{account.name}</h4>
              <div className={`status-indicator ${account.status}`}>
                {account.status === 'reconciled' && <i className="icon-check-circle"></i>}
                {account.status === 'variance' && <i className="icon-alert-triangle"></i>}
                {account.status === 'pending' && <i className="icon-clock"></i>}
              </div>
            </div>
            <div className="account-balance">
              ${account.balance.toLocaleString()}
            </div>
            <div className="account-status-text">
              {account.status === 'reconciled' && 'Fully Reconciled'}
              {account.status === 'variance' && 'Variance Detected'}
              {account.status === 'pending' && 'Reconciliation Pending'}
            </div>
          </div>
        ))}
      </div>

      {/* Reconciliation Details */}
      <div className="reconciliation-details">
        <div className="reconciliation-summary">
          <div className="summary-item">
            <span className="label">Book Balance:</span>
            <span className="value">$2,456,789.00</span>
          </div>
          <div className="summary-item">
            <span className="label">Bank Balance:</span>
            <span className="value">$2,456,778.00</span>
          </div>
          <div className="summary-item">
            <span className="label">Variance:</span>
            <span className="value variance">-$11.00</span>
          </div>
        </div>

        {/* Reconciliation Items Table */}
        <DataTable
          columns={[
            { key: 'type', title: 'Transaction Type' },
            { key: 'amount', title: 'Amount', type: 'currency' },
            { key: 'date', title: 'Date', type: 'date' },
            { key: 'status', title: 'Status' },
            { key: 'variance', title: 'Variance', type: 'currency' }
          ]}
          data={reconciliationItems}
          title="Reconciliation Items"
        />
      </div>

      {/* Outstanding Items */}
      <div className="outstanding-items">
        <h3>Outstanding Items</h3>
        <div className="outstanding-grid">
          <div className="outstanding-item">
            <div className="item-count">3</div>
            <div className="item-label">Pending Transactions</div>
          </div>
          <div className="outstanding-item">
            <div className="item-count">1</div>
            <div className="item-label">Unmatched Deposits</div>
          </div>
          <div className="outstanding-item">
            <div className="item-count">2</div>
            <div className="item-label">Timing Differences</div>
          </div>
          <div className="outstanding-item">
            <div className="item-count">1</div>
            <div className="item-label">Bank Charges</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Variance Reports Component
const VarianceReports = ({ data }) => {
  const [varianceData, setVarianceData] = useState(data || {});
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [selectedDimension, setSelectedDimension] = useState('department');

  // Variance Chart Configuration
  const varianceChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: {
        display: true,
        text: 'Budget vs Actual Variance Analysis'
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value) {
            return '$' + value.toLocaleString();
          }
        }
      }
    }
  };

  const varianceChartData = {
    labels: varianceData?.periods || [],
    datasets: [
      {
        label: 'Budget',
        data: varianceData?.budgetAmounts || [],
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      },
      {
        label: 'Actual',
        data: varianceData?.actualAmounts || [],
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1
      }
    ]
  };

  const varianceCategories = [
    { category: 'Base Salaries', budget: 1800000, actual: 1785234, variance: -14766, percentage: -0.8 },
    { category: 'Overtime', budget: 150000, actual: 165432, variance: 15432, percentage: 10.3 },
    { category: 'Benefits', budget: 350000, actual: 342567, variance: -7433, percentage: -2.1 },
    { category: 'Taxes', budget: 200000, actual: 193556, variance: -6444, percentage: -3.2 }
  ];

  return (
    <div className="variance-reports">
      <div className="section-header">
        <h2>Variance Analysis</h2>
        <div className="variance-controls">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
          
          <select 
            value={selectedDimension}
            onChange={(e) => setSelectedDimension(e.target.value)}
          >
            <option value="department">By Department</option>
            <option value="category">By Category</option>
            <option value="employee">By Employee</option>
          </select>
        </div>
      </div>

      {/* Overall Variance Summary */}
      <div className="variance-summary">
        <div className="variance-card positive">
          <h4>Total Budget</h4>
          <span className="amount">$2,500,000</span>
          <span className="period">Current Period</span>
        </div>
        <div className="variance-card negative">
          <h4>Total Actual</h4>
          <span className="amount">$2,456,789</span>
          <span className="period">Current Period</span>
        </div>
        <div className="variance-card neutral">
          <h4>Variance</h4>
          <span className="amount">-$43,211</span>
          <span className="percentage">-1.7%</span>
        </div>
        <div className="variance-card positive">
          <h4>Status</h4>
          <span className="status">Under Budget</span>
          <i className="icon-trending-down"></i>
        </div>
      </div>

      {/* Variance Chart */}
      <div className="variance-chart">
        <Bar options={varianceChartOptions} data={varianceChartData} />
      </div>

      {/* Category Breakdown */}
      <div className="variance-breakdown">
        <h3>Variance Breakdown by Category</h3>
        <DataTable
          columns={[
            { key: 'category', title: 'Category' },
            { key: 'budget', title: 'Budget', type: 'currency' },
            { key: 'actual', title: 'Actual', type: 'currency' },
            { key: 'variance', title: 'Variance', type: 'currency' },
            { key: 'percentage', title: '% Variance', type: 'percentage' },
            { key: 'trend', title: 'Trend' }
          ]}
          data={varianceCategories.map(cat => ({
            ...cat,
            trend: cat.percentage >= 0 ? '↗️' : '↘️'
          }))}
        />
      </div>

      {/* Variance Insights */}
      <div className="variance-insights">
        <h3>Key Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <i className="icon-trending-up"></i>
            <h4>Top Variance Driver</h4>
            <p>IT Department: +15% due to new hires</p>
          </div>
          <div className="insight-card">
            <i className="icon-alert-triangle"></i>
            <h4>Attention Required</h4>
            <p>Sales Team: +8% from performance bonuses</p>
          </div>
          <div className="insight-card">
            <i className="icon-trending-down"></i>
            <h4>Under Budget</h4>
            <p>Operations: -5% from vacant positions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Utility Functions
const generateReport = (reportType) => {
  // Implementation for report generation
  console.log(`Generating ${reportType} report...`);
};

const exportToExcel = (data) => {
  // Implementation for Excel export
  console.log('Exporting to Excel...', data);
};

const emailReport = (reportType) => {
  // Implementation for email functionality
  console.log(`Emailing ${reportType} report...`);
};

export { 
  PostPayrollReports, 
  AccountReconciliation, 
  VarianceReports 
};