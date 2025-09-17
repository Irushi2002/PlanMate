import React from 'react';
import { Link } from 'react-router-dom';

const DashboardScreen = ({ tasks, user, onToggleTask, onDeleteTask, onLogout }) => {
  const todayTasks = tasks.filter(task => task.date === new Date().toISOString().split('T')[0]);
  const completedTasks = todayTasks.filter(task => task.completed);
  const pendingTasks = todayTasks.filter(task => !task.completed);

  const handleTaskToggle = (taskId) => {
    onToggleTask(taskId);
  };

  const handleTaskDelete = (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDeleteTask(taskId);
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'priority-high';
      case 'medium': return 'priority-medium';
      case 'low': return 'priority-low';
      default: return '';
    }
  };

  const getCategoryClass = (category) => {
    switch (category.toLowerCase()) {
      case 'work': return 'work';
      case 'personal': return 'personal';
      case 'health': return 'health';
      default: return 'personal';
    }
  };

  return (
    <div className="dashboard-container">
      {/* Top Header */}
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
              <div className="user-avatar" style={{width: '40px', height: '40px'}}>
                <span style={{color: '#3b82f6', fontWeight: 'bold'}}>PM</span>
              </div>
              <div>
                <h1 className="header-title">Dashboard</h1>
                <p style={{color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem'}}>
                  Welcome back, {user.name}!
                </p>
              </div>
            </div>
            <div className="header-actions">
              <Link to="/" className="btn btn-secondary">
                🏠 Home
              </Link>
              <button onClick={onLogout} className="btn btn-danger">
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="dashboard-grid">
          {/* Left Sidebar */}
          <div className="sidebar">
            <div className="user-profile">
              <div className="user-avatar">
                👤
              </div>
              <h3 className="user-name">{user.name}</h3>
              <p className="user-email">{user.email}</p>
            </div>
            
            {/* Navigation Menu */}
            <ul className="nav-menu">
              <li className="nav-item">
                <Link to="/dashboard" className="nav-link active">
                  General
                </Link>
              </li>
              <li className="nav-item">
                <Link to="/tasks" className="nav-link">
                  Work
                </Link>
              </li>
              <li className="nav-item">
                <a href="#" className="nav-link">
                  Education
                </a>
              </li>
              <li className="nav-item">
                <a href="#" className="nav-link">
                  Relaxation
                </a>
              </li>
            </ul>

            {/* Quick Stats */}
            <div className="stats-card">
              <h4 className="card-title" style={{fontSize: '1.1rem'}}>Today's Stats</h4>
              <div className="stats-item">
                <span className="stats-label">Total Tasks</span>
                <span className="stats-value">{todayTasks.length}</span>
              </div>
              <div className="stats-item">
                <span className="stats-label">Completed</span>
                <span className="stats-value success">{completedTasks.length}</span>
              </div>
              <div className="stats-item">
                <span className="stats-label">Pending</span>
                <span className="stats-value warning">{pendingTasks.length}</span>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="main-content">
            {/* Task Header */}
            <div className="content-header">
              <h2 className="content-title">Today's Tasks</h2>
              <div className="content-actions">
                <Link to="/add-task" className="btn btn-primary">
                  ➕ Add Task
                </Link>
                <button className="btn btn-secondary">
                  📅 Calendar
                </button>
                <button className="btn btn-secondary">
                  🔍 Filter
                </button>
              </div>
            </div>

            {/* Tasks Grid */}
            <div className="task-grid">
              {tasks.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">
                    📅
                  </div>
                  <p className="empty-title">No tasks for today</p>
                  <Link to="/add-task" className="btn btn-primary">
                    Create your first task
                  </Link>
                </div>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className={`task-card task-card ${getPriorityClass(task.priority)}`}>
                    <div className="task-content">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleTaskToggle(task.id)}
                        className="task-checkbox"
                      />
                      <div className="task-info">
                        <h3 className={`task-title ${task.completed ? 'completed' : ''}`}>
                          {task.title}
                        </h3>
                        <div className="task-meta">
                          <span className={`task-category ${getCategoryClass(task.category)}`}>
                            {task.category}
                          </span>
                          <span className="task-time">{task.time}</span>
                          <span className="task-date">{task.date}</span>
                        </div>
                      </div>
                      <div className="task-actions">
                        <Link 
                          to={`/edit-task/${task.id}`} 
                          className="task-action"
                          title="Edit Task"
                        >
                          ✏️
                        </Link>
                        <button
                          onClick={() => handleTaskDelete(task.id)}
                          className="task-action danger"
                          title="Delete Task"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardScreen;