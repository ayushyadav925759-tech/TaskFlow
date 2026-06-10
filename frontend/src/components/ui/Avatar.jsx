import React from 'react';

const Avatar = ({ name, url, size = 'md', className = '' }) => {
  const sizes = {
    sm: 'h-6 w-6 text-xs',
    md: 'h-8 w-8 text-sm',
    lg: 'h-10 w-10 text-base',
  };

  if (url) {
    return (
      <img
        src={url}
        alt={name}
        className={`rounded-full object-cover ${sizes[size]} ${className}`}
      />
    );
  }

  const initials = name
    ? name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : '?';

  return (
    <div
      className={`rounded-full flex items-center justify-center bg-primary-light text-white font-medium ${sizes[size]} ${className}`}
      title={name}
    >
      {initials}
    </div>
  );
};

export default Avatar;
