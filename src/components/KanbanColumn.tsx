'use client'
import { Droppable, Draggable } from '@hello-pangea/dnd'
import { Task } from '@/app/dashboard/page'
import TaskCard from '@/components/TaskCard'

interface Props {
  id: string
  title: string
  color: 'yellow' | 'blue' | 'green'
  tasks: Task[]
  onRefresh: () => void
  onEdit: (task: Task) => void
}

const colorConfig = {
  yellow: {
    header: 'bg-yellow-50 border-yellow-200',
    badge: 'bg-yellow-100 text-yellow-700',
    dot: 'bg-yellow-400',
    drop: 'bg-yellow-50/50'
  },
  blue: {
    header: 'bg-blue-50 border-blue-200',
    badge: 'bg-blue-100 text-blue-700',
    dot: 'bg-blue-400',
    drop: 'bg-blue-50/50'
  },
  green: {
    header: 'bg-green-50 border-green-200',
    badge: 'bg-green-100 text-green-700',
    dot: 'bg-green-400',
    drop: 'bg-green-50/50'
  }
}

export default function KanbanColumn({ id, title, color, tasks, onRefresh, onEdit }: Props) {
  const cfg = colorConfig[color]

  return (
    <div className="flex flex-col rounded-2xl border border-gray-200 bg-white overflow-hidden">
      {/* Column Header */}
      <div className={`px-4 py-3 border-b ${cfg.header} flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
          <h2 className="font-semibold text-gray-700 text-sm">{title}</h2>
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.badge}`}>
          {tasks.length}
        </span>
      </div>

      {/* Droppable area */}
      <Droppable droppableId={id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-3 space-y-2 min-h-[400px] transition-colors ${
              snapshot.isDraggingOver ? cfg.drop : ''
            }`}>

            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex flex-col items-center justify-center h-32 text-gray-300">
                <div className="text-3xl mb-2">○</div>
                <p className="text-xs">No tasks here</p>
              </div>
            )}

            {tasks.map((task, index) => (
              <Draggable key={task._id} draggableId={task._id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`transition-shadow ${
                      snapshot.isDragging ? 'shadow-lg rotate-1 scale-105' : ''
                    }`}>
                    <TaskCard
                      task={task}
                      onRefresh={onRefresh}
                      onEdit={onEdit}
                    />
                  </div>
                )}
              </Draggable>
            ))}

            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}