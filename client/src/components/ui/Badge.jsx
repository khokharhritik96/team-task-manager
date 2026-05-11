import { cn } from '@/lib/utils'

const statusVariants = {
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-100 text-blue-700',
  in_review: 'bg-yellow-100 text-yellow-800',
  done: 'bg-green-100 text-green-700',
}

const priorityVariants = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-yellow-100 text-yellow-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
}

const roleVariants = {
  admin: 'bg-purple-100 text-purple-700',
  member: 'bg-slate-100 text-slate-600',
  owner: 'bg-blue-100 text-blue-700',
}

const labels = {
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
  admin: 'Admin',
  member: 'Member',
  owner: 'Owner',
}

export function Badge({ variant = 'todo', type = 'status', className = '' }) {
  const map = type === 'priority' ? priorityVariants : type === 'role' ? roleVariants : statusVariants
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        map[variant] || 'bg-slate-100 text-slate-600',
        className
      )}
    >
      {labels[variant] || variant}
    </span>
  )
}
