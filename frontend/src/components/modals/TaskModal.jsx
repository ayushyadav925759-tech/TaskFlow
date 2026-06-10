import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  assigned_to: z.string().uuid().optional().or(z.literal('')),
  due_date: z.string().optional().or(z.literal('')),
});

const TaskModal = ({ isOpen, onClose, onSubmit, isSubmitting, task = null, members = [] }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      assigned_to: '',
      due_date: ''
    }
  });

  useEffect(() => {
    if (isOpen) {
      if (task) {
        reset({
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          assigned_to: task.assigned_to || '',
          due_date: task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : ''
        });
      } else {
        reset({
          title: '',
          description: '',
          priority: 'medium',
          assigned_to: '',
          due_date: ''
        });
      }
    }
  }, [isOpen, task, reset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-text">
            {task ? 'Edit Task' : 'Create Task'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <Input
            label="Task Title"
            {...register('title')}
            error={errors.title?.message}
          />

          <div className="w-full">
            <label className="block text-sm font-medium text-text mb-1">Description</label>
            <textarea
              className="input-field block w-full rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm p-2 border"
              rows={3}
              {...register('description')}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text mb-1">Priority</label>
              <select
                className="input-field py-2 px-3 border border-gray-300 bg-white rounded-md w-full"
                {...register('priority')}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text mb-1">Assignee</label>
              <select
                className="input-field py-2 px-3 border border-gray-300 bg-white rounded-md w-full"
                {...register('assigned_to')}
              >
                <option value="">Unassigned</option>
                {members.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text mb-1">Due Date</label>
            <input
              type="date"
              className="input-field py-2 px-3 border border-gray-300 bg-white rounded-md w-full"
              {...register('due_date')}
            />
          </div>

          <div className="flex justify-end space-x-3 mt-8">
            <Button variant="ghost" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button type="submit" isLoading={isSubmitting}>
              {task ? 'Save Changes' : 'Create Task'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
