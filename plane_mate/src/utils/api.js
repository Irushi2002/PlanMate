// src/utils/api.js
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
      throw new Error(data.message || 'API request failed');
    }
    
    return data;
  } catch (error) {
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
  
  logout: () => apiCall('/auth/logout', { method: 'POST' })
};

// Task API calls
export const taskAPI = {
  getTasks: (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return apiCall(`/tasks${queryString ? `?${queryString}` : ''}`);
  },
  
  getTask: (id) => apiCall(`/tasks/${id}`),
  
  createTask: (taskData) => apiCall('/tasks', {
    method: 'POST',
    body: JSON.stringify(taskData)
  }),
  
  updateTask: (id, taskData) => apiCall(`/tasks/${id}`, {
    method: 'PUT',
    body: JSON.stringify(taskData)
  }),
  
  toggleTask: (id) => apiCall(`/tasks/${id}/toggle`, {
    method: 'PATCH'
  }),
  
  deleteTask: (id) => apiCall(`/tasks/${id}`, {
    method: 'DELETE'
  }),

  getStats: () => apiCall('/tasks/stats'),
  
  getTodayTasks: () => apiCall('/tasks/today')
};