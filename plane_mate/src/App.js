// import logo from './logo.svg';
import './App.css';

// function App() {
//   return (
//     <div className="App">
//       <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header>
//     </div>
//   );
// }

// export default App;


import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import HomeScreen from './components/HomeScreen';
import SignUpScreen from './components/SignUpScreen';
import LoginScreen from './components/LoginScreen';
import DashboardScreen from './components/DashboardScreen';
import TasksScreen from './components/TasksScreen';
import AddTaskScreen from './components/AddTaskScreen';
import EditTaskScreen from './components/EditTaskScreen';

import { taskAPI } from './utils/api';

const App = () => {
  // DEBUG: Set user as authenticated by default
  const [user, setUser] = useState({ name: 'Test', email: 'test@email.com', isAuthenticated: true });
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Fetch tasks from backend
  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskAPI.getTasks();
      setTasks(data.tasks || data); // adjust if your API returns {tasks: []}
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user.isAuthenticated) {
      fetchTasks();
    }
    // eslint-disable-next-line
  }, [user.isAuthenticated]);

  const addTask = async (taskData) => {
    try {
      await taskAPI.createTask({ ...taskData, userEmail: user.email });
      await fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to add task');
    }
  };
  const login = (userData) => {
    setUser({ ...userData, isAuthenticated: true });
  };

  const updateTask = async (id, updatedTask) => {
    try {
      await taskAPI.updateTask(id, updatedTask);
      await fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to update task');
    }
  };

  const toggleTask = async (id) => {
    try {
      await taskAPI.toggleTask(id);
      await fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to toggle task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await taskAPI.deleteTask(id);
      await fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  const signUp = (userData) => {
    setUser({ ...userData, isAuthenticated: true });
  };

  const logout = () => {
    setUser({ name: '', email: '', isAuthenticated: false });
  };

  return (
    <Router>
      <div className="app">
        {loading && <div className="loading">Loading tasks...</div>}
        {error && <div className="error">{error}</div>}
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/signup" element={<SignUpScreen onSignUp={signUp} />} />
          <Route 
            path="/dashboard" 
            element={
              user.isAuthenticated ? 
                <DashboardScreen 
                  tasks={tasks.filter(task => task.userEmail === user.email)}
                  user={user} 
                  onToggleTask={toggleTask}
                  onDeleteTask={deleteTask}
                  onLogout={logout}
                /> : 
                <Navigate to="/signup" />
            } 
          />
          <Route 
            path="/login" 
            element={
              user.isAuthenticated ? 
                <Navigate to="/dashboard" /> :
                <LoginScreen onLogin={login} />
            }
          />
          <Route 
            path="/tasks" 
            element={
              user.isAuthenticated ? 
                <TasksScreen 
                  tasks={tasks} 
                  onToggleTask={toggleTask}
                  onDeleteTask={deleteTask}
                /> : 
                <Navigate to="/signup" />
            } 
          />
          <Route 
            path="/add-task" 
            element={
              user.isAuthenticated ? 
                <AddTaskScreen onAddTask={addTask} /> : 
                <Navigate to="/signup" />
            } 
          />
          <Route 
            path="/edit-task/:id" 
            element={
              user.isAuthenticated ? 
                <EditTaskScreen 
                  tasks={tasks} 
                  onUpdateTask={updateTask} 
                /> : 
                <Navigate to="/signup" />
            } 
          />
        </Routes>
      </div>
    </Router>
  );
};

export default App;