import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Heart, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Sidebar({ links, role }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const roleColors = {
    PATIENT: 'from-blue-600 to-blue-800',
    DOCTOR: 'from-emerald-600 to-teal-800',
    RECEPTIONIST: 'from-purple-600 to-indigo-800',
  };

  return (
    <div className="h-full flex flex-col">
      {/* Logo */}
      <div className={`bg-gradient-to-br ${roleColors[role] || 'from-blue-600 to-blue-800'} p-6`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-white text-lg">MediQueue</span>
        </div>
        <div className="bg-white/10 rounded-2xl p-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-lg mb-3">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <p className="text-white font-semibold text-sm leading-tight">{user?.name}</p>
          <p className="text-white/60 text-xs mt-0.5">{user?.role?.replace('_', ' ')}</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1">
          {links.map(link => (
            <NavLink key={link.path} to={link.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <span className="text-lg">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-100">
        <button onClick={handleLogout}
          className="sidebar-link w-full text-red-500 hover:bg-red-50 hover:text-red-600">
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}