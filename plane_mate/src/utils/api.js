const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('token');
  
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    },
    ...options
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    
    if (!response.ok) {
      // Log the detailed server error response
      console.error('Server Error Response:', data);
      
      // Handle specific error cases
      if (response.status === 401) {
        localStorage.removeItem('token');
        window.location.href = '/login';
        throw new Error('Session expired. Please login again.');
      }
      
      // Show validation errors if available
      if (data.errors && data.errors.length > 0) {
        const errorMessages = data.errors.map(err => err.msg || err.message).join(', ');
        throw new Error(`Validation failed: ${errorMessages}`);
      }
      
      throw new Error(data.message || `HTTP ${response.status}: Request failed`);
    }
    
    return data;
  } catch (error) {
    // Network or other errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your connection.');
    }
    throw error;
  }
};

// Auth API calls
export const authAPI = {
  register: (userData) => apiCall('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData)
  }),
  
  login: (credentials) => apiCall('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  
  getMe: () => apiCall('/auth/me'),
  
  logout: () => apiCall('/auth/logout', { method: 'POST' }),
  
  refreshToken: () => apiCall('/auth/refresh', { method: 'POST' })
};

// Task API calls
export const taskAPI = {
  // Get all tasks for the authenticated user
  getTasks: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const response = await apiCall(`/tasks${queryString ? `?${queryString}` : ''}`);
    // Extract tasks from nested data structure
    return {
      success: response.success,
      message: response.message,
      data: response.data.tasks || [] // Extract tasks array from nested structure
    };
  },
  
  // Get a specific task by ID
  getTask: (id) => apiCall(`/tasks/${id}`),
  
  // Create a new task with detailed logging
  createTask: async (taskData) => {
    console.log('🚀 Creating task with data:', taskData);
    try {
      const response = await apiCall('/tasks', {
        method: 'POST',
        body: JSON.stringify(taskData)
      });
      console.log('✅ Task created successfully:', response);
      return response;
    } catch (error) {
      console.error('❌ Task creation failed:', error);
      console.error('📄 Task data that failed:', taskData);
      throw error;
    }
  },
  
  // Update an existing task
  updateTask: (id, taskData) => apiCall(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  }),
  
  // Toggle task completion status
  toggleTask: (id) => apiCall(`/tasks/${id}/toggle`, {
    method: 'PATCH'
  }),
  
  // Delete a task
  deleteTask: (id) => apiCall(`/tasks/${id}`, {
    method: 'DELETE'
  }),
  
  // Get task statistics
  getStats: () => apiCall('/tasks/stats'),
  
  // Get today's tasks
  getTodayTasks: () => {
    const today = new Date().toISOString().split('T')[0];
    return apiCall(`/tasks?date=${today}`);
  },
  
  // Get tasks by category
  getTasksByCategory: (category) => apiCall(`/tasks?category=${category}`),
  
  // Get tasks by date range
  getTasksByDateRange: (startDate, endDate) => 
    apiCall(`/tasks?startDate=${startDate}&endDate=${endDate}`),
  
  // Bulk operations
  bulkToggleTasks: (taskIds) => apiCall('/tasks/bulk-toggle', {
    method: 'PATCH',
    body: JSON.stringify({ taskIds })
  }),
  
  bulkDeleteTasks: (taskIds) => apiCall('/tasks/bulk-delete', {
    method: 'DELETE',
    body: JSON.stringify({ taskIds })
  })
};

// Utility function to handle API errors
export const handleApiError = (error, defaultMessage = 'Something went wrong') => {
  if (error.message) {
    return error.message;
  }
  
  if (typeof error === 'string') {
    return error;
  }
  
  return defaultMessage;
};

// Helper function to check if user is authenticated
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  if (!token) return false;
  
  try {
    // Basic JWT token validation (check if it's not expired)
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp > Date.now() / 1000;
  } catch (error) {
    return false;
  }
};

// Helper function to get user info from token
export const getUserFromToken = () => {
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      id: payload.userId,
      email: payload.email,
      name: payload.name
    };
  } catch (error) {
    return null;
  }
};

// Request interceptor for automatic token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Enhanced API call with automatic retry on token expiry
export const apiCallWithRetry = async (endpoint, options = {}) => {
  try {
    return await apiCall(endpoint, options);
  } catch (error) {
    if (error.message.includes('401') && !isRefreshing) {
      isRefreshing = true;
      
      try {
        const response = await authAPI.refreshToken();
        localStorage.setItem('token', response.data.token);
        processQueue(null, response.data.token);
        
        // Retry the original request
        return await apiCall(endpoint, options);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('token');
        window.location.href = '/login';
        throw refreshError;
      } finally {
        isRefreshing = false;
      }
    }
    
    throw error;
  }
};