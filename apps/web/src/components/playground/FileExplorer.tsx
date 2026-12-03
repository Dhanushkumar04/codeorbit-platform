'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Edit3,
  FileCode2,
  FileJson,
  FilePlus,
  FileText,
  Folder,
  FolderPlus,
  Trash2,
} from 'lucide-react';
import { useWebPlaygroundStore } from '@/features/playground/store/useWebPlaygroundStore';

function FileIcon({ filePath }: { filePath: string }) {
  if (filePath.endsWith('.json')) {
    return <FileJson className="h-3.5 w-3.5 shrink-0 text-amber-400" />;
  }
  if (filePath.endsWith('.txt')) {
    return <FileText className="h-3.5 w-3.5 shrink-0 text-slate-400" />;
  }
  if (filePath.endsWith('.css')) {
    return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-sky-400" />;
  }
  if (filePath.endsWith('.js') || filePath.endsWith('.ts')) {
    return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-yellow-400" />;
  }
  return <FileCode2 className="h-3.5 w-3.5 shrink-0 text-orange-400" />;
}

export function FileExplorer() {
  const {
    files,
    folders,
    activeFile,
    isReadOnly,
    openFile,
    createFile,
    renameFile,
    deleteFile,
    createFolder,
    deleteFolder,
  } = useWebPlaygroundStore();

  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [newFileInput, setNewFileInput] = useState<string | null>(null);
  const [newFolderInput, setNewFolderInput] = useState<string | null>(null);
  const [renamingFile, setRenamingFile] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [explorerError, setExplorerError] = useState<string | null>(null);

  const allFolderPaths = new Set<string>(folders);
  for (const filePath of Object.keys(files)) {
    const parts = filePath.split('/');
    for (let i = 1; i < parts.length; i++) {
      allFolderPaths.add(parts.slice(0, i).join('/'));
    }
  }
  const sortedFolders = Array.from(allFolderPaths).sort();
  const sortedFiles = Object.keys(files).sort();

  const handleCreateFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileInput) return;
    const res = createFile(newFileInput);
    if (!res.ok) {
      setExplorerError(res.error || 'Invalid file name');
      return;
    }
    setExplorerError(null);
    setNewFileInput(null);
  };

  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderInput) return;
    const res = createFolder(newFolderInput);
    if (!res.ok) {
      setExplorerError(res.error || 'Invalid folder name');
      return;
    }
    setExplorerError(null);
    setNewFolderInput(null);
  };

  const handleRenameSubmit = (e: React.FormEvent, oldPath: string) => {
    e.preventDefault();
    const res = renameFile(oldPath, renameValue);
    if (!res.ok) {
      setExplorerError(res.error || 'Rename failed');
      return;
    }
    setExplorerError(null);
    setRenamingFile(null);
  };

  const topLevelFiles = sortedFiles.filter((f) => !f.includes('/'));
  const topLevelFolders = sortedFolders.filter((f) => !f.includes('/'));

  const renderFolder = (folderPath: string, depth: number) => {
    const isCollapsed = collapsed[folderPath] ?? false;
    const folderName = folderPath.split('/').pop() || folderPath;
    const childFolders = sortedFolders.filter(
      (f) => f.startsWith(`${folderPath}/`) && !f.slice(folderPath.length + 1).includes('/')
    );
    const childFiles = sortedFiles.filter(
      (f) => f.startsWith(`${folderPath}/`) && !f.slice(folderPath.length + 1).includes('/')
    );

    return (
      <div key={folderPath}>
        <div
          style={{ paddingLeft: `${depth * 10 + 6}px` }}
          className="group flex items-center justify-between rounded px-1.5 py-1 text-xs text-slate-300 hover:bg-slate-800/70"
        >
          <button
            type="button"
            onClick={() =>
              setCollapsed((c) => ({ ...c, [folderPath]: !isCollapsed }))
            }
            className="flex flex-1 items-center gap-1.5 text-left truncate"
          >
            {isCollapsed ? (
              <ChevronRight className="h-3.5 w-3.5 text-slate-500" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            )}
            <Folder className="h-3.5 w-3.5 text-indigo-400" />
            <span className="font-mono truncate">{folderName}</span>
          </button>
          {!isReadOnly && (
            <button
              type="button"
              onClick={() => deleteFolder(folderPath)}
              aria-label={`Delete folder ${folderPath}`}
              className="hidden group-hover:inline-flex rounded p-0.5 text-slate-400 hover:text-rose-400"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </div>

        {!isCollapsed && (
          <div>
            {childFolders.map((cf) => renderFolder(cf, depth + 1))}
            {childFiles.map((cf) => renderFile(cf, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const renderFile = (filePath: string, depth: number) => {
    const fileName = filePath.split('/').pop() || filePath;
    const isActive = activeFile === filePath;

    if (renamingFile === filePath) {
      return (
        <form
          key={filePath}
          onSubmit={(e) => handleRenameSubmit(e, filePath)}
          style={{ paddingLeft: `${depth * 10 + 18}px` }}
          className="px-1 py-0.5"
        >
          <input
            autoFocus
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={() => setRenamingFile(null)}
            aria-label="Rename file input"
            className="w-full rounded border border-indigo-500 bg-slate-950 px-1.5 py-0.5 font-mono text-xs text-white outline-none"
          />
        </form>
      );
    }

    return (
      <div
        key={filePath}
        style={{ paddingLeft: `${depth * 10 + 18}px` }}
        className={`group flex items-center justify-between rounded px-1.5 py-1 text-xs ${
          isActive
            ? 'bg-indigo-600/25 text-white'
            : 'text-slate-300 hover:bg-slate-800/70'
        }`}
      >
        <button
          type="button"
          onClick={() => openFile(filePath)}
          className="flex flex-1 items-center gap-1.5 text-left truncate"
        >
          <FileIcon filePath={filePath} />
          <span className="font-mono truncate">{fileName}</span>
        </button>

        {!isReadOnly && (
          <div className="hidden group-hover:flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => {
                setRenamingFile(filePath);
                setRenameValue(filePath);
              }}
              aria-label={`Rename ${filePath}`}
              className="rounded p-0.5 text-slate-400 hover:text-white"
            >
              <Edit3 className="h-3 w-3" />
            </button>
            {sortedFiles.length > 1 && (
              <button
                type="button"
                onClick={() => deleteFile(filePath)}
                aria-label={`Delete ${filePath}`}
                className="rounded p-0.5 text-slate-400 hover:text-rose-400"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside
      aria-label="Project File Explorer"
      className="flex h-full flex-col border-b border-slate-800 bg-slate-900/95 text-slate-200 md:border-b-0 md:border-r"
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Files
        </span>
        {!isReadOnly && (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setNewFolderInput(null);
                setNewFileInput('');
              }}
              aria-label="New file"
              title="New file (e.g. styles/app.css)"
              className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <FilePlus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setNewFileInput(null);
                setNewFolderInput('');
              }}
              aria-label="New folder"
              title="New folder"
              className="rounded p-1 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {explorerError && (
        <div className="border-b border-rose-500/30 bg-rose-950/50 px-2.5 py-1.5 text-[11px] text-rose-200">
          {explorerError}
        </div>
      )}

      {newFileInput !== null && (
        <form onSubmit={handleCreateFile} className="border-b border-slate-800 p-2">
          <input
            autoFocus
            value={newFileInput}
            onChange={(e) => setNewFileInput(e.target.value)}
            placeholder="e.g. scripts/utils.js"
            aria-label="New file path"
            className="w-full rounded border border-indigo-500 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none"
          />
        </form>
      )}

      {newFolderInput !== null && (
        <form onSubmit={handleCreateFolder} className="border-b border-slate-800 p-2">
          <input
            autoFocus
            value={newFolderInput}
            onChange={(e) => setNewFolderInput(e.target.value)}
            placeholder="e.g. components"
            aria-label="New folder path"
            className="w-full rounded border border-indigo-500 bg-slate-950 px-2 py-1 font-mono text-xs text-white outline-none"
          />
        </form>
      )}

      <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
        {topLevelFolders.map((f) => renderFolder(f, 0))}
        {topLevelFiles.map((f) => renderFile(f, 0))}
      </div>
    </aside>
  );
}
