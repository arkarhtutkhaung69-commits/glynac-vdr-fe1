'use client';

import React from 'react';
import {
  X,
  History,
  Upload,
  Eye,
  Download,
  Flag,
  ShieldAlert,
} from 'lucide-react';
import { AuditLogEntry, AuditAction } from '../../types/vdr';

interface AuditLogDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  logs: AuditLogEntry[];
  filterDocName?: string | null;
  onClearFilter?: () => void;
}

const ACTION_META: Record<
  AuditAction,
  { icon: React.ReactNode; color: string }
> = {
  Uploaded: {
    icon: <Upload className="w-3.5 h-3.5" />,
    color: 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30',
  },
  Viewed: {
    icon: <Eye className="w-3.5 h-3.5" />,
    color: 'bg-sky-500/15 text-sky-500 border-sky-500/30',
  },
  Downloaded: {
    icon: <Download className="w-3.5 h-3.5" />,
    color: 'bg-indigo-500/15 text-indigo-500 border-indigo-500/30',
  },
  Flagged: {
    icon: <Flag className="w-3.5 h-3.5" />,
    color: 'bg-amber-500/15 text-amber-500 border-amber-500/30',
  },
  'Permission Changed': {
    icon: <ShieldAlert className="w-3.5 h-3.5" />,
    color: 'bg-rose-500/15 text-rose-500 border-rose-500/30',
  },
};

export default function AuditLogDrawer({
  isOpen,
  onClose,
  logs,
  filterDocName,
  onClearFilter,
}: AuditLogDrawerProps) {
  if (!isOpen) return null;

  const visibleLogs = filterDocName
    ? logs.filter((l) => l.documentName === filterDocName)
    : logs;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md h-full bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Activity Audit Trail
              </h3>
              <p className="text-xs text-zinc-500">
                Immutable SEC Rule 17a-4 compliance log
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Active File Filter Banner */}
        {filterDocName && (
          <div className="px-5 py-2.5 bg-indigo-500/10 border-b border-indigo-500/20 flex items-center justify-between text-xs">
            <span className="text-indigo-600 dark:text-indigo-300 truncate">
              Filtered: <strong>{filterDocName}</strong>
            </span>
            {onClearFilter && (
              <button
                onClick={onClearFilter}
                className="text-indigo-600 dark:text-indigo-400 underline ml-2 shrink-0"
              >
                Show all
              </button>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {visibleLogs.length === 0 ? (
            <p className="text-sm text-zinc-500 text-center py-10">
              No audit events recorded for this selection.
            </p>
          ) : (
            visibleLogs.map((log, idx) => {
              const meta = ACTION_META[log.action];
              const initials = log.actor
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();

              return (
                <div key={log.id} className="relative pl-7">
                  {idx !== visibleLogs.length - 1 && (
                    <span className="absolute left-3 top-7 bottom-[-20px] w-px bg-zinc-200 dark:bg-zinc-800" />
                  )}
                  <span
                    className={`absolute left-0 top-1 w-6 h-6 rounded-full border flex items-center justify-center ${meta.color}`}
                  >
                    {meta.icon}
                  </span>

                  <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-3.5 bg-zinc-50/60 dark:bg-zinc-800/30">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {log.action}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        {log.timestamp}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400 truncate mb-1">
                      {log.documentName}
                    </p>

                    {log.detail && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-2.5">
                        {log.detail}
                      </p>
                    )}

                    <div className="flex items-center gap-2 pt-2 border-t border-zinc-200/70 dark:border-zinc-800">
                      <div className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {initials}
                      </div>
                      <span className="text-xs text-zinc-700 dark:text-zinc-300 font-medium">
                        {log.actor}
                      </span>
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-zinc-200/70 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300">
                        {log.actorRole}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
