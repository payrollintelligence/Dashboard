// PayrollDashboard.js - Main Dashboard Component
import React, { useState, useEffect } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend);

const PayrollDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [selectedPeriod]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Replace with your API endpoint
      const response = await fetch(`/api/payroll-dashboard?period=${selectedPeriod}`);
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="payroll-dashboard">
      {/* Header Section */}
      <DashboardHeader 
        selectedPeriod={selectedPeriod}
        setSelectedPeriod={setSelectedPeriod}
        lastSync={dashboardData?.lastSync}
      />

      {/* Navigation Tabs */}
      <NavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <div className="dashboard-content">
        {activeTab === 'overview' && (
          <>
            <KPICards data={dashboardData?.kpis} />
            <div className="dashboard-grid">
              <HeadcountAnalytics data={dashboardData?.headcount} />
              <PayrollTrends data={dashboardData?.trends} />
            </div>
          </>
        )}
        
        {activeTab === 'headcount' && (
          <HeadcountAnalytics data={dashboardData?.headcount} detailed={true} />
        )}
        
        {activeTab === 'reports' && (
          <PostPayrollReports data={dashboardData?.reports} />
        )}
        
        {activeTab === 'reconciliation' && (
          <AccountReconciliation data={dashboardData?.reconciliation} />
        )}
        
        {activeTab === 'variance' && (
          <VarianceReports data={dashboardData?.variance} />
        )}
      </div>
    </div>
  );
};

// Dashboard Header Component
const DashboardHeader = ({ selectedPeriod, setSelectedPeriod, lastSync }) => {
  return (
    <header className="dashboard-header">
      <div className="header-left">
        <h1>Payroll Dashboard</h1>
        <div className="sync-status">
          <span className="sync-indicator active"></span>
          Last sync: {new Date(lastSync).toLocaleTimeString()}
        </div>
      </div>
      
      <div className="header-controls">
        <select 
          value={selectedPeriod} 
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="period-selector"
        >
          <option value="current">Current Period</option>
          <option value="previous">Previous Period</option>
          <option value="ytd">Year to Date</option>
        </select>
        
        <button className="btn-primary" onClick={() => window.print()}>
          <i className="icon-download"></i>
          Export
        </button>
      </div>
    </header>
  );
};

// Navigation Tabs
const NavigationTabs = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'dashboard' },
    { id: 'headcount', label: 'Headcount', icon: 'users' },
    { id: 'reports', label: 'Reports', icon: 'file-text' },
    { id: 'reconciliation', label: 'Reconciliation', icon: 'check-circle' },
    { id: 'variance', label: 'Variance', icon: 'trending-up' }
  ];

  return (
    <nav className="dashboard-nav">
      {tabs.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => setActiveTab(tab.id)}
        >
          <i className={`icon-${tab.icon}`}></i>
          {tab.label}
        </button>
      ))}
    </nav>
  );
};

// KPI Cards Component
const KPICards = ({ data }) => {
  const kpis = [
    {
      title: 'Total Employees Processed',
      value: data?.totalEmployees || 0,
      change: data?.employeeChange || 0,
      icon: 'users',
      color: 'blue'
    },
    {
      title: 'Total Payroll Cost',
      value: `$${(data?.totalCost || 0).toLocaleString()}`,
      change: data?.costChange || 0,
      icon: 'dollar-sign',
      color: 'green'
    },
    {
      title: 'Processing Accuracy',
      value: `${data?.accuracy || 0}%`,
      change: data?.accuracyChange || 0,
      icon: 'check-circle',
      color: 'purple'
    },
    {
      title: 'Compliance Score',
      value: `${data?.complianceScore || 0}%`,
      change: data?.complianceChange || 0,
      icon: 'shield-check',
      color: 'orange'
    }
  ];

  return (
    <div className="kpi-cards">
      {kpis.map((kpi, index) => (
        <KPICard key={index} {...kpi} />
      ))}
    </div>
  );
};

// Individual KPI Card
const KPICard = ({ title, value, change, icon, color }) => {
  const isPositive = change >= 0;
  
  return (
    <div className={`kpi-card ${color}`}>
      <div className="kpi-header">
        <div className={`kpi-icon ${color}`}>
          <i className={`icon-${icon}`}></i>
        </div>
        <div className="kpi-trend">
          <span className={`trend ${isPositive ? 'positive' : 'negative'}`}>
            <i className={`icon-${isPositive ? 'trending-up' : 'trending-down'}`}></i>
            {Math.abs(change)}%
          </span>
        </div>
      </div>
      
      <div className="kpi-content">
        <h3 className="kpi-title">{title}</h3>
        <div className="kpi-value">{value}</div>
      </div>
    </div>
  );
};

