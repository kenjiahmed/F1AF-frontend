import React from 'react';

function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow surface-card ${className}`}>
      {children}
    </div>
  );
}

export default Card;
