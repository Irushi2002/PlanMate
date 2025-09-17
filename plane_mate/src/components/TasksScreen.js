import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const categoryTabs = [
  { label: 'General', value: 'Personal', icon: '📋' },
  { label: 'Work', value: 'Work', icon: '💼' },
  { label: 'Education', value: 'Education', icon: '🎓' },
  { label: 'Relaxation', value: 'Relaxation', icon: '🧘' },
  { label: 'Health', value: 'Health', icon: '🏃' }
];

const TasksScreen = ({ tasks, onToggleTask, onDeleteTask }) => {
  const [activeTab, setActiveTab] = useState('Personal');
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

  // Filter tasks by active tab/category
  const filteredTasks = tasks.filter(task =>
    activeTab === 'Personal' ? (task.category === 'Personal' || task.category === 'General') : task.category === activeTab
  );

  const pendingTasks = filteredTasks.filter(task => !task.completed);
  const completedTasks = filteredTasks.filter(task => task.completed);

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
              <Link to="/dashboard" className="btn btn-secondary">
                ← Back
              </Link>
              <h1 className="header-title">Task List</h1>
            </div>
            <div className="header-actions">
              <Link to="/" className="btn btn-secondary">
                🏠 Home
              </Link>
              <Link to="/add-task" className="btn btn-primary">
                ➕ Add Task
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="container" style={{padding: '12px 20px 0 20px'}}>
        <div className="category-tabs" style={{display: 'flex', gap: '12px', marginBottom: 24}}>
          {categoryTabs.map(tab => (
            <button
              key={tab.value}
              className={`tab-btn${activeTab === tab.value ? ' active' : ''}`}
              onClick={() => setActiveTab(tab.value)}
              style={{
                padding: '8px 18px',
                borderRadius: 20,
                border: 'none',
                background: activeTab === tab.value ? '#4f46e5' : '#f3f4f6',
                color: activeTab === tab.value ? '#fff' : '#222',
                fontWeight: 600,
                fontSize: 16,
                boxShadow: activeTab === tab.value ? '0 2px 8px #4f46e540' : 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8
              }}
            >
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="container" style={{padding: '0 20px 24px 20px'}}>
        <div className="card">
          {/* Pending Tasks */}
          <h2 style={{margin: '16px 0 8px 0', color: '#4f46e5'}}>Pending Tasks</h2>
          {pendingTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🕒</div>
              <p className="empty-title">No pending tasks</p>
            </div>
          ) : (
            <table className="task-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Task</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingTasks.map(task => (
                  <tr key={task._id || task.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleTaskToggle(task._id || task.id)}
                        className="task-checkbox"
                      />
                    </td>
                    <td>
                      <h3 className={`task-title ${task.completed ? 'completed' : ''}`}>{task.title}</h3>
                      {task.description && (
                        <p style={{color: '#6b7280', fontSize: '0.9rem', marginTop: '4px'}}>{task.description}</p>
                      )}
                    </td>
                    <td>
                      <span className={`task-category ${getCategoryClass(task.category)}`}>{task.category}</span>
                    </td>
                    <td>
                      <span className={`task-category ${getPriorityClass(task.priority)}`}>{task.priority}</span>
                    </td>
                    <td>
                      <span className="task-date">{task.date}</span><br />
                      <span className="task-time">{task.time}</span>
                    </td>
                    <td>
                      <div className="task-actions">
                        <Link to={`/edit-task/${task._id || task.id}`} className="task-action" title="Edit Task">✏️</Link>
                        <button onClick={() => handleTaskDelete(task._id || task.id)} className="task-action danger" title="Delete Task">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Completed Tasks */}
          <h2 style={{margin: '32px 0 8px 0', color: '#059669'}}>Completed Tasks</h2>
          {completedTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">✅</div>
              <p className="empty-title">No completed tasks</p>
            </div>
          ) : (
            <table className="task-table completed">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Task</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {completedTasks.map(task => (
                  <tr key={task._id || task.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => handleTaskToggle(task._id || task.id)}
                        className="task-checkbox"
                      />
                    </td>
                    <td>
                      <h3 className={`task-title ${task.completed ? 'completed' : ''}`}>{task.title}</h3>
                      {task.description && (
                        <p style={{color: '#6b7280', fontSize: '0.9rem', marginTop: '4px'}}>{task.description}</p>
                      )}
                    </td>
                    <td>
                      <span className={`task-category ${getCategoryClass(task.category)}`}>{task.category}</span>
                    </td>
                    <td>
                      <span className={`task-category ${getPriorityClass(task.priority)}`}>{task.priority}</span>
                    </td>
                    <td>
                      <span className="task-date">{task.date}</span><br />
                      <span className="task-time">{task.time}</span>
                    </td>
                    <td>
                      <div className="task-actions">
                        <Link to={`/edit-task/${task._id || task.id}`} className="task-action" title="Edit Task">✏️</Link>
                        <button onClick={() => handleTaskDelete(task._id || task.id)} className="task-action danger" title="Delete Task">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default TasksScreen;