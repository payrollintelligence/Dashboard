// utils.js - Utility Functions for Payroll Dashboard
import { format, parseISO, differenceInDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';

// Date Formatting Utilities
export const dateUtils = {
  // Format date for display
  formatDate: (date, formatString = 'MMM dd, yyyy') => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      return format(dateObj, formatString);
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid Date';
    }
  },

  // Format date for API calls
  formatDateForAPI: (date) => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      return format(dateObj, 'yyyy-MM-dd');
    } catch (error) {
      console.error('Error formatting date for API:', error);
      return null;
    }
  },

  // Get relative time (e.g., "2 days ago")
  getRelativeTime: (date) => {
    try {
      const dateObj = typeof date === 'string' ? parseISO(date) : date;
      const now = new Date();
      const daysDiff = differenceInDays(now, dateObj);
      
      if (daysDiff === 0) return 'Today';
      if (daysDiff === 1) return 'Yesterday';
      if (daysDiff < 7) return `${daysDiff} days ago`;
      if (daysDiff < 30) return `${Math.floor(daysDiff / 7)} weeks ago`;
      return `${Math.floor(daysDiff / 30)} months ago`;
    } catch (error) {
      console.error('Error calculating relative time:', error);
      return 'Unknown';
    }
  },

  // Get current pay period
  getCurrentPayPeriod: () => {
    const now = new Date();
    return {
      start: format(startOfMonth(now), 'yyyy-MM-dd'),
      end: format(endOfMonth(now), 'yyyy-MM-dd'),
      display: format(now, 'MMMM yyyy')
    };
  },

  // Get previous pay period
  getPreviousPayPeriod: () => {
    const previousMonth = subMonths(new Date(), 1);
    return {
      start: format(startOfMonth(previousMonth), 'yyyy-MM-dd'),
      end: format(endOfMonth(previousMonth), 'yyyy-MM-dd'),
      display: format(previousMonth, 'MMMM yyyy')
    };
  }
};

// Number Formatting Utilities
export const numberUtils = {
  // Format currency
  formatCurrency: (amount, options = {}) => {
    const {
      currency = 'USD',
      locale = 'en-US',
      minimumFractionDigits = 2,
      maximumFractionDigits = 2
    } = options;

    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits,
        maximumFractionDigits
      }).format(amount);
    } catch (error) {
      console.error('Error formatting currency:', error);
      return `$${amount.toFixed(2)}`;
    }
  },

  // Format percentage
  formatPercentage: (value, decimals = 1) => {
    try {
      return `${value.toFixed(decimals)}%`;
    } catch (error) {
      console.error('Error formatting percentage:', error);
      return '0%';
    }
  },

  // Format large numbers (e.g., 1.2M, 1.5K)
  formatLargeNumber: (value) => {
    try {
      if (value >= 1000000) {
        return `${(value / 1000000).toFixed(1)}M`;
      } else if (value >= 1000) {
        return `${(value / 1000).toFixed(1)}K`;
      }
      return value.toString();
    } catch (error) {
      console.error('Error formatting large number:', error);
      return '0';
    }
  },

  // Calculate percentage change
  calculatePercentageChange: (current, previous) => {
    try {
      if (previous === 0) return 0;
      return ((current - previous) / previous) * 100;
    } catch (error) {
      console.error('Error calculating percentage change:', error);
      return 0;
    }
  },

  // Format number with commas
  formatWithCommas: (value) => {
    try {
      return value.toLocaleString();
    } catch (error) {
      console.error('Error formatting number with commas:', error);
      return value.toString();
    }
  }
};

// Data Validation Utilities
export const validationUtils = {
  // Validate email address
  isValidEmail: (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Validate phone number
  isValidPhoneNumber: (phone) => {
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
  },

  // Validate currency amount
  isValidCurrency: (amount) => {
    const numAmount = parseFloat(amount);
    return !isNaN(numAmount) && numAmount >= 0;
  },

  // Validate date range
  isValidDateRange: (startDate, endDate) => {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      return start <= end;
    } catch (error) {
      return false;
    }
  },

  // Validate required fields
  validateRequiredFields: (data, requiredFields) => {
    const errors = {};
    requiredFields.forEach(field => {
      if (!data[field] || data[field].toString().trim() === '') {
        errors[field] = `${field} is required`;
      }
    });
    return errors;
  }
};

