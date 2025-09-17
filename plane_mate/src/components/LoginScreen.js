import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';

const LoginScreen = ({ onLogin }) => {
	const [formData, setFormData] = useState({ email: '', password: '' });
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState('');
	const navigate = useNavigate();

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setFormData(prev => ({ ...prev, [name]: value }));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError('');
		try {
			const response = await authAPI.login(formData);
			localStorage.setItem('token', response.data.token);
			if (onLogin) onLogin(response.data.user);
			navigate('/dashboard');
		} catch (error) {
			setError(error.message || 'Login failed. Please try again.');
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="home-container">
			<div className="home-card fade-in">
				<div className="card-header">
					<h1 className="home-title" style={{fontSize: '2rem', marginBottom: '8px'}}>PlanMate</h1>
					<p style={{color: '#6b7280'}}>Log in to your account</p>
				</div>
				{error && (
					<div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px', borderRadius: '6px', marginBottom: '20px' }}>
						{error}
					</div>
				)}
				<form onSubmit={handleSubmit}>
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
							placeholder="Enter your password"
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
						{isLoading ? 'Logging in...' : 'Log In'}
					</button>
				</form>
				<div style={{textAlign: 'center', marginTop: '24px'}}>
					<span>Don't have an account? </span>
					<Link to="/signup" className="btn btn-link" style={{ textDecoration: 'underline', color: '#2563eb' }}>
						Sign Up
					</Link>
				</div>
			</div>
		</div>
	);
};

export default LoginScreen;
