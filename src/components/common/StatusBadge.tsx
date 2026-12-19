import type { ApplicationStatus } from '../../types/application'

interface StatusBadgeProps {
  status: ApplicationStatus
}

const statusStyles: Record<ApplicationStatus, string> = {
  Draft: 'bg-gray-100 text-gray-700 dark:bg-slate-800 dark:text-slate-300',
  Applied: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  'AI Deliberated':
    'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  'Underwriter Approved':
    'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  'Conditionally Approved':
    'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  Declined: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  Funded:
    'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  Closed: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
    >
      {status}
    </span>
  )
}