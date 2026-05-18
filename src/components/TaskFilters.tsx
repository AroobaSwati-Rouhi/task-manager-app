type Filter = 'all' | 'pending' | 'completed'

interface Props {
  filter: Filter
  setFilter: (f: Filter) => void
  counts: { all: number; pending: number; completed: number }
}

export default function TaskFilters({ filter, setFilter, counts }: Props) {
  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'pending', label: `Pending (${counts.pending})` },
    { key: 'completed', label: `Completed (${counts.completed})` }
  ]

  return (
    <div className="flex gap-2 flex-wrap">
      {filters.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => setFilter(key)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
            filter === key
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
          }`}>
          {label}
        </button>
      ))}
    </div>
  )
}