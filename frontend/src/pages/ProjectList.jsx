import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/axiosInstance';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ProjectList = () => {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/projects');
      return res.data.data;
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.post('/projects', data);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setIsCreating(false);
      setNewProject({ name: '', description: '' });
      toast.success('Project created!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Failed to create project');
    }
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newProject.name) return;
    createMutation.mutate(newProject);
  };

  if (isLoading) return <div className="flex justify-center p-8"><LoadingSpinner /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-text">Projects</h1>
        <Button onClick={() => setIsCreating(!isCreating)}>
          <Plus className="h-4 w-4 mr-2" />
          New Project
        </Button>
      </div>

      {isCreating && (
        <div className="card">
          <h3 className="text-lg font-medium mb-4">Create New Project</h3>
          <form onSubmit={handleCreate} className="space-y-4">
            <Input
              label="Project Name"
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              required
            />
            <div className="w-full">
              <label className="block text-sm font-medium text-text mb-1">Description</label>
              <textarea
                className="input-field block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
                rows={3}
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="ghost" onClick={() => setIsCreating(false)} type="button">
                Cancel
              </Button>
              <Button type="submit" isLoading={createMutation.isPending}>
                Create
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects?.map((project) => (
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
    </div>
  );
};

export default ProjectList;
