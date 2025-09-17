// import React, { useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';

// const SignUpScreen = ({ onSignUp }) => {
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: ''
//   });
//   const navigate = useNavigate();

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({
//       ...prev,
//       [name]: value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     if (formData.name && formData.email && formData.password) {
//       onSignUp({
//         name: formData.name,
//         email: formData.email
//       });
//       navigate('/dashboard');
//     }
//   };

//   return (
//     <div className="home-container">
//       <div className="home-card fade-in">
//         <div className="card-header">
//           <h1 className="home-title" style={{fontSize: '2rem', marginBottom: '8px'}}>PlanMate</h1>
//           <p style={{color: '#6b7280'}}>Create your account</p>
//         </div>
        
//         <form onSubmit={handleSubmit}>
//           <div className="form-group">
//             <label className="form-label">Name</label>
//             <input 
//               type="text" 
//               name="name"
//               value={formData.name}
//               onChange={handleInputChange}
//               className="form-input"
//               placeholder="Enter your name"
//               required
//             />
//           </div>
          
//           <div className="form-group">
//             <label className="form-label">Email</label>
//             <input 
//               type="email" 
//               name="email"
//               value={formData.email}
//               onChange={handleInputChange}
//               className="form-input"
//               placeholder="Enter your email"
//               required
//             />
//           </div>
          
//           <div className="form-group">
//             <label className="form-label">Password</label>
//             <input 
//               type="password" 
//               name="password"
//               value={formData.password}
//               onChange={handleInputChange}
//               className="form-input"
//               placeholder="Create password"
//               required
//             />
//           </div>
          
//           <button 
//             type="submit"
//             className="btn btn-success"
//             style={{width: '100%', justifyContent: 'center', marginTop: '24px'}}
//           >
//             Sign Up
//           </button>
//         </form>

//         {/* Character illustration */}
//         <div style={{
//           position: 'absolute',
//           bottom: '-12px',
//           right: '-12px',
//           width: '48px',
//           height: '64px',
//           background: 'rgba(134, 239, 172, 0.4)',
//           borderRadius: '50%'
//         }}></div>
//         <div style={{
//           position: 'absolute',
//           bottom: '16px',
//           right: '40px',
//           width: '24px',
//           height: '32px',
//           background: 'rgba(251, 191, 36, 0.6)',
//           borderRadius: '50%'
//         }}></div>
        
//         <div style={{textAlign: 'center', marginTop: '24px'}}>
//           <Link 
//             to="/"
//             className="btn btn-secondary"
//             style={{textDecoration: 'none'}}
//           >
//             ← Back to Home
//           </Link>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default SignUpScreen;


import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../utils/api'; // Import the API utility

const SignUpScreen = ({ onSignUp }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.name && formData.email && formData.password) {
      setIsLoading(true);
      setError('');

      try {
        // Make API call to register user
        const response = await authAPI.register(formData);
        console.log('User registered successfully:', response);

        // Save the token to localStorage
        localStorage.setItem('token', response.data.token);

        // Call the parent's onSignUp if provided (for local state update)
        if (onSignUp) {
          onSignUp(response.data.user);
        }

        navigate('/dashboard');
      } catch (error) {
        console.error('Error registering user:', error);
        setError(error.message || 'Registration failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="home-container">
      <div className="home-card fade-in">
        <div className="card-header">
          <h1 className="home-title" style={{fontSize: '2rem', marginBottom: '8px'}}>PlanMate</h1>
          <p style={{color: '#6b7280'}}>Create your account</p>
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
            <label className="form-label">Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your name"
              required
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your email"
              required
              disabled={isLoading}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Create password"
              required
              disabled={isLoading}
            />
          </div>
          
          <button
            type="submit"
            className="btn btn-success"
            style={{width: '100%', justifyContent: 'center', marginTop: '24px'}}
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        {/* Character illustration */}
        <div style={{
          position: 'absolute',
          bottom: '-12px',
          right: '-12px',
          width: '48px',
          height: '64px',
          background: 'rgba(134, 239, 172, 0.4)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '16px',
          right: '40px',
          width: '24px',
          height: '32px',
          background: 'rgba(251, 191, 36, 0.6)',
          borderRadius: '50%'
        }}></div>
        
        <div style={{textAlign: 'center', marginTop: '24px'}}>
          <div style={{ marginBottom: '12px' }}>
            <span>Already have an account? </span>
            <Link to="/login" className="btn btn-link" style={{ textDecoration: 'underline', color: '#2563eb' }}>
              Log in
            </Link>
          </div>
          <Link
            to="/"
            className="btn btn-secondary"
            style={{textDecoration: 'none'}}
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SignUpScreen;