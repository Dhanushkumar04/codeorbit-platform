'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  MULTI_FILE_TEMPLATES,
  ProjectVisibility,
  SavedProject,
  validateFolderPath,
  validateProjectPath,
} from '@codeorbit/shared';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface ConsoleEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error';
  message: string;
  timestamp: number;
}

interface WebPlaygroundState {
  projectId: string | null;
  projectTitle: string;
  visibility: ProjectVisibility;
  isOwner: boolean;
  isReadOnly: boolean;
  version: number;
  files: Record<string, string>;
  folders: string[];
  openTabs: string[];
  activeFile: string;
  dirtyFiles: string[];
  committedFiles: Record<string, string>;
  autoRun: boolean;
  viewport: ViewportMode;
  isFullscreenPreview: boolean;
  theme: 'vs-dark' | 'light';
  fontSize: number;
  channelId: string;
  runNonce: number;
  logs: ConsoleEntry[];
  isSaving: boolean;
  statusBanner: string | null;

  setProjectTitle: (title: string) => void;
  setVisibility: (visibility: ProjectVisibility) => void;
  openFile: (filePath: string) => void;
  closeTab: (filePath: string) => void;
  setFileContent: (filePath: string, content: string) => void;
  createFile: (rawPath: string) => { ok: boolean; error?: string };
  renameFile: (oldPath: string, newRawPath: string) => { ok: boolean; error?: string };
  deleteFile: (filePath: string) => void;
  createFolder: (rawFolder: string) => { ok: boolean; error?: string };
  renameFolder: (oldFolder: string, newRawFolder: string) => { ok: boolean; error?: string };
  deleteFolder: (folderPath: string) => void;
  importFiles: (files: Record<string, string>, title?: string) => void;

  runPreview: () => void;
  refreshPreview: () => void;
  toggleAutoRun: () => void;
  setViewport: (mode: ViewportMode) => void;
  toggleFullscreenPreview: () => void;
  toggleTheme: () => void;
  setFontSize: (size: number) => void;
  loadTemplate: (templateId: string) => void;
  resetPlayground: () => void;
  loadSavedProject: (project: SavedProject) => void;
  saveProject: () => Promise<{ ok: boolean; id?: string; error?: string }>;
  forkProject: () => void;
  clearBanner: () => void;
  appendLog: (entry: Omit<ConsoleEntry, 'id'>) => void;
  clearLogs: () => void;
}

const DEFAULT_TPL = MULTI_FILE_TEMPLATES[0];

