import React from 'react';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

const TopBar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-card border-b border-gray-200 h-16 flex items-center justify-between px-4 md:px-6 z-10">
      <div className="flex items-center md:hidden">
        {/* Mobile menu button could go here */}
        <span className="text-xl font-bold text-primary ml-2">TaskFlow</span>
      </div>
      <div className="hidden md:block">
        {/* Empty space for alignment */}
      </div>
      <div className="flex items-center space-x-4">
        <span className="text-sm font-medium text-text">{user?.name}</span>
        <Button variant="ghost" size="sm" onClick={logout} className="flex items-center">
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </header>
  );
};

export default TopBar;
