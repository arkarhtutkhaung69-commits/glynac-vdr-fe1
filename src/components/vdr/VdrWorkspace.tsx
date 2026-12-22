'use client';

import React, { useMemo, useState } from 'react';
import {
  Folder,
  FolderPlus,
  ChevronRight,
  Search,
  Upload,
  History,
  Shield,
  FileText,
  FileCode,
  FileCheck,
  Image as ImageIcon,
  Sun,
  Moon,
  LayoutGrid,
  List,
  Pencil,
  CheckSquare,
  Square,
  Flag,
} from 'lucide-react';
import {
  VdrFolder,
  VdrDocument,
  AuditLogEntry,
  SensitivityTag,
  RolePermission,
  VdrRole,
} from '../../types/vdr';
import {
  INITIAL_FOLDERS,
  INITIAL_DOCUMENTS,
  INITIAL_AUDIT_LOGS,
} from '../../data/vdrMockData';
import DocumentPreviewer from './DocumentPreviewer';
import PermissionModal from './PermissionModal';
import AuditLogDrawer from './AuditLogDrawer';
import UploadModal from './UploadModal';

type SortKey = 'name' | 'updatedAt' | 'fileType' | 'sensitivity';

const SENSITIVITY_BADGE: Record<SensitivityTag, string> = {
  Confidential: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  Restricted: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
  'Internal Only': 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
  Public: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
};

const ROLES: VdrRole[] = ['Admin', 'Compliance Officer', 'Advisor', 'Auditor'];

function nowStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export default function VdrWorkspace() {
  const [folders, setFolders] = useState<VdrFolder[]>(INITIAL_FOLDERS);
  const [documents, setDocuments] = useState<VdrDocument[]>(INITIAL_DOCUMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);

  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [selectedDocId, setSelectedDocId] = useState<string | null>('doc-1');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [sensitivityFilter, setSensitivityFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<SortKey>('updatedAt');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [activeRole, setActiveRole] = useState<VdrRole>('Compliance Officer');

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [permissionDocId, setPermissionDocId] = useState<string | null>(null);
  const [isAuditOpen, setIsAuditOpen] = useState(false);
  const [auditFilterDoc, setAuditFilterDoc] = useState<string | null>(null);

  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const appendAudit = (
    doc: VdrDocument,
    action: AuditLogEntry['action'],
    detail?: string
  ) => {
    const entry: AuditLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      documentId: doc.id,
      documentName: doc.name,
      action,
      actor: 'Thu Zar',
      actorRole: activeRole,
      timestamp: nowStamp(),
      detail,
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const breadcrumbs = useMemo(() => {
    const chain: VdrFolder[] = [];
    let cursor = folders.find((f) => f.id === currentFolderId) || null;
    while (cursor) {
      chain.unshift(cursor);
      cursor = cursor.parentId
        ? folders.find((f) => f.id === cursor!.parentId) || null
        : null;
    }
    return chain;
  }, [folders, currentFolderId]);

  const childFolders = useMemo(
    () => folders.filter((f) => f.parentId === currentFolderId),
    [folders, currentFolderId]
  );

  const visibleDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = documents.filter((doc) => {
      const matchesFolder = q
        ? true
        : currentFolderId === 'root'
        ? true
        : doc.folderId === currentFolderId;
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.owner.toLowerCase().includes(q) ||
        doc.sensitivity.toLowerCase().includes(q);
      const matchesSensitivity =
        sensitivityFilter === 'ALL' || doc.sensitivity === sensitivityFilter;
      return matchesFolder && matchesQuery && matchesSensitivity;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'fileType') return a.fileType.localeCompare(b.fileType);
      if (sortBy === 'sensitivity')
        return a.sensitivity.localeCompare(b.sensitivity);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [documents, currentFolderId, searchQuery, sensitivityFilter, sortBy]);

  const selectedDoc = useMemo(
    () => documents.find((d) => d.id === selectedDocId) || null,
    [documents, selectedDocId]
  );

  const permissionDoc = useMemo(
    () => documents.find((d) => d.id === permissionDocId) || null,
    [documents, permissionDocId]
  );

  const handleOpenDoc = (doc: VdrDocument) => {
    setSelectedDocId(doc.id);
    appendAudit(doc, 'Viewed', 'Opened in split-screen previewer');
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const id = `folder-${Date.now()}`;
    setFolders((prev) => [
      ...prev,
      { id, name: newFolderName.trim(), parentId: currentFolderId },
    ]);
    setNewFolderName('');
    setShowNewFolder(false);
  };

  const handleRenameFolder = (folderId: string) => {
    if (!renameValue.trim()) return;
    setFolders((prev) =>
      prev.map((f) =>
        f.id === folderId ? { ...f, name: renameValue.trim() } : f
      )
    );
    setRenamingFolderId(null);
  };

  const handleUpload = (
    payload: Omit<
      VdrDocument,
      'id' | 'updatedAt' | 'permissions' | 'flaggedSections'
    >
  ) => {
    const newDoc: VdrDocument = {
      ...payload,
      id: `doc-${Date.now()}`,
      updatedAt: nowStamp(),
      flaggedSections: [],
      permissions: [
        { role: 'Admin', access: ['View', 'Edit', 'Share'] },
        { role: 'Compliance Officer', access: ['View', 'Edit'] },
        { role: 'Advisor', access: ['View'] },
        { role: 'Auditor', access: ['View'] },
      ],
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    appendAudit(
      newDoc,
      'Uploaded',
      `Uploaded ${newDoc.sizeKb} KB (${newDoc.sensitivity})`
    );
  };

  const handleSavePermissions = (
    docId: string,
    sensitivity: SensitivityTag,
    permissions: RolePermission[]
  ) => {
    let updatedDoc: VdrDocument | null = null;
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id !== docId) return d;
        updatedDoc = {
          ...d,
          sensitivity,
          permissions,
          updatedAt: nowStamp(),
        };
        return updatedDoc;
      })
    );
    if (updatedDoc) {
      appendAudit(
        updatedDoc,
        'Permission Changed',
        `Tag: ${sensitivity}; role matrix updated`
      );
    }
  };

  const handleDownload = (doc: VdrDocument) => {
    const blob = new Blob([doc.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.name;
    a.click();
    URL.revokeObjectURL(url);
    appendAudit(doc, 'Downloaded', 'Exported local copy from VDR');
  };

  const handleFlagExcerpt = (
    doc: VdrDocument,
    label: string,
    excerpt: string
  ) => {
    const newFlag = {
      id: `flag-${Date.now()}`,
      label,
      excerpt,
      severity: 'high' as const,
    };
    setDocuments((prev) =>
      prev.map((d) =>
        d.id === doc.id
          ? { ...d, flaggedSections: [...d.flaggedSections, newFlag] }
          : d
      )
    );
    appendAudit(doc, 'Flagged', `Flagged clause: "${label}"`);
  };

  const toggleSelectDoc = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const fileIcon = (type: VdrDocument['fileType']) => {
    switch (type) {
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

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
        <header className="sticky top-0 z-30 border-b border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md">
          <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-bold flex items-center justify-center shadow-sm">
                VDR
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-semibold tracking-tight">
                  Springer Capital — Virtual Data Room
                </h1>
                <p className="text-[11px] text-zinc-500 hidden sm:block">
                  FE-1 Compliance Workspace • SEC Rule 17a-4
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as VdrRole)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    Role: {r}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload
              </button>

              <button
                onClick={() => {
                  setAuditFilterDoc(null);
                  setIsAuditOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-xs font-medium"
              >
                <History className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Audit Log</span>
                <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 text-[10px]">
                  {auditLogs.length}
                </span>
              </button>

              <button
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                title="Toggle dark/light theme"
              >
                {darkMode ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-zinc-700" />
                )}
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-5 flex flex-col lg:flex-row gap-5">
          <aside className="w-full lg:w-60 shrink-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 h-fit">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Data Room Tree
              </span>
              <button
                onClick={() => setShowNewFolder((v) => !v)}
                className="p-1 rounded-lg text-zinc-500 hover:text-indigo-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                title="New folder"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            </div>

            {showNewFolder && (
              <form onSubmit={handleCreateFolder} className="mb-3 flex gap-1.5">
                <input
                  type="text"
                  placeholder="Folder name..."
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="flex-1 min-w-0 px-2.5 py-1.5 text-xs rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-indigo-600 text-white"
                >
                  Add
                </button>
              </form>
            )}

            <nav className="space-y-1">
              {folders.map((folder) => {
                const active = currentFolderId === folder.id;
                const isChild =
                  folder.parentId !== 'root' && folder.parentId !== null;
                return (
                  <div
                    key={folder.id}
                    className={`group flex items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium cursor-pointer transition ${
                      isChild ? 'ml-4' : ''
                    } ${
                      active
                        ? 'bg-indigo-600 text-white'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                    onClick={() => {
                      setCurrentFolderId(folder.id);
                      setSearchQuery('');
                    }}
                  >
                    {renamingFolderId === folder.id ? (
                      <input
                        autoFocus
                        value={renameValue}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onBlur={() => handleRenameFolder(folder.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRenameFolder(folder.id);
                        }}
                        className="w-full px-1.5 py-0.5 rounded bg-white text-zinc-900 text-xs"
                      />
                    ) : (
                      <>
                        <span className="flex items-center gap-2 truncate">
                          <Folder className="w-4 h-4 shrink-0" />
                          <span className="truncate">{folder.name}</span>
                        </span>
                        {folder.id !== 'root' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setRenamingFolderId(folder.id);
                              setRenameValue(folder.name);
                            }}
                            className={`opacity-0 group-hover:opacity-100 p-0.5 rounded ${
                              active
                                ? 'hover:bg-indigo-500'
                                : 'hover:bg-zinc-200 dark:hover:bg-zinc-700'
                            }`}
                            title="Rename folder"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </nav>
          </aside>

          <main className="flex-1 min-w-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 sm:p-5 flex flex-col">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 mb-4">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.id}>
                  {idx > 0 && <ChevronRight className="w-3.5 h-3.5" />}
                  <button
                    onClick={() => setCurrentFolderId(crumb.id)}
                    className={`hover:text-indigo-500 ${
                      idx === breadcrumbs.length - 1
                        ? 'font-semibold text-zinc-900 dark:text-zinc-100'
                        : ''
                    }`}
                  >
                    {crumb.name}
                  </button>
                </React.Fragment>
              ))}
              {selectedIds.length > 0 && (
                <span className="ml-auto px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 font-medium">
                  {selectedIds.length} selected
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 mb-5">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search files, owners, tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <select
                value={sensitivityFilter}
                onChange={(e) => setSensitivityFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
              >
                <option value="ALL">All Tags</option>
                <option value="Confidential">Confidential</option>
                <option value="Restricted">Restricted</option>
                <option value="Internal Only">Internal Only</option>
                <option value="Public">Public</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                className="text-xs px-3 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950"
              >
                <option value="updatedAt">Sort: Date</option>
                <option value="name">Sort: Name</option>
                <option value="fileType">Sort: Type</option>
                <option value="sensitivity">Sort: Sensitivity</option>
              </select>

              <div className="flex rounded-xl border border-zinc-300 dark:border-zinc-700 overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 ${
                    viewMode === 'grid'
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 ${
                    viewMode === 'list'
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                  title="List view"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {childFolders.length > 0 && !searchQuery && (
              <div className="mb-5">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Folders
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {childFolders.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setCurrentFolderId(f.id)}
                      className="flex items-center gap-2.5 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500 text-left transition"
                    >
                      <Folder className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span className="text-xs font-medium truncate">
                        {f.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {visibleDocuments.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-14 text-center text-zinc-400">
                <FileText className="w-9 h-9 mb-2 opacity-60" />
                <p className="text-sm font-medium">No matching documents</p>
                <p className="text-xs mt-1">
                  Try clearing search filters or upload a new file.
                </p>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {visibleDocuments.map((doc) => {
                  const isPreviewed = selectedDocId === doc.id;
                  const isChecked = selectedIds.includes(doc.id);
                  return (
                    <div
                      key={doc.id}
                      onClick={() => handleOpenDoc(doc)}
                      className={`group rounded-xl border p-4 cursor-pointer transition ${
                        isPreviewed
                          ? 'border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500'
                          : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelectDoc(doc.id);
                            }}
                            className="text-zinc-400 hover:text-indigo-500"
                          >
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-indigo-500" />
                            ) : (
                              <Square className="w-4 h-4" />
                            )}
                          </button>
                          {fileIcon(doc.fileType)}
                          <span className="text-xs font-semibold truncate">
                            {doc.name}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                            SENSITIVITY_BADGE[doc.sensitivity]
                          }`}
                        >
                          {doc.sensitivity}
                        </span>
                        {doc.flaggedSections.length > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                            <Flag className="w-3 h-3" />
                            {doc.flaggedSections.length}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-zinc-500">
                        <span>{doc.sizeKb} KB</span>
                        <span>{doc.updatedAt}</span>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-zinc-200/70 dark:border-zinc-800 flex items-center justify-between">
                        <span className="text-[11px] text-zinc-500 truncate">
                          {doc.owner}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPermissionDocId(doc.id);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] text-indigo-500 hover:underline"
                        >
                          <Shield className="w-3 h-3" />
                          Access
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                {visibleDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => handleOpenDoc(doc)}
                    className={`flex items-center justify-between gap-3 px-4 py-3 text-xs cursor-pointer transition ${
                      selectedDocId === doc.id
                        ? 'bg-indigo-500/10'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {fileIcon(doc.fileType)}
                      <span className="font-medium truncate">{doc.name}</span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[11px] ${
                          SENSITIVITY_BADGE[doc.sensitivity]
                        }`}
                      >
                        {doc.sensitivity}
                      </span>
                      <span className="text-zinc-500 hidden sm:inline">
                        {doc.sizeKb} KB
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPermissionDocId(doc.id);
                        }}
                        className="text-indigo-500 hover:underline"
                      >
                        Permissions
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

          <DocumentPreviewer
            document={selectedDoc}
            onClose={() => setSelectedDocId(null)}
            onOpenPermissions={(doc) => setPermissionDocId(doc.id)}
            onOpenAuditForDoc={(docName) => {
              setAuditFilterDoc(docName);
              setIsAuditOpen(true);
            }}
            onDownload={handleDownload}
            onFlagExcerpt={handleFlagExcerpt}
          />
        </div>

        <UploadModal
          isOpen={isUploadOpen}
          onClose={() => setIsUploadOpen(false)}
          folders={folders}
          defaultFolderId={currentFolderId}
          onUpload={handleUpload}
        />

        <PermissionModal
          document={permissionDoc}
          onClose={() => setPermissionDocId(null)}
          onSave={handleSavePermissions}
        />

        <AuditLogDrawer
          isOpen={isAuditOpen}
          onClose={() => setIsAuditOpen(false)}
          logs={auditLogs}
          filterDocName={auditFilterDoc}
          onClearFilter={() => setAuditFilterDoc(null)}
        />
      </div>
    </div>
  );
}
