import './App.css';
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { authAPI, taskAPI } from './utils/api';
import HomeScreen from './components/HomeScreen';
import LoginScreen from './components/LoginScreen';
import SignUpScreen from './components/SignUpScreen';
import DashboardScreen from './components/DashboardScreen';
import AddTaskScreen from './components/AddTaskScreen';
import EditTaskScreen from './components/EditTaskScreen';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await authAPI.getMe();
          setUser(userData.data);
          await loadUserTasks();
        } catch (error) {
          console.error('Auth error:', error);
          localStorage.removeItem('token');
        }
      }
      setIsLoading(false);
    };

    initializeApp();
  }, []);

  const loadUserTasks = async () => {
    try {
      const response = await taskAPI.getTasks();
      const tasksArray = response.data || [];
      console.log('Loaded tasks:', tasksArray); // Debug log
      setTasks(Array.isArray(tasksArray) ? tasksArray : []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      setTasks([]); // Ensure tasks is always an array
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    loadUserTasks();
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('token');
    setUser(null);
    setTasks([]);
  };

  const handleAddTask = async (taskData) => {
    try {
      const response = await taskAPI.createTask(taskData);
      // After successfully creating the task, reload all tasks from database
      await loadUserTasks();
      return response.data;
    } catch (error) {
      console.error('Error adding task:', error);
      throw error;
    }
  };

  const handleUpdateTask = async (id, taskData) => {
    try {
      const response = await taskAPI.updateTask(id, taskData);
      // Reload tasks from database to ensure UI is in sync
      await loadUserTasks();
      return response.data;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  };

  const handleToggleTask = async (id) => {
    try {
      const response = await taskAPI.toggleTask(id);
      // Reload tasks from database to show updated completion status
      await loadUserTasks();
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await taskAPI.deleteTask(id);
      // Reload tasks from database to remove deleted task from UI
      await loadUserTasks();
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading PlanMate...</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Routes>
          <Route 
            path="/" 
            element={user ? <Navigate to="/dashboard" /> : <HomeScreen />} 
          />
          <Route 
            path="/login" 
            element={user ? <Navigate to="/dashboard" /> : <LoginScreen onLogin={handleLogin} />} 
          />
          <Route 
            path="/signup" 
            element={user ? <Navigate to="/dashboard" /> : <SignUpScreen onSignUp={handleLogin} />} 
          />
          <Route 
            path="/dashboard" 
            element={
              user ? (
                <DashboardScreen 
                  tasks={tasks}
                  user={user}
                  onToggleTask={handleToggleTask}
                  onDeleteTask={handleDeleteTask}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
          <Route 
            path="/add-task" 
            element={
              user ? (
                <AddTaskScreen onAddTask={handleAddTask} />
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
          <Route 
            path="/edit-task/:id" 
            element={
              user ? (
                <EditTaskScreen 
                  tasks={tasks} 
                  onUpdateTask={handleUpdateTask} 
                />
              ) : (
                <Navigate to="/login" />
              )
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;