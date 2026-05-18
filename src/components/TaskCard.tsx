'use client'
import { Task } from '@/app/dashboard/page'
import { format } from 'date-fns'

interface Props {
  task: Task
  onRefresh: () => void
  onEdit: (task: Task) => void
}

const priorityConfig = {
  low:    { label: 'Low',    classes: 'bg-green-100 text-green-700' },
  medium: { label: 'Medium', classes: 'bg-yellow-100 text-yellow-700' },
  high:   { label: 'High',   classes: 'bg-red-100 text-red-700' }
}

export default function TaskCard({ task, onRefresh, onEdit }: Props) {
  const toggle = async () => {
    await fetch(`/api/tasks/${task._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed })
    })
    onRefresh()
  }

  const remove = async () => {
    if (!confirm('Delete this task?')) return
    await fetch(`/api/tasks/${task._id}`, { method: 'DELETE' })
    onRefresh()
  }

  const isOverdue = task.dueDate && !task.completed &&
    new Date(task.dueDate) < new Date()

  const priority = priorityConfig[task.priority]

  return (
    <div className={`bg-white border rounded-xl p-3 cursor-grab active:cursor-grabbing ${
      isOverdue ? 'border-red-200' : 'border-gray-100'
    }`}>

      {/* Priority bar */}
      <div className={`h-1 w-full rounded-full mb-3 ${
        task.priority === 'high' ? 'bg-red-400' :
        task.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
      }`} />

      <p className={`font-medium text-sm mb-1 ${
        task.completed ? 'line-through text-gray-400' : 'text-gray-800'
      }`}>
        {task.title}
      </p>

      {task.description && (
        <p className="text-xs text-gray-400 mb-2 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priority.classes}`}>
            {priority.label}
          </span>
          {task.dueDate && (
            <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>
              {format(new Date(task.dueDate), 'MMM d')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={toggle}
            title={task.completed ? 'Mark incomplete' : 'Mark complete'}
            className="text-xs p-1 hover:bg-green-50 text-green-500 rounded transition-colors">
            ✓
          </button>
          <button
            onClick={() => onEdit(task)}
            className="text-xs p-1 hover:bg-blue-50 text-blue-400 rounded transition-colors">
            ✎
          </button>
          <button
            onClick={remove}
            className="text-xs p-1 hover:bg-red-50 text-red-400 rounded transition-colors">
            ✕
          </button>
        </div>
      </div>
    </div>
  )
}