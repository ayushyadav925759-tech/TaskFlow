import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Calendar, MoreVertical, Edit2, Trash2 } from 'lucide-react';
import Badge from '../ui/Badge';
import Avatar from '../ui/Avatar';

const TaskCard = ({ task, index, onEdit, onDelete }) => {
  const isOverdue = task.due_date && new Date(task.due_date) < new Date();

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white p-4 rounded-lg shadow-sm border border-gray-100 group relative
            ${snapshot.isDragging ? 'shadow-lg ring-2 ring-primary ring-opacity-50' : 'hover:shadow-md'}
            transition-all duration-200 mb-3`}
        >
          <div className="flex justify-between items-start mb-2">
            <h4 className="text-sm font-medium text-text leading-snug">{task.title}</h4>
            
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1 ml-2">
              <button onClick={() => onEdit(task)} className="p-1 text-gray-400 hover:text-primary rounded">
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => onDelete(task)} className="p-1 text-gray-400 hover:text-danger rounded">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 mb-3">
            <Badge variant={task.priority}>{task.priority}</Badge>
            {task.due_date && (
              <div className={`flex items-center text-xs ${isOverdue ? 'text-danger font-medium' : 'text-text-muted'}`}>
                <Calendar className="w-3 h-3 mr-1" />
                {new Date(task.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </div>
            )}
          </div>
          
          <div className="flex justify-end mt-2">
            {task.assigned_to ? (
              <Avatar name={task.assignee_name} size="sm" />
            ) : (
              <div className="w-6 h-6 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400" title="Unassigned">
                <span className="text-[10px]">+</span>
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
