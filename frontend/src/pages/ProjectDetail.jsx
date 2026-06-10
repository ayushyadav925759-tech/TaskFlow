import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Settings } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../api/axiosInstance';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import KanbanBoard from '../components/kanban/KanbanBoard';
import TaskModal from '../components/modals/TaskModal';

const ProjectDetail = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');

  const { data: project, isLoading: isProjectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: async () => {
      const res = await api.get(`/projects/${id}`);
      return res.data.data;
    }
  });

  const { data: tasks, isLoading: isTasksLoading } = useQuery({
    queryKey: ['tasks', id],
    queryFn: async () => {
      const res = await api.get(`/projects/${id}/tasks`);
      return res.data.data;
    }
  });

  const updateTaskStatusMutation = useMutation({
    mutationFn: async ({ taskId, newStatus }) => {
      await api.put(`/projects/${id}/tasks/${taskId}`, { status: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
    },
    onError: (err) => {
      toast.error('Failed to move task');
      queryClient.invalidateQueries({ queryKey: ['tasks', id] }); // Revert optimistic update
    }
  });

  const saveTaskMutation = useMutation({
    mutationFn: async (taskData) => {
      if (editingTask) {
        return api.put(`/projects/${id}/tasks/${editingTask.id}`, taskData);
      } else {
        return api.post(`/projects/${id}/tasks`, { ...taskData, status: defaultStatus });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
      setModalOpen(false);
      setEditingTask(null);
      toast.success(editingTask ? 'Task updated' : 'Task created');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Failed to save task');
    }
  });

  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId) => {
      await api.delete(`/projects/${id}/tasks/${taskId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
      toast.success('Task deleted');
    },
    onError: (err) => {
      toast.error(err.response?.data?.error?.message || 'Failed to delete task');
    }
  });

  const handleTaskMove = (taskId, newStatus) => {
    updateTaskStatusMutation.mutate({ taskId, newStatus });
  };

  const handleOpenAddTask = (columnId) => {
    setDefaultStatus(columnId || 'todo');
    setEditingTask(null);
    setModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDeleteTask = (task) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(task.id);
    }
  };

  const handleSaveTask = (data) => {
    const formattedData = {
      ...data,
      assigned_to: data.assigned_to || null,
      due_date: data.due_date || null
    };
    saveTaskMutation.mutate(formattedData);
  };

  if (isProjectLoading || isTasksLoading) {
    return <div className="flex justify-center p-8"><LoadingSpinner /></div>;
  }

  if (!project) return <div>Project not found</div>;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex justify-between items-start mb-6 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text mb-1">{project.name}</h1>
          <p className="text-sm text-text-muted max-w-2xl">{project.description}</p>
        </div>
        <Link 
          to={`/projects/${id}/settings`}
          className="p-2 text-text-muted hover:text-primary hover:bg-primary-light/10 rounded-md transition-colors"
          title="Project Settings"
        >
          <Settings className="w-5 h-5" />
        </Link>
      </div>

      <div className="flex-1 overflow-hidden">
        <KanbanBoard
          tasks={tasks || []}
          onTaskMove={handleTaskMove}
          onAddTask={handleOpenAddTask}
          onEditTask={handleEditTask}
          onDeleteTask={handleDeleteTask}
        />
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSaveTask}
        isSubmitting={saveTaskMutation.isPending}
        task={editingTask}
        members={project.members}
      />
    </div>
  );
};

export default ProjectDetail;
