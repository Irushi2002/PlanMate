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

        {/* App Title */}
        <h1 className="home-title">PlanMate</h1>
        
        {/* Main Content */}
        <div>
          <h2 className="home-subtitle">From Chaos to Clarity</h2>
          {/* <h2 className="home-subtitle">Planning</h2> */}
          <p className="home-description">
            Designed for simplicity, build for busy lives.PlanMate helps you focus, stay organized, and feel in control every day.
          </p>
        </div>

        {/* Get Started Button */}
        <Link to="/signup" className="btn btn-warning" style={{width: '100%', justifyContent: 'center', textDecoration: 'none'}}>
          Get Started
        </Link>

        {/* Character illustration - simplified */}
        <div style={{
          position: 'absolute',
          bottom: '-16px',
          right: '-16px',
          width: '64px',
          height: '80px',
          background: 'rgba(147, 197, 253, 0.3)',
          borderRadius: '50%'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '8px',
          right: '32px',
          width: '32px',
          height: '40px',
          background: 'rgba(253, 186, 116, 0.5)',
          borderRadius: '50%'
        }}></div>
      </div>
    </div>
  );
};

export default HomeScreen;