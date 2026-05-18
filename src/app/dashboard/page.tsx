'use client'
import { useEffect, useState } from 'react'
import { DragDropContext, DropResult } from '@hello-pangea/dnd'
import KanbanColumn from '@/components/KanbanColumn'
import TaskForm from '@/components/TaskForm'
import Navbar from '@/components/Navbar'

type Priority = 'low' | 'medium' | 'high'

export interface Task {
  _id: string
  title: string
  description?: string
  completed: boolean
  priority: Priority
  dueDate?: string
  createdAt: string
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks')
      if (res.ok) {
        const data = await res.json()
        setTasks(data)
      }
    } catch (err) {
      console.error('Failed to fetch tasks', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTasks() }, [])

  // Split tasks into 3 columns
  const pendingTasks = tasks.filter(t => !t.completed && (!t.dueDate || new Date(t.dueDate) >= new Date()))
  const upcomingTasks = tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) && new Date(t.dueDate) >= new Date())
  const completedTasks = tasks.filter(t => t.completed)

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId) return

    const task = tasks.find(t => t._id === draggableId)
    if (!task) return

    let updates: Partial<Task> = {}

    if (destination.droppableId === 'completed') {
      updates = { completed: true }
    } else if (destination.droppableId === 'pending') {
      updates = { completed: false }
    } else if (destination.droppableId === 'upcoming') {
      updates = { completed: false }
    }

    // Optimistic update
    setTasks(prev => prev.map(t =>
      t._id === draggableId ? { ...t, ...updates } : t
    ))

    await fetch(`/api/tasks/${draggableId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    })
  }

  const handleEdit = (task: Task) => {
    setEditTask(task)
    setShowForm(true)
  }

  const handleClose = () => {
    setShowForm(false)
    setEditTask(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">Task Board</h1>
            <p className="text-sm text-gray-500 mt-1">
              {tasks.length} total · drag tasks between columns to update status
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2">
            + New Task
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="text-gray-400 text-sm">Loading your tasks...</div>
          </div>
        ) : (
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <KanbanColumn
                id="pending"
                title="Pending"
                color="yellow"
                tasks={pendingTasks}
                onRefresh={fetchTasks}
                onEdit={handleEdit}
              />
              <KanbanColumn
                id="upcoming"
                title="Upcoming"
                color="blue"
                tasks={upcomingTasks}
                onRefresh={fetchTasks}
                onEdit={handleEdit}
              />
              <KanbanColumn
                id="completed"
                title="Completed"
                color="green"
                tasks={completedTasks}
                onRefresh={fetchTasks}
                onEdit={handleEdit}
              />
            </div>
          </DragDropContext>
        )}
      </main>

      {showForm && (
        <TaskForm
          task={editTask}
          onClose={handleClose}
          onSave={() => { fetchTasks(); handleClose() }}
        />
      )}
    </div>
  )
}