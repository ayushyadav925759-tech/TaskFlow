import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';

const KanbanColumn = ({ columnId, title, tasks, onAddTask, onEditTask, onDeleteTask }) => {
  return (
    <div className="flex flex-col bg-slate-100 rounded-xl flex-1 min-w-[280px] max-w-sm h-full">
      <div className="p-3 flex items-center justify-between border-b border-slate-200/60">
        <div className="flex items-center space-x-2">
          <h3 className="font-semibold text-text">{title}</h3>
          <span className="bg-slate-200 text-slate-600 text-xs font-medium px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button 
          onClick={() => onAddTask(columnId)}
          className="p-1 hover:bg-slate-200 rounded text-slate-500 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      
      <Droppable droppableId={columnId}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-3 min-h-[150px] overflow-y-auto transition-colors duration-200
              ${snapshot.isDraggingOver ? 'bg-slate-200/50' : ''}`}
          >
            {tasks.map((task, index) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                index={index} 
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default KanbanColumn;
