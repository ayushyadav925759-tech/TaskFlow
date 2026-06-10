import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../api/axiosInstance';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const Dashboard = () => {
  const { data: projectsData, isLoading: isLoadingProjects } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/projects');
      return res.data.data;
    }
  });

  if (isLoadingProjects) {
    return (
      <div className="flex justify-center items-center h-full">
        <LoadingSpinner size={32} />
      </div>
    );
  }

  const projects = projectsData || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-text">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-gradient-to-br from-primary to-primary-light text-white">
          <h3 className="text-lg font-medium opacity-90">Total Projects</h3>
          <p className="text-4xl font-bold mt-2">{projects.length}</p>
        </div>
        {/* Placeholder for more widgets */}
      </div>

      <h2 className="text-xl font-semibold text-text mt-8 mb-4">Your Projects</h2>
      {projects.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-text-muted mb-4">You don't have any projects yet.</p>
          <Link to="/projects" className="btn-primary px-4 py-2 rounded-md">
            View Projects
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.slice(0, 6).map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`} className="block group">
              <div className="card h-full border border-transparent group-hover:border-primary-light transition-colors duration-200">
                <h3 className="text-lg font-semibold text-text group-hover:text-primary transition-colors">
                  {project.name}
                </h3>
                <p className="text-text-muted text-sm mt-2 line-clamp-2">
                  {project.description || 'No description provided.'}
                </p>
                <div className="mt-4 text-xs text-text-muted">
                  Created {new Date(project.created_at).toLocaleDateString()}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
