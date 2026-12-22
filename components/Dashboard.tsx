import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PlusCircleIcon,
  PencilIcon,
  TrashIcon,
  SparklesIcon,
  DocumentTextIcon,
  FilmIcon,
  MicrophoneIcon,
  QueueListIcon,
  CheckIcon,
  XMarkIcon,
  ArrowDownTrayIcon,
  UploadIcon,
} from './icons';
import { InputType, SavedProject } from '../types';
import {
  deleteProject,
  exportProjectsAsJson,
  formatRelativeTime,
  getSavedProjects,
  importProjectsFromJson,
  renameProject,
} from '../services/projectStorage';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProjects(getSavedProjects());
  }, []);

  const showBackupNotice = (type: 'ok' | 'err', text: string) => {
    setBackupNotice({ type, text });
    setTimeout(() => setBackupNotice(null), 3500);
  };

  const handleExportBackup = () => {
    try {
      const json = exportProjectsAsJson();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `vidmind-projects-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showBackupNotice('ok', `Exported ${projects.length} project${projects.length === 1 ? '' : 's'} to JSON.`);
    } catch (err) {
      showBackupNotice('err', err instanceof Error ? err.message : 'Failed to export backup.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const result = importProjectsFromJson(text);
      setProjects(result.projects);
      showBackupNotice(
        'ok',
        `Imported ${result.imported} project${result.imported === 1 ? '' : 's'}.`
      );
    } catch (err) {
      showBackupNotice('err', err instanceof Error ? err.message : 'Invalid JSON backup file.');
    }
  };

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.inputType.toLowerCase().includes(q) ||
        p.snippet.toLowerCase().includes(q)
    );
  }, [projects, searchQuery]);

  const handleOpenProject = (project: SavedProject) => {
    navigate('/create', { state: { savedProject: project } });
  };

  const handleStartRename = (project: SavedProject) => {
    setEditingId(project.id);
    setEditingTitle(project.title);
    setConfirmDeleteId(null);
  };

  const handleSaveRename = (id: string) => {
    if (editingTitle.trim()) {
      setProjects(renameProject(id, editingTitle));
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleDelete = (id: string) => {
    setProjects(deleteProject(id));
    setConfirmDeleteId(null);
  };

  const quickTools = [
    {
      label: 'Idea to Script',
      desc: 'Draft video scripts fast',
      icon: DocumentTextIcon,
      type: InputType.IDEA_TO_SCRIPT,
    },
    {
      label: 'Video Analysis',
      desc: 'Analyze clips up to 18 MB',
      icon: FilmIcon,
      type: InputType.ENHANCE_VIDEO,
    },
    {
      label: 'Audio Transcribe',
      desc: 'Upload or record speech',
      icon: MicrophoneIcon,
      type: InputType.AUDIO_TRANSCRIBE,
    },
    {
      label: 'Slide Decks',
      desc: 'Full slides & speaker notes',
      icon: QueueListIcon,
      type: InputType.AI_PRESENTATION_ASSISTANT,
    },
  ];

  return (
    <div className="space-y-8">
      <section className="bg-zinc-900 border border-zinc-800 p-6 sm:p-8 rounded-2xl shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Your AI Creative Studio
            </h1>
            <p className="text-sm sm:text-base text-zinc-400">
              Write scripts, build shot-by-shot storyboards, analyze uploaded video clips, transcribe audio, and generate spoken WAV voiceovers. All finished projects save automatically in your browser.
            </p>
          </div>
          <Link
            to="/create"
            className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-sm transition-colors shrink-0"
          >
            <PlusCircleIcon className="w-5 h-5 mr-2" />
            New Project
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {quickTools.map((tool) => (
            <button
              key={tool.label}
              type="button"
              onClick={() => navigate('/create', { state: { savedProject: undefined, initialTool: tool.type } })}
              className="text-left p-4 rounded-xl bg-zinc-950/70 border border-zinc-800 hover:border-indigo-500/70 hover:bg-zinc-950 transition-colors flex items-start gap-3"
            >
              <span className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                <tool.icon className="w-5 h-5 text-indigo-400" />
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-white">{tool.label}</div>
                <div className="text-xs text-zinc-400 mt-0.5">{tool.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-xl font-semibold text-white">
            Saved Projects {projects.length > 0 && <span className="text-zinc-500 font-normal text-base">({projects.length})</span>}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {projects.length > 0 && (
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects..."
                className="w-full sm:w-56 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <UploadIcon className="w-4 h-4" />
              <span>Import JSON</span>
            </button>
            {projects.length > 0 && (
              <button
                type="button"
                onClick={handleExportBackup}
                className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Export JSON</span>
              </button>
            )}
          </div>
        </div>
        {backupNotice && (
          <div
            className={`text-xs px-3 py-2 rounded-lg border ${
              backupNotice.type === 'ok'
                ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                : 'bg-rose-950/50 border-rose-800 text-rose-300'
            }`}
          >
            {backupNotice.text}
          </div>
        )}

        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                    <span className="truncate font-medium text-indigo-300">{project.inputType}</span>
                    <span className="shrink-0">{formatRelativeTime(project.updatedAt)}</span>
                  </div>

                  {editingId === project.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveRename(project.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                        autoFocus
                        className="flex-1 bg-zinc-950 border border-indigo-500 rounded-md px-2 py-1 text-sm text-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveRename(project.id)}
                        className="p-1.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white"
                        aria-label="Save name"
                      >
                        <CheckIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-300"
                        aria-label="Cancel rename"
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpenProject(project)}
                      className="text-left text-base font-semibold text-white hover:text-indigo-300 transition-colors line-clamp-1 w-full"
                    >
                      {project.title}
                    </button>
                  )}

                  {project.snippet && (
                    <p className="text-xs text-zinc-400 line-clamp-3 leading-relaxed">
                      {project.snippet}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-800">
                  <button
                    type="button"
                    onClick={() => handleOpenProject(project)}
                    className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-indigo-600 text-xs font-medium text-white transition-colors"
                  >
                    Open in Studio
                  </button>

                  {confirmDeleteId === project.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(project.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleStartRename(project)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                        aria-label="Rename project"
                        title="Rename"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(project.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                        aria-label="Delete project"
                        title="Delete"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-14 px-6 bg-zinc-900/60 border border-dashed border-zinc-800 rounded-2xl">
            <SparklesIcon className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-base font-medium text-zinc-200 mb-1">
              {searchQuery ? 'No matching projects found' : 'No saved projects yet'}
            </h3>
            <p className="text-sm text-zinc-400 mb-5 max-w-sm mx-auto">
              {searchQuery
                ? 'Try clearing your search filter.'
                : 'Generate a script, storyboard, video analysis, presentation, or transcript and it will appear here automatically.'}
            </p>
            {!searchQuery && (
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors"
              >
                <PlusCircleIcon className="w-4 h-4" />
                Start Creating
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;