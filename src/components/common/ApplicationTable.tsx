import { Link } from 'react-router'

import type { Application } from '../../types/application'
import StatusBadge from './StatusBadge'

interface ApplicationTableProps {
  applications: Application[]
  clickableRows?: boolean
  getApplicationLink?: (id: string) => string
}

export default function ApplicationTable({
  applications,
  clickableRows = false,
  getApplicationLink,
}: ApplicationTableProps) {
  if (applications.length === 0) {
    return (
      <div className="rounded-lg border border-al-border bg-white p-8 text-center transition-colors dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-al-muted dark:text-slate-400">
          No applications found.
        </p>
      </div>
    )
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-hidden rounded-lg border border-al-border bg-white transition-colors md:block dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full text-left">
          <thead className="bg-gray-50 dark:bg-slate-800/70">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                Application
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                Applicant
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                Property
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                Location
              </th>

              <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                Status
              </th>

              {clickableRows && (
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                  Action
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
            {applications.map((application) => (
              <tr
                key={application.id}
                className="transition hover:bg-gray-50 dark:hover:bg-slate-800/50"
              >
                <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-slate-100">
                  {application.referenceNumber ?? application.id}
                </td>

                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">
                  {application.applicant}
                </td>

                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">
                  {application.property}
                </td>

                <td className="px-6 py-4 text-sm text-gray-700 dark:text-slate-300">
                  {application.location}
                </td>

                <td className="px-6 py-4">
                  <StatusBadge status={application.status} />
                </td>

                {clickableRows && (
                  <td className="px-6 py-4">
                    {getApplicationLink && (
                      <Link
                        to={getApplicationLink(application.id)}
                        className="text-sm font-medium text-al-navy hover:underline dark:text-sky-400"
                      >
                        View details →
                      </Link>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 md:hidden">
        {applications.map((application) => {
          const content = (
            <div className="rounded-lg border border-al-border bg-white p-4 transition hover:border-gray-300 hover:bg-gray-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:bg-slate-800/60">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-slate-100">
                    {application.applicant}
                  </p>

                  <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                    {application.referenceNumber ?? application.id}
                  </p>
                </div>

                <StatusBadge status={application.status} />
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-sm text-gray-700 dark:text-slate-300">
                  {application.property}
                </p>

                <p className="text-xs text-gray-500 dark:text-slate-400">
                  {application.location}
                </p>
              </div>

              {clickableRows && getApplicationLink && (
                <p className="mt-4 text-sm font-medium text-al-navy dark:text-sky-400">
                  View details →
                </p>
              )}
            </div>
          )

          return clickableRows && getApplicationLink ? (
            <Link
              key={application.id}
              to={getApplicationLink(application.id)}
              className="block"
            >
              {content}
            </Link>
          ) : (
            <div key={application.id}>{content}</div>
          )
        })}
      </div>
    </>
  )
}