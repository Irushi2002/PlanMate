import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const categoryConfig = {
  Personal: { 
    label: 'Personal', 
    icon: '🌱', 
    color: '#CAE4DB',
    bgColor: '#F8FFFE'
  },
  Work: { 
    label: 'Work', 
    icon: '💼', 
    color: '#00303F',
    bgColor: '#F1F8F6'
  },
  Education: { 
    label: 'Education', 
    icon: '🎓', 
    color: '#A9D196',
    bgColor: '#F8FFFE'
  },
  Health: { 
    label: 'Health', 
    icon: '💪', 
    color: '#DCAF1C',
    bgColor: '#FFFEF8'
  }
};

const DashboardScreen = ({ tasks, user, onToggleTask, onDeleteTask, onLogout }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCompleted, setShowCompleted] = useState(false);

  // Ensure tasks is always an array
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  // Get today's date
  const today = new Date().toISOString().split('T')[0];
  
  // Filter tasks by date and category
  const todayTasks = safeTasks.filter(task => task.date === today);
  
  const filteredTasks = todayTasks.filter(task => {
    const categoryMatch = selectedCategory === 'all' || task.category === selectedCategory;
    const completedMatch = showCompleted || !task.completed;
    return categoryMatch && completedMatch;
  });

  const completedTasksCount = todayTasks.filter(task => task.completed).length;
  const totalTasksCount = todayTasks.length;
  const completionPercentage = totalTasksCount > 0 ? (completedTasksCount / totalTasksCount) * 100 : 0;

  const handleDeleteTask = (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDeleteTask(taskId);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <div className="logo">
              <div className="dashboard-logo">
                {/* <span className="logo-icon-small">🌅</span> */}
                <img 
                src="/PlanMate.png" 
                alt="PlanMate Logo" 
                className="logo-image"
                />
                <span className="title-gradient">Plan</span>Mate
              </div>
            </div>
          </div>
          <div className="header-right">
            <div className="user-menu">
              <span className="user-greeting">{getGreeting()}, {user?.name}</span>
              <button onClick={onLogout} className="logout-btn">
                <span>🚪</span> Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Stats Card */}
        <div className="stats-card">
          <div className="stats-header">
            <h2>Today's Progress</h2>
            <div className="stats-date">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
          
          <div className="stats-content">
            <div className="progress-circle">
              <svg viewBox="0 0 36 36" className="circular-chart">
                <path
                  className="circle-bg"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="circle"
                  strokeDasharray={`${completionPercentage}, 100`}
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <text x="18" y="20.35" className="percentage">
                  {Math.round(completionPercentage)}%
                </text>
              </svg>
            </div>
            
            <div className="stats-details">
              <div className="stat-item">
                <span className="stat-number">{completedTasksCount}</span>
                <span className="stat-label">Completed</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{totalTasksCount - completedTasksCount}</span>
                <span className="stat-label">Remaining</span>
              </div>
              <div className="stat-item">
                <span className="stat-number">{totalTasksCount}</span>
                <span className="stat-label">Total Tasks</span>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div className="category-filter">
          <div className="filter-header">
            <h3>Categories</h3>
          </div>
          <div className="category-tabs">
            <button
              className={`category-tab ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              <span className="tab-icon">📝</span>
              <span>All Tasks</span>
            </button>
            {Object.entries(categoryConfig).map(([key, config]) => (
              <button
                key={key}
                className={`category-tab ${selectedCategory === key ? 'active' : ''}`}
                onClick={() => setSelectedCategory(key)}
                style={{ '--category-color': config.color }}
              >
                <span className="tab-icon">{config.icon}</span>
                <span>{config.label}</span>
                <span className="task-count">
                  {todayTasks.filter(task => task.category === key).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="dashboard-controls">
          <div className="controls-left">
            <button
              className={`toggle-btn ${showCompleted ? 'active' : ''}`}
              onClick={() => setShowCompleted(!showCompleted)}
            >
              <span>{showCompleted ? '👁️' : '👁️‍🗨️'}</span>
              {showCompleted ? 'Hide Completed' : 'Show Completed'}
            </button>
          </div>
          
          <Link to="/add-task" className="btn btn-primary">
            <span>➕</span> Add New Task
          </Link>
        </div>

        {/* Tasks List */}
        <div className="tasks-section">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>
                {selectedCategory === 'all' 
                  ? 'No tasks for today' 
                  : `No ${categoryConfig[selectedCategory]?.label.toLowerCase()} tasks`
                }
              </h3>
              <p>
                {showCompleted 
                  ? 'All tasks are hidden or completed' 
                  : 'Add a new task to get started!'
                }
              </p>
              <Link to="/add-task" className="btn btn-primary">
                Create Your First Task
              </Link>
            </div>
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map(task => (
                <div key={task._id} className={`task-card ${task.completed ? 'completed' : ''}`}>
                  <div className="task-header">
                    <div className="task-category" style={{ 
                      backgroundColor: categoryConfig[task.category]?.bgColor,
                      color: categoryConfig[task.category]?.color 
                    }}>
                      <span className="category-icon">
                        {categoryConfig[task.category]?.icon}
                      </span>
                      <span>{categoryConfig[task.category]?.label}</span>
                    </div>
                    
                    <div className="task-actions">
                      <Link 
                        to={`/edit-task/${task._id}`} 
                        className="action-btn edit"
                        title="Edit task"
                      >
                        ✏️
                      </Link>
                      <button 
                        onClick={() => handleDeleteTask(task._id)}
                        className="action-btn delete"
                        title="Delete task"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  <div className="task-content">
                    <h4 className="task-title">{task.title}</h4>
                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}
                  </div>

                  <div className="task-footer">
                    <div className="task-meta">
                      {task.priority && (
                        <span className={`priority-badge ${task.priority}`}>
                          {task.priority === 'high' ? '🔴' : task.priority === 'medium' ? '🟡' : '🟢'}
                          {task.priority}
                        </span>
                      )}
                    </div>
                    
                    <button
                      onClick={() => onToggleTask(task._id)}
                      className={`complete-btn ${task.completed ? 'completed' : ''}`}
                    >
                      {task.completed ? '✅ Completed' : '⭕ Mark Complete'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardScreen;