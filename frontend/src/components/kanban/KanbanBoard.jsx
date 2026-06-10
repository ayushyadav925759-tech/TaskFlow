import React, { useState, useEffect } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';

const COLUMNS = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done'
};

const KanbanBoard = ({ tasks, onTaskMove, onAddTask, onEditTask, onDeleteTask }) => {
  const [columns, setColumns] = useState({});

  useEffect(() => {
    // Group tasks by status
    const grouped = {
      todo: [],
      in_progress: [],
      done: []
    };
    
    tasks.forEach(task => {
      if (grouped[task.status]) {
        grouped[task.status].push(task);
      } else {
        grouped.todo.push(task); // fallback
      }
    });

    setColumns(grouped);
  }, [tasks]);

  const handleDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const startCol = source.droppableId;
    const endCol = destination.droppableId;
    
    // Optimistic update
    const newColumns = { ...columns };
    const taskObj = newColumns[startCol].find(t => t.id === draggableId);
    
    newColumns[startCol].splice(source.index, 1);
    
    // Create a new task object with the new status if moving between columns
    const newTaskObj = { ...taskObj, status: endCol };
    newColumns[endCol].splice(destination.index, 0, newTaskObj);
    
    setColumns(newColumns);

    // Call API if column changed
    if (startCol !== endCol) {
      onTaskMove(draggableId, endCol);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex h-full gap-6 overflow-x-auto pb-4">
        {Object.entries(COLUMNS).map(([columnId, title]) => (
          <KanbanColumn
            key={columnId}
            columnId={columnId}
            title={title}
            tasks={columns[columnId] || []}
            onAddTask={onAddTask}
            onEditTask={onEditTask}
            onDeleteTask={onDeleteTask}
          />
        ))}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