function makeChannelId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `ch-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const useWebPlaygroundStore = create<WebPlaygroundState>()(
  persist(
    (set, get) => ({
      projectId: null,
      projectTitle: DEFAULT_TPL.title.replace(/^\d+\.\s*/, ''),
      visibility: 'PUBLIC_READONLY',
      isOwner: true,
      isReadOnly: false,
      version: 1,
      files: { ...DEFAULT_TPL.files },
      folders: [...DEFAULT_TPL.folders],
      openTabs: [DEFAULT_TPL.entryFile],
      activeFile: DEFAULT_TPL.entryFile,
      dirtyFiles: [],
      committedFiles: { ...DEFAULT_TPL.files },
      autoRun: true,
      viewport: 'desktop',
      isFullscreenPreview: false,
      theme: 'vs-dark',
      fontSize: 14,
      channelId: makeChannelId(),
      runNonce: 1,
      logs: [],
      isSaving: false,
      statusBanner: null,

      setProjectTitle: (projectTitle) => set({ projectTitle }),
      setVisibility: (visibility) => set({ visibility }),
      clearBanner: () => set({ statusBanner: null }),

      openFile: (filePath) => {
        const { files, openTabs } = get();
        if (!(filePath in files)) return;
        set({
          activeFile: filePath,
          openTabs: openTabs.includes(filePath) ? openTabs : [...openTabs, filePath],
        });
      },

      closeTab: (filePath) => {
        const { openTabs, activeFile } = get();
        if (openTabs.length <= 1) return;
        const nextTabs = openTabs.filter((t) => t !== filePath);
        const nextActive =
          activeFile === filePath ? nextTabs[nextTabs.length - 1] : activeFile;
        set({ openTabs: nextTabs, activeFile: nextActive });
      },

      setFileContent: (filePath, content) => {
        if (get().isReadOnly) return;
        set((s) => ({
          files: { ...s.files, [filePath]: content },
          dirtyFiles: s.dirtyFiles.includes(filePath)
            ? s.dirtyFiles
            : [...s.dirtyFiles, filePath],
        }));
      },

      createFile: (rawPath) => {
        if (get().isReadOnly) return { ok: false, error: 'Project is read-only. Fork to edit.' };
        const check = validateProjectPath(rawPath);
        if (!check.valid) return { ok: false, error: check.reason };
        const { files, openTabs } = get();
        if (check.normalized in files) {
          return { ok: false, error: 'A file with this path already exists.' };
        }
        set({
          files: { ...files, [check.normalized]: '' },
          openTabs: [...openTabs, check.normalized],
          activeFile: check.normalized,
          dirtyFiles: [...get().dirtyFiles, check.normalized],
        });
        return { ok: true };
      },

      renameFile: (oldPath, newRawPath) => {
        if (get().isReadOnly) return { ok: false, error: 'Project is read-only.' };
        const check = validateProjectPath(newRawPath);
        if (!check.valid) return { ok: false, error: check.reason };
        const { files, openTabs, activeFile, dirtyFiles } = get();
        if (!(oldPath in files)) return { ok: false, error: 'Source file not found.' };
        if (check.normalized in files && check.normalized !== oldPath) {
          return { ok: false, error: 'Target file already exists.' };
        }
        const nextFiles = { ...files };
        const content = nextFiles[oldPath];
        delete nextFiles[oldPath];
        nextFiles[check.normalized] = content;

        set({
          files: nextFiles,
          openTabs: openTabs.map((t) => (t === oldPath ? check.normalized : t)),
          activeFile: activeFile === oldPath ? check.normalized : activeFile,
          dirtyFiles: dirtyFiles.map((d) => (d === oldPath ? check.normalized : d)),
        });
        return { ok: true };
      },

      deleteFile: (filePath) => {
        if (get().isReadOnly) return;
        const { files, openTabs, activeFile, dirtyFiles } = get();
        const keys = Object.keys(files);
        if (keys.length <= 1) return; // keep at least 1 file
        const nextFiles = { ...files };
        delete nextFiles[filePath];
        const nextTabs = openTabs.filter((t) => t !== filePath);
        const remaining = Object.keys(nextFiles);
        const ensuredTabs = nextTabs.length > 0 ? nextTabs : [remaining[0]];
        set({
          files: nextFiles,
          openTabs: ensuredTabs,
          activeFile: activeFile === filePath ? ensuredTabs[0] : activeFile,
          dirtyFiles: dirtyFiles.filter((d) => d !== filePath),
        });
      },

      createFolder: (rawFolder) => {
        if (get().isReadOnly) return { ok: false, error: 'Project is read-only.' };
        const check = validateFolderPath(rawFolder);
        if (!check.valid) return { ok: false, error: check.reason };
        const { folders } = get();
        if (folders.includes(check.normalized)) {
          return { ok: false, error: 'Folder already exists.' };
        }
        set({ folders: [...folders, check.normalized] });
        return { ok: true };
      },

      renameFolder: (oldFolder, newRawFolder) => {
        if (get().isReadOnly) return { ok: false, error: 'Project is read-only.' };
        const check = validateFolderPath(newRawFolder);
        if (!check.valid) return { ok: false, error: check.reason };
        const { files, folders, openTabs, activeFile } = get();
        const prefix = `${oldFolder}/`;
        const nextPrefix = `${check.normalized}/`;

        const nextFiles: Record<string, string> = {};
        for (const [k, v] of Object.entries(files)) {
          nextFiles[k.startsWith(prefix) ? nextPrefix + k.slice(prefix.length) : k] = v;
        }
        const nextFolders = folders.map((f) =>
          f === oldFolder
            ? check.normalized
            : f.startsWith(prefix)
              ? nextPrefix + f.slice(prefix.length)
              : f
        );
        const nextTabs = openTabs.map((t) =>
          t.startsWith(prefix) ? nextPrefix + t.slice(prefix.length) : t
        );
        const nextActive = activeFile.startsWith(prefix)
          ? nextPrefix + activeFile.slice(prefix.length)
          : activeFile;

        set({
          files: nextFiles,
          folders: nextFolders,
          openTabs: nextTabs,
          activeFile: nextActive,
        });
        return { ok: true };
      },

      deleteFolder: (folderPath) => {
        if (get().isReadOnly) return;
        const { files, folders, openTabs, activeFile } = get();
        const prefix = `${folderPath}/`;
        const nextFiles: Record<string, string> = {};
        for (const [k, v] of Object.entries(files)) {
          if (!k.startsWith(prefix)) nextFiles[k] = v;
        }
        if (Object.keys(nextFiles).length === 0) return; // keep at least 1 file
        const nextFolders = folders.filter(
          (f) => f !== folderPath && !f.startsWith(prefix)
        );
        const nextTabs = openTabs.filter((t) => !t.startsWith(prefix));
        const remaining = Object.keys(nextFiles);
        const ensuredTabs = nextTabs.length > 0 ? nextTabs : [remaining[0]];
        set({
          files: nextFiles,
          folders: nextFolders,
          openTabs: ensuredTabs,
          activeFile: ensuredTabs.includes(activeFile) ? activeFile : ensuredTabs[0],
        });
      },

      importFiles: (importedFiles, title) => {
        const keys = Object.keys(importedFiles);
        const entry = keys.includes('index.html') ? 'index.html' : keys[0];
        const folderSet = new Set<string>();
        for (const k of keys) {
          const parts = k.split('/');
          for (let i = 1; i < parts.length; i++) {
            folderSet.add(parts.slice(0, i).join('/'));
          }
        }
        set((s) => ({
          projectId: null,
          projectTitle: title || 'Imported Project',
          isOwner: true,
          isReadOnly: false,
          files: importedFiles,
          committedFiles: importedFiles,
          folders: Array.from(folderSet),
          openTabs: [entry],
          activeFile: entry,
          dirtyFiles: [],
          channelId: makeChannelId(),
          runNonce: s.runNonce + 1,
          logs: [],
          statusBanner: `Imported ${keys.length} file(s) from ZIP.`,
        }));
      },

      runPreview: () => {
        const { files, runNonce } = get();
        set({
          committedFiles: { ...files },
          channelId: makeChannelId(),
          runNonce: runNonce + 1,
          logs: [],
        });
      },

      refreshPreview: () => {
        const { runNonce } = get();
        set({
          channelId: makeChannelId(),
          runNonce: runNonce + 1,
          logs: [],
        });
      },

      toggleAutoRun: () => set((s) => ({ autoRun: !s.autoRun })),
      setViewport: (viewport) => set({ viewport }),
      toggleFullscreenPreview: () =>
        set((s) => ({ isFullscreenPreview: !s.isFullscreenPreview })),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === 'vs-dark' ? 'light' : 'vs-dark' })),
      setFontSize: (fontSize) => set({ fontSize }),

      loadTemplate: (templateId) => {
        const tpl = MULTI_FILE_TEMPLATES.find((t) => t.id === templateId);
        if (!tpl) return;
        set((s) => ({
          projectId: null,
          projectTitle: tpl.title.replace(/^\d+\.\s*/, ''),
          isOwner: true,
          isReadOnly: false,
          files: { ...tpl.files },
          committedFiles: { ...tpl.files },
          folders: [...tpl.folders],
          openTabs: [tpl.entryFile],
          activeFile: tpl.entryFile,
          dirtyFiles: [],
          channelId: makeChannelId(),
          runNonce: s.runNonce + 1,
          logs: [],
        }));
      },

      resetPlayground: () => {
        set((s) => ({
          projectId: null,
          projectTitle: DEFAULT_TPL.title.replace(/^\d+\.\s*/, ''),
          isOwner: true,
          isReadOnly: false,
          files: { ...DEFAULT_TPL.files },
          committedFiles: { ...DEFAULT_TPL.files },
          folders: [...DEFAULT_TPL.folders],
          openTabs: [DEFAULT_TPL.entryFile],
          activeFile: DEFAULT_TPL.entryFile,
          dirtyFiles: [],
          channelId: makeChannelId(),
          runNonce: s.runNonce + 1,
          logs: [],
          statusBanner: null,
        }));
      },

      loadSavedProject: (project) => {
        const keys = Object.keys(project.files);
        const entry = keys.includes('index.html') ? 'index.html' : keys[0];
        set((s) => ({
          projectId: project.id,
          projectTitle: project.title,
          visibility: project.visibility,
          isOwner: project.isOwner,
          isReadOnly: !project.isOwner,
          version: project.version,
          files: { ...project.files },
          committedFiles: { ...project.files },
          folders: [...project.folders],
          openTabs: entry ? [entry] : [],
          activeFile: entry || '',
          dirtyFiles: [],
          channelId: makeChannelId(),
          runNonce: s.runNonce + 1,
          logs: [],
          statusBanner: project.isOwner
            ? `Loaded saved project "${project.title}" (v${project.version}).`
            : `Viewing shared project "${project.title}" (Read-Only).`,
        }));
      },

      saveProject: async () => {
        const { projectId, projectTitle, visibility, files, folders, isOwner } = get();
        set({ isSaving: true, statusBanner: null });
        try {
          const isUpdate = Boolean(projectId && isOwner);
          const url = isUpdate ? `/api/projects/${projectId}` : '/api/projects';
          const method = isUpdate ? 'PUT' : 'POST';

          const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              title: projectTitle || 'Untitled Project',
              visibility,
              files,
              folders,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            set({ isSaving: false, statusBanner: data.error || 'Failed to save project.' });
            return { ok: false, error: data.error };
          }
          const saved = data.project as SavedProject;
          set({
            projectId: saved.id,
            version: saved.version,
            isOwner: true,
            isReadOnly: false,
            dirtyFiles: [],
            isSaving: false,
            statusBanner: `Saved "${saved.title}" (v${saved.version}) — Share ID: ${saved.id}`,
          });
          return { ok: true, id: saved.id };
        } catch {
          set({ isSaving: false, statusBanner: 'Network error while saving project.' });
          return { ok: false, error: 'Network error' };
        }
      },

      forkProject: () => {
        set({
          projectId: null,
          projectTitle: `${get().projectTitle} (Fork)`,
          isOwner: true,
          isReadOnly: false,
          version: 1,
          statusBanner: 'Forked into your workspace. Click Save to create your own link.',
        });
      },

      appendLog: (entry) =>
        set((s) => ({
          logs: [
            ...s.logs.slice(-199),
            { ...entry, id: `${entry.timestamp}-${Math.random().toString(36).slice(2, 7)}` },
          ],
        })),

      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'codeorbit-multifile-playground',
      partialize: (state) => ({
        projectTitle: state.projectTitle,
        files: state.files,
        folders: state.folders,
        openTabs: state.openTabs,
        activeFile: state.activeFile,
        autoRun: state.autoRun,
        theme: state.theme,
        fontSize: state.fontSize,
      }),
    }
  )
);
