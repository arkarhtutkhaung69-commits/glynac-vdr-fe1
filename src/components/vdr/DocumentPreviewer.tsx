'use client';

import React, { useState } from 'react';
import {
  X,
  FileText,
  FileCode,
  FileCheck,
  Image as ImageIcon,
  Flag,
  Download,
  Shield,
  History,
  AlertTriangle,
} from 'lucide-react';
import { VdrDocument, SensitivityTag } from '../../types/vdr';

interface DocumentPreviewerProps {
  document: VdrDocument | null;
  onClose: () => void;
  onOpenPermissions: (doc: VdrDocument) => void;
  onOpenAuditForDoc: (docName: string) => void;
  onDownload: (doc: VdrDocument) => void;
  onFlagExcerpt: (doc: VdrDocument, label: string, excerpt: string) => void;
}

const SENSITIVITY_STYLE: Record<SensitivityTag, string> = {
  Confidential: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  Restricted: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  'Internal Only': 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
  Public: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
};

export default function DocumentPreviewer({
  document,
  onClose,
  onOpenPermissions,
  onOpenAuditForDoc,
  onDownload,
  onFlagExcerpt,
}: DocumentPreviewerProps) {
  const [activeFlagId, setActiveFlagId] = useState<string | null>(null);
  const [newFlagLabel, setNewFlagLabel] = useState('');
  const [newFlagExcerpt, setNewFlagExcerpt] = useState('');
  const [showFlagForm, setShowFlagForm] = useState(false);

  if (!document) return null;

  const renderHighlightedContent = () => {
    let text = document.content;
    const activeFlag = document.flaggedSections.find((f) => f.id === activeFlagId);

    if (document.fileType === 'image') {
      return (
        <div className="flex flex-col items-center justify-center h-full min-h-[320px] rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mb-4">
            <ImageIcon className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
            {document.name}
          </p>
          <p className="text-xs text-zinc-500 max-w-sm">{text}</p>
        </div>
      );
    }

    const segments: { text: string; highlight?: boolean; flagId?: string }[] = [
      { text },
    ];

    for (const flag of document.flaggedSections) {
      const nextSegments: typeof segments = [];
      for (const seg of segments) {
        if (seg.highlight) {
          nextSegments.push(seg);
          continue;
        }
        const idx = seg.text.indexOf(flag.excerpt);
        if (idx === -1) {
          nextSegments.push(seg);
        } else {
          if (idx > 0) {
            nextSegments.push({ text: seg.text.slice(0, idx) });
          }
          nextSegments.push({
            text: seg.text.slice(idx, idx + flag.excerpt.length),
            highlight: true,
            flagId: flag.id,
          });
          if (idx + flag.excerpt.length < seg.text.length) {
            nextSegments.push({ text: seg.text.slice(idx + flag.excerpt.length) });
          }
        }
      }
      segments.splice(0, segments.length, ...nextSegments);
    }

    return (
      <pre className="whitespace-pre-wrap font-mono text-xs sm:text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
        {segments.map((seg, i) => {
          if (!seg.highlight) return <React.Fragment key={i}>{seg.text}</React.Fragment>;
          const isSelected = activeFlag?.id === seg.flagId;
          return (
            <mark
              key={i}
              onClick={() => setActiveFlagId(seg.flagId || null)}
              className={`cursor-pointer rounded px-1 py-0.5 transition ${
                isSelected
                  ? 'bg-amber-400/50 text-zinc-950 ring-2 ring-amber-500'
                  : 'bg-amber-300/35 text-amber-950 dark:text-amber-200'
              }`}
            >
              {seg.text}
            </mark>
          );
        })}
      </pre>
    );
  };

  const fileBadgeIcon = () => {
    switch (document.fileType) {
      case 'json':
        return <FileCode className="w-4 h-4 text-sky-500" />;
      case 'pdf':
        return <FileCheck className="w-4 h-4 text-rose-500" />;
      case 'image':
        return <ImageIcon className="w-4 h-4 text-purple-500" />;
      default:
        return <FileText className="w-4 h-4 text-indigo-500" />;
    }
  };

  const handleAddFlag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlagLabel.trim() || !newFlagExcerpt.trim()) return;
    onFlagExcerpt(document, newFlagLabel.trim(), newFlagExcerpt.trim());
    setNewFlagLabel('');
    setNewFlagExcerpt('');
    setShowFlagForm(false);
  };

  return (
    <aside className="w-full lg:w-[48%] xl:w-[50%] flex flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {fileBadgeIcon()}
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
              {document.name}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span
              className={`px-2 py-0.5 rounded-full border font-medium ${
                SENSITIVITY_STYLE[document.sensitivity]
              }`}
            >
              {document.sensitivity}
            </span>
            <span>{document.fileType.toUpperCase()}</span>
            <span>•</span>
            <span>{document.sizeKb} KB</span>
            <span>•</span>
            <span>Owner: {document.owner}</span>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          title="Close preview"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Action Strip */}
      <div className="flex flex-wrap items-center gap-2 px-5 py-2.5 bg-zinc-50 dark:bg-zinc-950/60 border-b border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() => onDownload(document)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Download className="w-3.5 h-3.5" />
          Download
        </button>
        <button
          onClick={() => onOpenPermissions(document)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <Shield className="w-3.5 h-3.5" />
          Permissions
        </button>
        <button
          onClick={() => onOpenAuditForDoc(document.name)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <History className="w-3.5 h-3.5" />
          Audit Log
        </button>
        <button
          onClick={() => setShowFlagForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 ml-auto"
        >
          <Flag className="w-3.5 h-3.5" />
          Flag Clause
        </button>
      </div>

      {/* Add Compliance Flag Form */}
      {showFlagForm && (
        <form
          onSubmit={handleAddFlag}
          className="px-5 py-3.5 bg-amber-500/5 border-b border-amber-500/20 space-y-2.5"
        >
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Add Compliance Highlight Flag
          </div>
          <input
            type="text"
            placeholder="Flag label (e.g., Unredacted Counterparty)"
            value={newFlagLabel}
            onChange={(e) => setNewFlagLabel(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          />
          <input
            type="text"
            placeholder="Exact excerpt text to highlight in preview"
            value={newFlagExcerpt}
            onChange={(e) => setNewFlagExcerpt(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowFlagForm(false)}
              className="px-3 py-1 text-xs rounded-lg text-zinc-500 hover:bg-zinc-200/60 dark:hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-xs font-medium rounded-lg bg-amber-600 text-white hover:bg-amber-500"
            >
              Save Flag
            </button>
          </div>
        </form>
      )}

      {/* Document Content */}
      <div className="flex-1 overflow-y-auto p-5 bg-zinc-50/40 dark:bg-zinc-950/30">
        {renderHighlightedContent()}
      </div>

      {/* Flagged Compliance Markers */}
      <div className="px-5 py-3.5 border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Flagged Compliance Sections ({document.flaggedSections.length})
          </span>
          {activeFlagId && (
            <button
              onClick={() => setActiveFlagId(null)}
              className="text-xs text-indigo-500 hover:underline"
            >
              Clear selection
            </button>
          )}
        </div>
        {document.flaggedSections.length === 0 ? (
          <p className="text-xs text-zinc-400">
            No compliance flags attached to this document.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {document.flaggedSections.map((flag) => {
              const selected = activeFlagId === flag.id;
              return (
                <button
                  key={flag.id}
                  onClick={() => setActiveFlagId(flag.id)}
                  className={`text-left px-3 py-1.5 rounded-lg border text-xs transition ${
                    selected
                      ? 'border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-amber-400'
                  }`}
                >
                  <span className="font-semibold">{flag.label}</span>
                  <span className="ml-1.5 text-[10px] uppercase opacity-75">
                    [{flag.severity}]
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
