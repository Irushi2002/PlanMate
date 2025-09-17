import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

const EditTaskScreen = ({ tasks, onUpdateTask }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    category: 'Personal',
    priority: 'Medium',
    date: '',
    time: '09:00'
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const task = tasks.find(t => t.id === parseInt(id));
    if (task) {
      setTaskData({
        title: task.title || '',
        description: task.description || '',
        category: task.category || 'Personal',
        priority: task.priority || 'Medium',
        date: task.date || '',
        time: task.time || '09:00'
      });
    } else {
      // If task not found, redirect to dashboard
      navigate('/dashboard');
    }
    setLoading(false);
  }, [id, tasks, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTaskData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (taskData.title.trim()) {
      onUpdateTask(parseInt(id), taskData);
      navigate('/dashboard');
    }
  };

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="container" style={{padding: '100px 20px', textAlign: 'center'}}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="page-header">
        <div className="container">
          <div className="header-content">
            <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
              <button onClick={handleCancel} className="btn btn-secondary">
                ← Back
              </button>
              <h1 className="header-title">Edit Task</h1>
            </div>
            <div className="header-actions">
              <Link to="/" className="btn btn-secondary">
                🏠 Home
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{padding: '24px 20px'}}>
        <div className="form-container">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Edit Task</h2>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Task Title *</label>
                <input
                  type="text"
                  name="title"
                  value={taskData.title}
                  onChange={handleInputChange}
                  className="form-input"
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  value={taskData.description}
                  onChange={handleInputChange}
                  className="form-textarea"
                  placeholder="Enter task description (optional)"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    value={taskData.category}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    <option value="Personal">Personal</option>
                    <option value="Work">Work</option>
                    <option value="Health">Health</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    name="priority"
                    value={taskData.priority}
                    onChange={handleInputChange}
                    className="form-select"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={taskData.date}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input
                    type="time"
                    name="time"
                    value={taskData.time}
                    onChange={handleInputChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-success"
                >
                  Update Task
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditTaskScreen;