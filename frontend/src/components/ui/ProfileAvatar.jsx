import React from 'react';

const ProfileAvatar = ({ username, size = 'md', className = '' }) => {
  // Size classes
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-12 h-12 text-sm',
    lg: 'w-24 h-24 text-2xl'
  };

  // Get the first letter of the username
  const initial = username ? username.charAt(0).toUpperCase() : '?';

  return (
    <div 
      className={`${sizeClasses[size]} bg-gray-300 rounded-full flex items-center justify-center text-gray-600 font-bold ${className}`}
    >
      {initial}
    </div>
  );
};

export default ProfileAvatar;
