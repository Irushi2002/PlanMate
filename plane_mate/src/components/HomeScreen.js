import React from 'react';
import { Link } from 'react-router-dom';

const HomeScreen = () => {
  return (
    <div className="home-container">
      <div className="home-card fade-in">
        {/* Navigation dots */}
        <div className="home-dots">
          <div className="dot active"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </div>

        {/* App Logo & Title */}
        <div className="home-header">
          {/* Logo Placeholder - You can replace this with your actual logo */}
          <div className="logo-container">
            {/* <div className="logo-placeholder">
              <span className="logo-icon">🌅</span>
            </div> */}
            <img 
                src="/PlanMate.png" 
                alt="PlanMate Logo" 
                className="logo-image"
            />
          </div>
          
          <h1 className="home-title">
            <span className="title-gradient">Plan</span>Mate
          </h1>
          <div className="title-underline"></div>
        </div>

        {/* Main Content */}
        <div className="home-content">
          <h2 className="home-subtitle">From Chaos to Clarity</h2>
          <p className="home-description">
            Designed for simplicity, built for busy lives. PlanMate helps you focus, 
            stay organized, and feel accomplished every day.
          </p>
          
          {/* Features */}
          <div className="home-features">
            <div className="feature-item">
              <span className="feature-icon">🌱</span>
              <span>Grow Daily</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <span>Stay Focused</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✨</span>
              <span>Feel Accomplished</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="home-actions">
          <Link 
            to="/signup" 
            className="btn btn-primary btn-large"
          >
            {/* <span>🚀</span> */}
            Start Your Journey
          </Link>
          <Link 
            to="/login" 
            className="btn btn-secondary btn-large"
          >
            {/* <span>🔐</span> */}
            Login
          </Link>
        </div>

        {/* Decorative elements */}
        <div className="home-decoration">
          <div className="decoration-circle circle-1"></div>
          <div className="decoration-circle circle-2"></div>
          <div className="decoration-circle circle-3"></div>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;