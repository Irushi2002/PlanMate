// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';


// const AddTaskScreen = ({ onAddTask }) => {
//   const [taskData, setTaskData] = useState({
//     title: '',
//     description: '',
//     category: 'Personal',
//     priority: 'Medium',
//     date: new Date().toISOString().split('T')[0],
//     time: '09:00'
//   });

//   const navigate = useNavigate();

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setTaskData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (taskData.title.trim()) {
//       onAddTask(taskData);
//       navigate('/dashboard');
//     }
//   };

//   const handleCancel = () => {
//     navigate(-1); // Go back to previous page
//   };

//   return (
//     <div className="dashboard-container">
//       {/* Header */}
//       <div className="page-header">
//         <div className="container">
//           <div className="header-content">
//             <div style={{display: 'flex', alignItems: 'center', gap: '16px'}}>
//               <button onClick={handleCancel} className="btn btn-secondary">
//                 ← Back
//               </button>
//               <h1 className="header-title">Add Task</h1>
//             </div>
//             <div className="header-actions">
//               <Link to="/" className="btn btn-secondary">
//                 🏠 Home
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="container" style={{padding: '24px 20px'}}>
//         <div className="form-container">
//           <div className="card">
//             <div className="card-header">
//               <h2 className="card-title">Create New Task</h2>
//             </div>
            
//             <form onSubmit={handleSubmit}>
//               <div className="form-group">
//                 <label className="form-label">Task Title *</label>
//                 <input
//                   type="text"
//                   name="title"
//                   value={taskData.title}
//                   onChange={handleInputChange}
//                   className="form-input"
//                   placeholder="Enter task title"
//                   required
//                 />
//               </div>

//               <div className="form-group">
//                 <label className="form-label">Description</label>
//                 <textarea
//                   name="description"
//                   value={taskData.description}
//                   onChange={handleInputChange}
//                   className="form-textarea"
//                   placeholder="Enter task description (optional)"
//                 />
//               </div>

//               <div className="form-row">
//                 <div className="form-group">
//                   <label className="form-label">Category</label>
//                   <select
//                     name="category"
//                     value={taskData.category}
//                     onChange={handleInputChange}
//                     className="form-select"
//                   >
//                     <option value="Personal">Personal</option>
//                     <option value="Work">Work</option>
//                     <option value="Health">Health</option>
//                     <option value="Education">Education</option>
//                   </select>
//                 </div>

//                 <div className="form-group">
//                   <label className="form-label">Priority</label>
//                   <select
//                     name="priority"
//                     value={taskData.priority}
//                     onChange={handleInputChange}
//                     className="form-select"
//                   >
//                     <option value="Low">Low</option>
//                     <option value="Medium">Medium</option>
//                     <option value="High">High</option>
//                   </select>
//                 </div>
//               </div>

//               <div className="form-row">
//                 <div className="form-group">
//                   <label className="form-label">Date</label>
//                   <input
//                     type="date"
//                     name="date"
//                     value={taskData.date}
//                     onChange={handleInputChange}
//                     className="form-input"
//                     required
//                   />
//                 </div>

//                 <div className="form-group">
//                   <label className="form-label">Time</label>
//                   <input
//                     type="time"
//                     name="time"
//                     value={taskData.time}
//                     onChange={handleInputChange}
//                     className="form-input"
//                     required
//                   />
//                 </div>
//               </div>

//               <div className="form-actions">
//                 <button
//                   type="button"
//                   onClick={handleCancel}
//                   className="btn btn-secondary"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   className="btn btn-primary"
//                 >
//                   Add Task
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AddTaskScreen;



import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { taskAPI } from '../utils/api'; // Import the API utility

const AddTaskScreen = ({ onAddTask }) => {
  const [taskData, setTaskData] = useState({
    title: '',
    description: '',
    category: 'Personal',
    priority: 'Medium',
    date: new Date().toISOString().split('T')[0],
    time: '09:00'
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setTaskData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (taskData.title.trim()) {
      setIsLoading(true);
      setError('');
      
      try {
        // Make API call to create task
        const response = await taskAPI.createTask(taskData);
        console.log('Task created successfully:', response);
        
        // Call the parent's onAddTask if provided (for local state update)
        if (onAddTask) {
          onAddTask(response.data.task);
        }
        
        navigate('/dashboard');
      } catch (error) {
        console.error('Error creating task:', error);
        setError(error.message || 'Failed to create task. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleCancel = () => {
    navigate(-1); // Go back to previous page
  };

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
              <h1 className="header-title">Add Task</h1>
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
              <h2 className="card-title">Create New Task</h2>
            </div>
            
            {error && (
              <div style={{
                background: '#fef2f2',
                border: '1px solid #fecaca',
                color: '#dc2626',
                padding: '12px',
                borderRadius: '6px',
                marginBottom: '20px'
              }}>
                {error}
              </div>
            )}
            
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
                  disabled={isLoading}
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
                  disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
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
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="btn btn-secondary"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating...' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTaskScreen;