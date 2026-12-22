'use client';

import React, { useState } from 'react';
import { X, UploadCloud, FilePlus2 } from 'lucide-react';
import { SensitivityTag, VdrDocument, VdrFolder } from '../../types/vdr';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  folders: VdrFolder[];
  defaultFolderId: string;
  onUpload: (doc: Omit<VdrDocument, 'id' | 'updatedAt' | 'permissions' | 'flaggedSections'>) => void;
}

export default function UploadModal({
  isOpen,
  onClose,
  folders,
  defaultFolderId,
  onUpload,
}: UploadModalProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState('Q4_Compliance_Attestation.md');
  const [fileType, setFileType] = useState<VdrDocument['fileType']>('md');
  const [folderId, setFolderId] = useState(
    defaultFolderId === 'root' ? 'sec-disclosures' : defaultFolderId
  );
  const [sensitivity, setSensitivity] = useState<SensitivityTag>('Confidential');
  const [owner, setOwner] = useState('Thu Zar');
  const [content, setContent] = useState(
    '# Q4 Compliance Attestation\n\nAll portfolio disclosures reviewed for SEC Rule 17a-4 retention.'
  );

  if (!isOpen) return null;

  const handleDropFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    setFileName(f.name);
    const ext = f.name.split('.').pop()?.toLowerCase();
    if (ext === 'json') setFileType('json');
    else if (ext === 'pdf') setFileType('pdf');
    else if (ext === 'txt') setFileType('txt');
    else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext || '')) setFileType('image');
    else setFileType('md');

    if (f.size < 200000 && ext !== 'pdf') {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setContent(reader.result);
        }
      };
      reader.readAsText(f);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) return;
    onUpload({
      name: fileName.trim(),
      folderId,
      fileType,
      sizeKb: Math.max(12, Math.round(content.length / 4) || 48),
      owner: owner.trim() || 'Thu Zar',
      sensitivity,
      content,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
              <FilePlus2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                Upload Document to VDR
              </h3>
              <p className="text-xs text-zinc-500">
                Mock client-side ingest with sensitivity classification
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Drag and Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleDropFiles(e.dataTransfer.files);
            }}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition ${
              isDragging
                ? 'border-indigo-500 bg-indigo-500/10'
                : 'border-zinc-300 dark:border-zinc-700 hover:border-indigo-400'
            }`}
          >
            <UploadCloud className="w-7 h-7 mx-auto text-indigo-500 mb-2" />
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Drag & drop a file here, or{' '}
              <label className="text-indigo-500 underline cursor-pointer">
                browse
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => handleDropFiles(e.target.files)}
                />
              </label>
            </p>
            <p className="text-[11px] text-zinc-400 mt-1">
              Supports .md, .txt, .json, .pdf, and image mocks
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">
                File Name
              </label>
              <input
                type="text"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">
                Folder
              </label>
              <select
                value={folderId}
                onChange={(e) => setFolderId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              >
                {folders
                  .filter((f) => f.id !== 'root')
                  .map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">
                Sensitivity Tag
              </label>
              <select
                value={sensitivity}
                onChange={(e) => setSensitivity(e.target.value as SensitivityTag)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"
              >
                <option value="Confidential">Confidential</option>
                <option value="Restricted">Restricted</option>
                <option value="Internal Only">Internal Only</option>
                <option value="Public">Public</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-500 mb-1">
                Owner
              </label>
              <input
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-500 mb-1">
              Preview Content
            </label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm rounded-lg border border-zinc-300 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white"
            >
              Add to Data Room
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