// Array and Object Utilities
export const dataUtils = {
  // Sort array by key
  sortByKey: (array, key, direction = 'asc') => {
    return [...array].sort((a, b) => {
      const aVal = a[key];
      const bVal = b[key];
      
      if (direction === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  },

  // Group array by key
  groupBy: (array, key) => {
    return array.reduce((groups, item) => {
      const groupKey = item[key];
      groups[groupKey] = groups[groupKey] || [];
      groups[groupKey].push(item);
      return groups;
    }, {});
  },

  // Filter array by search term
  filterBySearchTerm: (array, searchTerm, searchFields) => {
    if (!searchTerm) return array;
    
    const term = searchTerm.toLowerCase();
    return array.filter(item => {
      return searchFields.some(field => {
        const value = item[field];
        return value && value.toString().toLowerCase().includes(term);
      });
    });
  },

  // Calculate sum of array values
  sumBy: (array, key) => {
    return array.reduce((sum, item) => sum + (item[key] || 0), 0);
  },

  // Calculate average of array values
  averageBy: (array, key) => {
    if (array.length === 0) return 0;
    const sum = dataUtils.sumBy(array, key);
    return sum / array.length;
  },

  // Deep clone object
  deepClone: (obj) => {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (error) {
      console.error('Error deep cloning object:', error);
      return obj;
    }
  }
};

// Chart Data Utilities
export const chartUtils = {
  // Generate chart colors
  generateColors: (count) => {
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
      '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
    ];
    
    const result = [];
    for (let i = 0; i < count; i++) {
      result.push(colors[i % colors.length]);
    }
    return result;
  },

  // Format chart data for Chart.js
  formatChartData: (data, labelKey, valueKey, chartType = 'bar') => {
    const labels = data.map(item => item[labelKey]);
    const values = data.map(item => item[valueKey]);
    const colors = chartUtils.generateColors(data.length);

    return {
      labels,
      datasets: [{
        label: 'Data',
        data: values,
        backgroundColor: chartType === 'line' 
          ? 'rgba(59, 130, 246, 0.1)'
          : colors.map(color => `${color}80`),
        borderColor: chartType === 'line' 
          ? '#3B82F6'
          : colors,
        borderWidth: 1
      }]
    };
  },

  // Generate time series data
  generateTimeSeriesData: (startDate, endDate, dataPoints) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diff = (end - start) / (dataPoints - 1);
    
    const dates = [];
    for (let i = 0; i < dataPoints; i++) {
      dates.push(new Date(start.getTime() + (diff * i)));
    }
    
    return dates.map(date => format(date, 'MMM dd'));
  }
};

// Export/Import Utilities
export const exportUtils = {
  // Export data to CSV
  exportToCSV: (data, filename = 'export.csv') => {
    try {
      if (data.length === 0) return;
      
      const headers = Object.keys(data[0]);
      const csvContent = [
        headers.join(','),
        ...data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Escape quotes and wrap in quotes if contains comma
            return typeof value === 'string' && value.includes(',') 
              ? `"${value.replace(/"/g, '""')}"` 
              : value;
          }).join(',')
        )
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting to CSV:', error);
    }
  },

  // Export data to JSON
  exportToJSON: (data, filename = 'export.json') => {
    try {
      const jsonContent = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting to JSON:', error);
    }
  }
};

// Local Storage Utilities
export const storageUtils = {
  // Set item in localStorage
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error setting localStorage item:', error);
    }
  },

  // Get item from localStorage
  getItem: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error getting localStorage item:', error);
      return defaultValue;
    }
  },

  // Remove item from localStorage
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing localStorage item:', error);
    }
  },

  // Clear all localStorage
  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};

// Toast Notification Utilities
export const notificationUtils = {
  // Show success notification
  showSuccess: (message, duration = 3000) => {
    // Implementation depends on your toast library
    console.log('Success:', message);
    // Example: toast.success(message, { duration });
  },

  // Show error notification
  showError: (message, duration = 5000) => {
    console.error('Error:', message);
    // Example: toast.error(message, { duration });
  },

  // Show info notification
  showInfo: (message, duration = 3000) => {
    console.log('Info:', message);
    // Example: toast.info(message, { duration });
  },

  // Show warning notification
  showWarning: (message, duration = 4000) => {
    console.warn('Warning:', message);
    // Example: toast.warning(message, { duration });
  }
};

// Debounce Utility
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle Utility
export const throttle = (func, limit) => {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Class Name Utility
export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ');
};

// Generate Random ID
export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};

// Format File Size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Default export with all utilities
export default {
  dateUtils,
  numberUtils,
  validationUtils,
  dataUtils,
  chartUtils,
  exportUtils,
  storageUtils,
  notificationUtils,
  debounce,
  throttle,
  classNames,
  generateId,
  formatFileSize
};