// Headcount Analytics Component
const HeadcountAnalytics = ({ data, detailed = false }) => {
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Department-wise Headcount Analysis'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  const chartData = {
    labels: data?.departments?.map(d => d.name) || [],
    datasets: [
      {
        label: 'Actual',
        data: data?.departments?.map(d => d.actual) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.8)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1
      },
      {
        label: 'Budget',
        data: data?.departments?.map(d => d.budget) || [],
        backgroundColor: 'rgba(255, 99, 132, 0.8)',
        borderColor: 'rgba(255, 99, 132, 1)',
        borderWidth: 1
      }
    ]
  };

  return (
    <div className={`headcount-analytics ${detailed ? 'detailed' : ''}`}>
      <div className="section-header">
        <h2>Headcount Analytics</h2>
        <div className="section-controls">
          <button className="btn-secondary">
            <i className="icon-filter"></i>
            Filter
          </button>
          <button className="btn-secondary">
            <i className="icon-download"></i>
            Export
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="headcount-summary">
        <div className="summary-card">
          <h4>Total Active</h4>
          <span className="value">{data?.totalActive || 0}</span>
        </div>
        <div className="summary-card">
          <h4>New Hires (MTD)</h4>
          <span className="value positive">{data?.newHires || 0}</span>
        </div>
        <div className="summary-card">
          <h4>Terminations (MTD)</h4>
          <span className="value negative">{data?.terminations || 0}</span>
        </div>
        <div className="summary-card">
          <h4>Net Growth</h4>
          <span className={`value ${(data?.netGrowth || 0) >= 0 ? 'positive' : 'negative'}`}>
            {data?.netGrowth > 0 ? '+' : ''}{data?.netGrowth || 0}
          </span>
        </div>
      </div>

      {/* Department Chart */}
      <div className="chart-container">
        <Bar options={chartOptions} data={chartData} />
      </div>

      {/* Detailed Table (shown when detailed=true) */}
      {detailed && (
        <DataTable
          columns={[
            { key: 'department', title: 'Department' },
            { key: 'actual', title: 'Actual' },
            { key: 'budget', title: 'Budget' },
            { key: 'variance', title: 'Variance' },
            { key: 'status', title: 'Status' }
          ]}
          data={data?.departments || []}
        />
      )}
    </div>
  );
};

// Payroll Trends Component
const PayrollTrends = ({ data }) => {
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Monthly Payroll Cost Trends'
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

  const chartData = {
    labels: data?.months || [],
    datasets: [
      {
        label: 'Actual Cost',
        data: data?.actualCosts || [],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.1
      },
      {
        label: 'Budget',
        data: data?.budgetCosts || [],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.1
      }
    ]
  };

  return (
    <div className="payroll-trends">
      <div className="section-header">
        <h2>Payroll Trends</h2>
      </div>
      <div className="chart-container">
        <Line options={chartOptions} data={chartData} />
      </div>
    </div>
  );
};

// Data Table Component
const DataTable = ({ columns, data, searchable = true, exportable = true }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // Filter and sort data
  const filteredData = data.filter(row =>
    Object.values(row).some(value =>
      value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const sortedData = [...filteredData].sort((a, b) => {
    if (!sortConfig.key) return 0;
    
    const aVal = a[sortConfig.key];
    const bVal = b[sortConfig.key];
    
    if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedData.length / rowsPerPage);
  const paginatedData = sortedData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleSort = (key) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc'
    });
  };

  const exportToCSV = () => {
    const csv = [
      columns.map(col => col.title).join(','),
      ...sortedData.map(row => columns.map(col => row[col.key]).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payroll-data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="data-table">
      {/* Table Controls */}
      <div className="table-controls">
        {searchable && (
          <div className="search-box">
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <i className="icon-search"></i>
          </div>
        )}
        
        {exportable && (
          <button className="btn-secondary" onClick={exportToCSV}>
            <i className="icon-download"></i>
            Export CSV
          </button>
        )}
      </div>

      {/* Table */}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              {columns.map(column => (
                <th
                  key={column.key}
                  onClick={() => handleSort(column.key)}
                  className={sortConfig.key === column.key ? 'sortable active' : 'sortable'}
                >
                  {column.title}
                  <i className={`icon-chevron-${sortConfig.direction === 'asc' ? 'up' : 'down'}`}></i>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((row, index) => (
              <tr key={index}>
                {columns.map(column => (
                  <td key={column.key}>
                    {formatCellValue(row[column.key], column.type)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          
          <span className="pagination-info">
            Page {currentPage} of {totalPages}
          </span>
          
          <button
            className="pagination-btn"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

// Utility function to format cell values
const formatCellValue = (value, type) => {
  switch (type) {
    case 'currency':
      return `$${value.toLocaleString()}`;
    case 'percentage':
      return `${value}%`;
    case 'date':
      return new Date(value).toLocaleDateString();
    default:
      return value;
  }
};

// Loading Spinner Component
const LoadingSpinner = () => (
  <div className="loading-spinner">
    <div className="spinner"></div>
    <p>Loading dashboard data...</p>
  </div>
);

export default PayrollDashboard;