// api.js - API Service Functions for Payroll Dashboard
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || '/api';

// API Configuration
const apiConfig = {
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
  }
};

// Dashboard Data API
export const dashboardAPI = {
  // Fetch main dashboard data
  fetchDashboardData: async (period = 'current') => {
    try {
      const response = await fetch(`${API_BASE_URL}/dashboard?period=${period}`, {
        method: 'GET',
        ...apiConfig
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },

  // Fetch KPI data
  fetchKPIData: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/kpis`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching KPI data:', error);
      return mockKPIData();
    }
  },

  // Fetch headcount data
  fetchHeadcountData: async (filters = {}) => {
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const response = await fetch(`${API_BASE_URL}/headcount?${queryParams}`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching headcount data:', error);
      return mockHeadcountData();
    }
  }
};

// HRIS Integration API
export const hrisAPI = {
  // Sync employee data from HRIS
  syncEmployeeData: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hris/sync-employees`, {
        method: 'POST',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error syncing employee data:', error);
      throw error;
    }
  },

  // Get sync status
  getSyncStatus: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hris/sync-status`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching sync status:', error);
      return { lastSync: new Date().toISOString(), status: 'unknown' };
    }
  },

  // Validate HRIS connection
  validateConnection: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/hris/validate`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error validating HRIS connection:', error);
      return { connected: false, error: error.message };
    }
  }
};

// Payroll Processing API
export const payrollAPI = {
  // Process payroll
  processPayroll: async (payrollData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/payroll/process`, {
        method: 'POST',
        ...apiConfig,
        body: JSON.stringify(payrollData)
      });
      return await response.json();
    } catch (error) {
      console.error('Error processing payroll:', error);
      throw error;
    }
  },

  // Get payroll status
  getPayrollStatus: async (payrollId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/payroll/status/${payrollId}`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching payroll status:', error);
      throw error;
    }
  },

  // Get payroll history
  getPayrollHistory: async (params = {}) => {
    try {
      const queryParams = new URLSearchParams(params).toString();
      const response = await fetch(`${API_BASE_URL}/payroll/history?${queryParams}`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching payroll history:', error);
      return [];
    }
  }
};

// Reports API
export const reportsAPI = {
  // Generate report
  generateReport: async (reportConfig) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/generate`, {
        method: 'POST',
        ...apiConfig,
        body: JSON.stringify(reportConfig)
      });
      
      if (response.ok) {
        return await response.blob();
      }
      throw new Error('Report generation failed');
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  },

  // Get available reports
  getAvailableReports: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/available`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching available reports:', error);
      return [];
    }
  },

  // Email report
  emailReport: async (reportId, recipients) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/email`, {
        method: 'POST',
        ...apiConfig,
        body: JSON.stringify({ reportId, recipients })
      });
      return await response.json();
    } catch (error) {
      console.error('Error emailing report:', error);
      throw error;
    }
  }
};

// Reconciliation API
export const reconciliationAPI = {
  // Perform auto-reconciliation
  performAutoReconciliation: async (accountId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reconciliation/auto`, {
        method: 'POST',
        ...apiConfig,
        body: JSON.stringify({ accountId })
      });
      return await response.json();
    } catch (error) {
      console.error('Error performing auto-reconciliation:', error);
      throw error;
    }
  },

  // Get reconciliation data
  getReconciliationData: async (accountId, period) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reconciliation/${accountId}?period=${period}`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching reconciliation data:', error);
      return mockReconciliationData();
    }
  },

  // Upload bank statement
  uploadBankStatement: async (file, accountId) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('accountId', accountId);
      
      const response = await fetch(`${API_BASE_URL}/reconciliation/upload-statement`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: formData
      });
      return await response.json();
    } catch (error) {
      console.error('Error uploading bank statement:', error);
      throw error;
    }
  }
};

// Variance Analysis API
export const varianceAPI = {
  // Get variance data
  getVarianceData: async (period, dimension) => {
    try {
      const response = await fetch(`${API_BASE_URL}/variance?period=${period}&dimension=${dimension}`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching variance data:', error);
      return mockVarianceData();
    }
  },

  // Get variance insights
  getVarianceInsights: async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/variance/insights`, {
        method: 'GET',
        ...apiConfig
      });
      return await response.json();
    } catch (error) {
      console.error('Error fetching variance insights:', error);
      return [];
    }
  }
};

// Mock Data Functions (for development/fallback)
const mockKPIData = () => ({
  totalEmployees: 1247,
  employeeChange: 2.3,
  totalCost: 2456789,
  costChange: -1.2,
  accuracy: 99.8,
  accuracyChange: 0.1,
  complianceScore: 98.5,
  complianceChange: 0.8
});

const mockHeadcountData = () => ({
  totalActive: 1247,
  newHires: 23,
  terminations: 8,
  netGrowth: 15,
  departments: [
    { name: 'Engineering', actual: 285, budget: 290, variance: -5 },
    { name: 'Sales', actual: 156, budget: 145, variance: 11 },
    { name: 'Marketing', actual: 78, budget: 80, variance: -2 },
    { name: 'Operations', actual: 234, budget: 240, variance: -6 },
    { name: 'HR', actual: 45, budget: 42, variance: 3 },
    { name: 'Finance', actual: 67, budget: 65, variance: 2 }
  ]
});

const mockReconciliationData = () => ({
  accounts: [
    { id: 'payroll', name: 'Primary Payroll Account', balance: 2456789, status: 'reconciled' },
    { id: 'tax', name: 'Tax Payment Account', balance: 245678, status: 'reconciled' },
    { id: 'benefits', name: 'Benefits Account', balance: 156789, status: 'variance' }
  ],
  transactions: [
    { id: 1, type: 'Payroll Transfer', amount: -2456789, date: '2025-02-28', status: 'matched' },
    { id: 2, type: 'Tax Payment', amount: -245678, date: '2025-02-28', status: 'matched' },
    { id: 3, type: 'Benefits Payment', amount: -156800, date: '2025-02-28', status: 'variance', variance: 11 }
  ]
});

const mockVarianceData = () => ({
  periods: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  budgetAmounts: [2400000, 2420000, 2450000, 2480000, 2500000, 2520000],
  actualAmounts: [2385000, 2445000, 2430000, 2495000, 2485000, 2540000],
  categories: [
    { category: 'Base Salaries', budget: 1800000, actual: 1785234, variance: -14766, percentage: -0.8 },
    { category: 'Overtime', budget: 150000, actual: 165432, variance: 15432, percentage: 10.3 },
    { category: 'Benefits', budget: 350000, actual: 342567, variance: -7433, percentage: -2.1 },
    { category: 'Taxes', budget: 200000, actual: 193556, variance: -6444, percentage: -3.2 }
  ]
});

// Utility function to handle API errors
export const handleAPIError = (error) => {
  console.error('API Error:', error);
  
  if (error.response?.status === 401) {
    // Handle unauthorized access
    localStorage.removeItem('auth_token');
    window.location.href = '/login';
  }
  
  return {
    success: false,
    error: error.message || 'An unexpected error occurred'
  };
};

// Utility function to download file from blob
export const downloadFromBlob = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

// Export all APIs
export default {
  dashboardAPI,
  hrisAPI,
  payrollAPI,
  reportsAPI,
  reconciliationAPI,
  varianceAPI,
  handleAPIError,
  downloadFromBlob
};