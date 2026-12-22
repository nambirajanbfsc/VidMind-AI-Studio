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
  StarIcon,
  Square2StackIcon,
  UsersIcon,
} from './icons';
import { CharacterProfile, InputType, SavedProject } from '../types';
import { TOOL_CATEGORIES } from '../constants';
import {
  deleteProject,
  deleteProjects,
  duplicateProject,
  exportProjectsAsJson,
  formatRelativeTime,
  getSavedProjects,
  importProjectsFromJson,
  renameProject,
  toggleCharacterProjectBinding,
  togglePinProject,
} from '../services/projectStorage';
import {
  deleteCharacter,
  duplicateCharacter,
  getCharacters,
  importCharactersFromJson,
  resetCharactersToDefaults,
  saveCharacter,
} from '../services/characterStorage';
import CharacterAvatar from './CharacterAvatar';
import CharacterManagerModal from './CharacterManagerModal';

type SortMode = 'newest' | 'oldest' | 'title';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'pinned', label: 'Pinned' },
  ...TOOL_CATEGORIES.map((c) => ({
    id: c.id,
    label: c.label.replace(' (Paid Key)', ''),
  })),
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [characters, setCharacters] = useState<CharacterProfile[]>(() => getCharacters());
  const [dashboardView, setDashboardView] = useState<'projects' | 'characters'>('projects');
  const [showCharManager, setShowCharManager] = useState(false);
  const [managerCharId, setManagerCharId] = useState<string | null>(null);
  const [managerFocusProjectId, setManagerFocusProjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProjects(getSavedProjects());
    setCharacters(getCharacters());
  }, []);

  const openCharacterManager = (charId?: string | null, focusProjectId?: string | null) => {
    setManagerCharId(charId ?? characters[0]?.id ?? null);
    setManagerFocusProjectId(focusProjectId ?? null);
    setShowCharManager(true);
  };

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
      showBackupNotice(
        'ok',
        `Exported ${projects.length} project${projects.length === 1 ? '' : 's'} to JSON.`
      );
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
    const category = TOOL_CATEGORIES.find((c) => c.id === activeFilter);

    const list = projects.filter((p) => {
      if (activeFilter === 'pinned' && !p.pinned) return false;
      if (category && !category.tools.includes(p.inputType)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.inputType.toLowerCase().includes(q) ||
        p.snippet.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
      if (pinDiff !== 0) return pinDiff;
      if (sortMode === 'oldest') return a.updatedAt - b.updatedAt;
      if (sortMode === 'title') return a.title.localeCompare(b.title);
      return b.updatedAt - a.updatedAt;
    });
  }, [projects, searchQuery, activeFilter, sortMode]);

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
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    setConfirmDeleteId(null);
  };

  const handleTogglePin = (id: string) => {
    setProjects(togglePinProject(id));
  };

  const handleDuplicate = (id: string) => {
    setProjects(duplicateProject(id));
    showBackupNotice('ok', 'Project duplicated.');
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setConfirmBulkDelete(false);
  };

  const handleBulkDelete = () => {
    const count = selectedIds.length;
    setProjects(deleteProjects(selectedIds));
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    showBackupNotice('ok', `Deleted ${count} project${count === 1 ? '' : 's'}.`);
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

  const pinnedCount = projects.filter((p) => p.pinned).length;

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
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => openCharacterManager(characters[0]?.id || null, null)}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-100 text-sm font-medium rounded-xl transition-colors"
            >
              <UsersIcon className="w-4 h-4 text-indigo-400" />
              <span>Character Manager</span>
            </button>
            <Link
              to="/create"
              className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-sm transition-colors"
            >
              <PlusCircleIcon className="w-5 h-5 mr-2" />
              New Project
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {quickTools.map((tool) => (
            <button
              key={tool.label}
              type="button"
              onClick={() =>
                navigate('/create', {
                  state: { savedProject: undefined, initialTool: tool.type },
                })
              }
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
          <div className="flex items-center gap-3">
            <div className="inline-flex bg-zinc-900 border border-zinc-800 rounded-xl p-1 text-xs">
              <button
                type="button"
                onClick={() => setDashboardView('projects')}
                className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors ${
                  dashboardView === 'projects'
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Saved Projects ({projects.length})
              </button>
              <button
                type="button"
                onClick={() => setDashboardView('characters')}
                className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors inline-flex items-center gap-1.5 ${
                  dashboardView === 'characters'
                    ? 'bg-indigo-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <UsersIcon className="w-3.5 h-3.5" />
                <span>Characters &amp; Avatars ({characters.length})</span>
              </button>
            </div>
          </div>
          {dashboardView === 'projects' ? (
          <div className="flex flex-wrap items-center gap-2">
            {projects.length > 0 && (
              <>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="w-full sm:w-52 bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <select
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  aria-label="Sort projects"
                >
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                  <option value="title">Title A–Z</option>
                </select>
              </>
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
          ) : (
            <button
              type="button"
              onClick={() => openCharacterManager(null, null)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <UsersIcon className="w-4 h-4" />
              <span>Open Character Manager</span>
            </button>
          )}
        </div>

        {dashboardView === 'characters' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {characters.map((char) => {
              const boundCount = projects.filter((p) =>
                (p.result.assignedCharacters || []).some((ac) => ac.id === char.id)
              ).length;
              return (
                <div
                  key={char.id}
                  className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/60 rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <CharacterAvatar character={char} size="lg" />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold text-white truncate">
                          {char.name}
                        </h3>
                        {char.isCustom && (
                          <span className="text-[10px] text-indigo-300 bg-indigo-950/60 border border-indigo-800/70 px-1.5 py-0.5 rounded shrink-0">
                            Custom
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 truncate">{char.role}</p>
                      <p className="text-[11px] text-zinc-500 truncate">
                        Voice: {char.preferredVoice} · {char.defaultLanguage}
                      </p>
                      <p className="text-[11px] text-emerald-400/90 pt-0.5">
                        Bound to {boundCount} project{boundCount === 1 ? '' : 's'}
                      </p>
                    </div>
                  </div>
                  {char.catchphrase && (
                    <p className="text-xs text-indigo-300/90 italic line-clamp-2 bg-zinc-950/70 border border-zinc-800/80 rounded-lg px-3 py-2">
                      &ldquo;{char.catchphrase}&rdquo;
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-800">
                    <button
                      type="button"
                      onClick={() => openCharacterManager(char.id, null)}
                      className="text-xs bg-zinc-800 hover:bg-indigo-600 text-white font-medium px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Edit Avatar &amp; Voice
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        navigate('/create', {
                          state: {
                            savedProject: undefined,
                            initialTool: InputType.IDEA_TO_SCRIPT,
                            initialCharacterId: char.id,
                          },
                        })
                      }
                      className="text-xs bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      New Script
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {dashboardView === 'projects' && projects.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab.id;
                const label =
                  tab.id === 'pinned' && pinnedCount > 0
                    ? `${tab.label} (${pinnedCount})`
                    : tab.label;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                      isActive
                        ? 'bg-indigo-600/20 border-indigo-500 text-indigo-200'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {selectedIds.length > 0 && (
              <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5">
                <span className="text-xs text-zinc-300">
                  {selectedIds.length} selected
                </span>
                {confirmBulkDelete ? (
                  <>
                    <button
                      type="button"
                      onClick={handleBulkDelete}
                      className="text-xs bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 rounded-md font-medium"
                    >
                      Confirm Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(false)}
                      className="text-xs text-zinc-400 hover:text-white px-2 py-1"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setConfirmBulkDelete(true)}
                      className="text-xs text-rose-400 hover:text-rose-300 font-medium"
                    >
                      Delete Selected
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="text-xs text-zinc-400 hover:text-white"
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}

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

        {dashboardView === 'projects' && (filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredProjects.map((project) => {
              const isSelected = selectedIds.includes(project.id);
              return (
                <div
                  key={project.id}
                  className={`bg-zinc-900 border rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors ${
                    isSelected
                      ? 'border-indigo-500'
                      : project.pinned
                      ? 'border-amber-500/40'
                      : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(project.id)}
                          aria-label={`Select ${project.title}`}
                          className="h-3.5 w-3.5 rounded border-zinc-700 bg-zinc-950 text-indigo-500 focus:ring-indigo-500 shrink-0"
                        />
                        <span className="truncate font-medium text-indigo-300">
                          {project.inputType}
                        </span>
                      </div>
                      <span className="shrink-0">
                        {formatRelativeTime(project.updatedAt)}
                      </span>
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

                    {project.result.assignedCharacters && project.result.assignedCharacters.length > 0 && (
                      <div className="flex items-center gap-1.5 pt-1">
                        <div className="flex -space-x-1.5">
                          {project.result.assignedCharacters.slice(0, 4).map((c) => {
                            const live = characters.find((x) => x.id === c.id) || c;
                            return <CharacterAvatar key={c.id} character={live} size="xs" />;
                          })}
                        </div>
                        <span className="text-[11px] text-zinc-400 truncate">
                          {project.result.assignedCharacters.map((c) => c.name.split(' ')[0]).join(', ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-zinc-800">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenProject(project)}
                        className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-indigo-600 text-xs font-medium text-white transition-colors"
                      >
                        Open in Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => openCharacterManager(characters[0]?.id || null, project.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-[11px] text-zinc-200 transition-colors"
                        title="Bind characters and avatars to this project"
                      >
                        Bind Cast
                      </button>
                    </div>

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
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePin(project.id)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            project.pinned
                              ? 'text-amber-400 hover:text-amber-300 hover:bg-zinc-800'
                              : 'text-zinc-400 hover:text-amber-300 hover:bg-zinc-800'
                          }`}
                          aria-label={project.pinned ? 'Unpin project' : 'Pin project'}
                          title={project.pinned ? 'Unpin' : 'Pin to top'}
                        >
                          <StarIcon
                            className="w-4 h-4"
                            fill={project.pinned ? 'currentColor' : 'none'}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(project.id)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                          aria-label="Duplicate project"
                          title="Duplicate"
                        >
                          <Square2StackIcon className="w-4 h-4" />
                        </button>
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
              );
            })}
          </div>
        ) : (
          <div className="text-center py-14 px-6 bg-zinc-900/60 border border-dashed border-zinc-800 rounded-2xl">
            <SparklesIcon className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-base font-medium text-zinc-200 mb-1">
              {searchQuery || activeFilter !== 'all'
                ? 'No matching projects found'
                : 'No saved projects yet'}
            </h3>
            <p className="text-sm text-zinc-400 mb-5 max-w-sm mx-auto">
              {searchQuery || activeFilter !== 'all'
                ? 'Try clearing your search or selecting the All filter.'
                : 'Generate a script, storyboard, video analysis, presentation, or transcript and it will appear here automatically.'}
            </p>
            {!searchQuery && activeFilter === 'all' && (
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-colors"
              >
                <PlusCircleIcon className="w-4 h-4" />
                Start Creating
              </Link>
            )}
          </div>
        ))}
      </section>

      <CharacterManagerModal
        isOpen={showCharManager}
        onClose={() => {
          setShowCharManager(false);
          setManagerFocusProjectId(null);
        }}
        characters={characters}
        projects={projects}
        initialCharacterId={managerCharId}
        focusProjectId={managerFocusProjectId}
        onSaveCharacter={(profile) => setCharacters(saveCharacter(profile))}
        onDuplicateCharacter={(id) => {
          const res = duplicateCharacter(id);
          setCharacters(res.list);
          return res.created;
        }}
        onDeleteCharacter={(id) => setCharacters(deleteCharacter(id))}
        onImportCharacters={(jsonText) => {
          const res = importCharactersFromJson(jsonText);
          setCharacters(res.characters);
          return res.imported;
        }}
        onResetCharacters={() => setCharacters(resetCharactersToDefaults())}
        onToggleProjectBinding={(projectId, character) => {
          setProjects(toggleCharacterProjectBinding(projectId, character));
        }}
        onOpenProject={handleOpenProject}
        onUseInTool={(charId, tool) =>
          navigate('/create', {
            state: {
              savedProject: undefined,
              initialTool: tool,
              initialCharacterId: charId,
            },
          })
        }
      />
    </div>
  );
};

export default Dashboard;