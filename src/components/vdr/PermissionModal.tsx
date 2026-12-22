'use client';

import React, { useState } from 'react';
import { X, Shield, Check } from 'lucide-react';
import {
  VdrDocument,
  SensitivityTag,
  RolePermission,
  AccessLevel,
} from '../../types/vdr';

interface PermissionModalProps {
  document: VdrDocument | null;
  onClose: () => void;
  onSave: (
    docId: string,
    sensitivity: SensitivityTag,
    permissions: RolePermission[]
  ) => void;
}

const SENSITIVITY_OPTIONS: {
  tag: SensitivityTag;
  desc: string;
  badge: string;
}[] = [
  {
    tag: 'Confidential',
    desc: 'Restricted to authorized deal & compliance personnel.',
    badge: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  },
  {
    tag: 'Restricted',
    desc: 'Strict need-to-know access; watermarking & audit enforced.',
    badge: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  },
  {
    tag: 'Internal Only',
    desc: 'Accessible to internal Springer Capital teams.',
    badge: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
  },
  {
    tag: 'Public',
    desc: 'Approved for external investor and regulatory distribution.',
    badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
  },
];

const ACCESS_LEVELS: AccessLevel[] = ['View', 'Edit', 'Share'];

export default function PermissionModal({
  document,
  onClose,
  onSave,
}: PermissionModalProps) {
  if (!document) return null;

  const [sensitivity, setSensitivity] = useState<SensitivityTag>(
    document.sensitivity
  );
  const [permissions, setPermissions] = useState<RolePermission[]>(
    document.permissions.map((p) => ({ ...p, access: [...p.access] }))
  );

  const toggleAccess = (roleIndex: number, level: AccessLevel) => {
    setPermissions((prev) =>
      prev.map((item, idx) => {
        if (idx !== roleIndex) return item;
        const exists = item.access.includes(level);
        return {
          ...item,
          access: exists
            ? item.access.filter((a) => a !== level)
            : [...item.access, level],
        };
      })
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Permissions & Classification
              </h3>
              <p className="text-xs text-zinc-500 truncate max-w-sm">
                {document.name}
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

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Sensitivity Tag Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              Document Sensitivity Tag
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SENSITIVITY_OPTIONS.map((opt) => {
                const active = sensitivity === opt.tag;
                return (
                  <button
                    key={opt.tag}
                    type="button"
                    onClick={() => setSensitivity(opt.tag)}
                    className={`text-left p-3 rounded-xl border transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500'
                        : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full border ${opt.badge}`}
                      >
                        {opt.tag}
                      </span>
                      {active && <Check className="w-4 h-4 text-indigo-500" />}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Access Matrix */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5">
              Role-Based Access Rights
            </label>
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60 text-xs text-zinc-500">
                  <tr>
                    <th className="text-left py-2.5 px-4 font-medium">Role</th>
                    {ACCESS_LEVELS.map((lvl) => (
                      <th key={lvl} className="text-center py-2.5 px-3 font-medium">
                        {lvl}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {permissions.map((perm, rIdx) => (
                    <tr key={perm.role}>
                      <td className="py-3 px-4 font-medium text-zinc-800 dark:text-zinc-200">
                        {perm.role}
                      </td>
                      {ACCESS_LEVELS.map((lvl) => {
                        const checked = perm.access.includes(lvl);
                        return (
                          <td key={lvl} className="py-3 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAccess(rIdx, lvl)}
                              className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onSave(document.id, sensitivity, permissions);
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition"
          >
            Save Security Policy
          </button>
        </div>
      </div>
    </div>
  );
}
