import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

const categoryOptions = [
  { value: 'Personal', label: 'Personal', icon: '🌱', color: '#CAE4DB' },
  { value: 'Work', label: 'Work', icon: '💼', color: '#00303F' },
  { value: 'Education', label: 'Education', icon: '🎓', color: '#A9D196' },
  { value: 'Health', label: 'Health', icon: '💪', color: '#DCAF1C' }
];

const priorityOptions = [
  { value: 'Low', label: 'Low Priority', icon: '🟢', color: '#A7D0C4' },
  { value: 'Medium', label: 'Medium Priority', icon: '🟡', color: '#DCAF1C' },
  { value: 'High', label: 'High Priority', icon: '🔴', color: '#D63384' }
];

const EditTaskScreen = ({ tasks, onUpdateTask }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    category: 'Personal',
    priority: 'Medium',
    date: new Date().toISOString().split('T')[0],
    time: '09:00', // Added default time
    completed: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [taskFound, setTaskFound] = useState(true);

  useEffect(() => {
    const task = tasks.find(t => t._id === id);
    if (task) {
      setTaskData({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'Personal',
        priority: task.priority || 'medium',
        date: task.date || new Date().toISOString().split('T')[0],
        completed: task.completed || false
      });
    } else {
      setTaskFound(false);
    }
  }, [id, tasks]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setTaskData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
    if (error) setError('');
    
    // Check if the selected date/time combination is in the past
    if (name === 'date' || name === 'time') {
      const newTaskData = { ...taskData, [name]: value };
      const selectedDateTime = new Date(`${newTaskData.date}T${newTaskData.time}`);
      const now = new Date();
      
      if (selectedDateTime < now) {
        setError('Selected time is in the past. Please choose a future date and time.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!taskData.title.trim()) {
      setError('Task title is required');
      return;
    }

    // Validate that the selected date and time is not in the past
    const selectedDateTime = new Date(`${taskData.date}T${taskData.time}`);
    const now = new Date();
    
    if (selectedDateTime < now) {
      setError('Cannot schedule tasks in the past. Please select a future date and time.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await onUpdateTask(id, taskData);
      navigate('/dashboard');
    } catch (error) {
      setError(error.message || 'Failed to update task. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!taskFound) {
    return (
      <div className="task-form-container">
        <div className="task-form-card fade-in">
          <div className="error-state">
            <div className="error-icon-large">❌</div>
            <h2>Task Not Found</h2>
            <p>The task you're looking for doesn't exist or has been deleted.</p>
            <Link to="/dashboard" className="btn btn-primary">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="task-form-container">
      <div className="task-form-card fade-in">
        {/* Header */}
        <div className="form-header">
          <Link to="/dashboard" className="back-button">
            <span className="back-arrow">←</span>
            <span>Back to Dashboard</span>
          </Link>
          
          <div className="form-title">
            <h1>Edit Task</h1>
            <p>Update your task details and keep everything organized</p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="task-form">
          {/* Task Status */}
          <div className="form-group">
            <div className="task-status-toggle">
              <label className="status-label">
                <input
                  type="checkbox"
                  name="completed"
                  checked={taskData.completed}
                  onChange={handleInputChange}
                  disabled={isLoading}
                />
                <span className="status-indicator">
                  {taskData.completed ? '✅' : '⭕'}
                </span>
                <span className="status-text">
                  {taskData.completed ? 'Task Completed' : 'Mark as Complete'}
                </span>
              </label>
            </div>
          </div>

          {/* Task Title */}
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📝</span>
              Task Title *
            </label>
            <input
              type="text"
              name="title"
              value={taskData.title}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your task title..."
              required
              disabled={isLoading}
              maxLength="100"
            />
            <div className="input-hint">
              {100 - taskData.title.length} characters remaining
            </div>
          </div>

          {/* Task Description */}
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📄</span>
              Description
            </label>
            <textarea
              name="description"
              value={taskData.description}
              onChange={handleInputChange}
              className="form-textarea"
              placeholder="Add details about your task (optional)..."
              disabled={isLoading}
              maxLength="500"
              rows="4"
            />
            <div className="input-hint">
              {500 - (taskData.description?.length || 0)} characters remaining
            </div>
          </div>

          {/* Category Selection */}
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">🏷️</span>
              Category
            </label>
            <div className="category-grid">
              {categoryOptions.map(option => (
                <button
                  key={option.value}
                  type="button"
                  className={`category-option ${taskData.category === option.value ? 'selected' : ''}`}
                  onClick={() => setTaskData(prev => ({ ...prev, category: option.value }))}
                  disabled={isLoading}
                  style={{ '--category-color': option.color }}
                >
                  <span className="option-icon">{option.icon}</span>
                  <span className="option-label">{option.label}</span>
                  {taskData.category === option.value && (
                    <span className="selected-indicator">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Priority Selection */}
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">⚡</span>
              Priority Level
            </label>
            <div className="priority-options">
              {priorityOptions.map(option => (
                <label
                  key={option.value}
                  className={`priority-option ${taskData.priority === option.value ? 'selected' : ''}`}
                  style={{ '--priority-color': option.color }}
                >
                  <input
                    type="radio"
                    name="priority"
                    value={option.value}
                    checked={taskData.priority === option.value}
                    onChange={handleInputChange}
                    disabled={isLoading}
                  />
                  <span className="option-icon">{option.icon}</span>
                  <span className="option-label">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Date & Time Selection */}
          <div className="form-group">
            <label className="form-label">
              <span className="label-icon">📅</span>
              Due Date & Time
            </label>
            <div className="date-time-wrapper">
              <div className="date-input-wrapper">
                <input
                  type="date"
                  name="date"
                  value={taskData.date}
                  onChange={handleInputChange}
                  className="form-input date-input"
                  required
                  disabled={isLoading}
                />
              </div>
              <div className="time-input-wrapper">
                <input
                  type="time"
                  name="time"
                  value={taskData.time}
                  onChange={handleInputChange}
                  className="form-input time-input"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="form-actions">
            <Link 
              to="/dashboard" 
              className="btn btn-secondary btn-large"
              style={{ marginRight: '12px' }}
            >
              Cancel
            </Link>
            <button
              type="submit"
              className={`btn btn-primary btn-large ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="loading-spinner small"></span>
                  Updating Task...
                </>
              ) : (
                <>
                  <span>💾</span>
                  Update Task
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTaskScreen;