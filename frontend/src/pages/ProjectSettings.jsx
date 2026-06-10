import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { Trash2, UserPlus, Shield, User } from 'lucide-react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const ProjectSettings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState('member');

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const res = await api.get(`/projects/${id}`);
      return res.data.data;
    }
  });

  const [projectData, setProjectData] = useState({ name: '', description: '' });

  // Update local state when project data loads
  React.useEffect(() => {
    if (project) {
      setProjectData({ name: project.name, description: project.description });
    }
  }, [project]);

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const res = await api.put(`/projects/${id}`, data);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Project updated');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Update failed');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
      navigate('/projects');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Delete failed');
    }
  });

  const addMemberMutation = useMutation({
    mutationFn: async (data) => {
      await api.post(`/projects/${id}/members`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      setShowAddMember(false);
      setNewMemberEmail('');
      setNewMemberRole('member');
      toast.success('Member added');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Failed to add member');
    }
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (userId) => {
      await api.delete(`/projects/${id}/members/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      toast.success('Member removed');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Failed to remove member');
    }
  });

  if (isLoading) return <div className="flex justify-center p-8"><LoadingSpinner /></div>;
  if (!project) return <div>Project not found</div>;

  const currentMember = project.members.find(m => m.id === currentUser.id);
  const isAdmin = currentMember?.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-text mb-2">Project Settings</h1>
        <p className="text-text-muted">Manage your project details and team members.</p>
      </div>

      <div className="card space-y-6">
        <h2 className="text-xl font-semibold">General Information</h2>
        <div className="space-y-4">
          <Input
            label="Project Name"
            value={projectData.name}
            onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
            disabled={!isAdmin}
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-text mb-1">Description</label>
            <textarea
              className="input-field block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
              rows={3}
              value={projectData.description}
              onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
              disabled={!isAdmin}
            />
          </div>
          {isAdmin && (
            <Button
              onClick={() => updateMutation.mutate(projectData)}
              isLoading={updateMutation.isPending}
            >
              Save Changes
            </Button>
          )}
        </div>
      </div>

      <div className="card space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Team Members</h2>
          {isAdmin && (
            <Button size="sm" onClick={() => setShowAddMember(!showAddMember)}>
              <UserPlus className="h-4 w-4 mr-2" /> Add Member
            </Button>
          )}
        </div>

        {showAddMember && (
          <div className="bg-gray-50 p-4 rounded-md border border-gray-200 flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1 w-full">
              <Input
                label="Email Address"
                type="email"
                value={newMemberEmail}
                onChange={(e) => setNewMemberEmail(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <label className="block text-sm font-medium text-text mb-1">Role</label>
              <select
                className="input-field py-2 px-3 border border-gray-300 bg-white rounded-md w-full"
                value={newMemberRole}
                onChange={(e) => setNewMemberRole(e.target.value)}
              >
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <Button
              onClick={() => addMemberMutation.mutate({ email: newMemberEmail, role: newMemberRole })}
              isLoading={addMemberMutation.isPending}
              disabled={!newMemberEmail}
            >
              Add
            </Button>
          </div>
        )}

        <div className="divide-y divide-gray-200 border border-gray-200 rounded-md">
          {project.members.map((member) => (
            <div key={member.id} className="flex items-center justify-between p-4 bg-white">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-full bg-primary-light/20 flex items-center justify-center text-primary font-semibold">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-text">{member.name}</p>
                  <p className="text-xs text-text-muted">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  member.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  {member.role === 'admin' ? <Shield className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
                  {member.role}
                </span>
                
                {isAdmin && member.id !== currentUser.id && (
                  <button
                    onClick={() => {
                      if (window.confirm('Remove this member?')) {
                        removeMemberMutation.mutate(member.id);
                      }
                    }}
                    className="text-gray-400 hover:text-danger transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {isAdmin && (
        <div className="card border border-red-200 bg-red-50">
          <h2 className="text-xl font-semibold text-danger mb-2">Danger Zone</h2>
          <p className="text-sm text-red-700 mb-4">
            Once you delete a project, there is no going back. Please be certain.
          </p>
          <Button
            variant="danger"
            onClick={() => {
              if (window.confirm('Are you absolutely sure you want to delete this project?')) {
                deleteMutation.mutate();
              }
            }}
            isLoading={deleteMutation.isPending}
          >
            Delete Project
          </Button>
        </div>
      )}
    </div>
  );
};

export default ProjectSettings;
