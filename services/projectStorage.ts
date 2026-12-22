import { CharacterProfile, GenerationResult, InputType, SavedProject } from '../types';

const STORAGE_KEY = 'vidmind_ai_studio_projects_v1';
const MAX_PROJECTS = 40;

const sortProjects = (projects: SavedProject[]): SavedProject[] =>
  [...projects].sort((a, b) => {
    const pinDiff = Number(Boolean(b.pinned)) - Number(Boolean(a.pinned));
    if (pinDiff !== 0) return pinDiff;
    return b.updatedAt - a.updatedAt;
  });

const safeReadRaw = (): SavedProject[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Failed to read saved projects from localStorage:', err);
    return [];
  }
};

const safeWriteRaw = (projects: SavedProject[]): boolean => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(sortProjects(projects).slice(0, MAX_PROJECTS))
    );
    return true;
  } catch (err) {
    console.warn('localStorage write failed, retrying with trimmed previews:', err);
    try {
      const trimmed = sortProjects(projects)
        .slice(0, Math.min(20, projects.length))
        .map((p) => ({
          ...p,
          result: {
            ...p.result,
            // Keep text data intact if large base64 imagery pushed over quota.
            url: p.result.url && p.result.url.length > 300_000 ? '' : p.result.url,
            albumArtUrl:
              p.result.albumArtUrl && p.result.albumArtUrl.length > 300_000
                ? undefined
                : p.result.albumArtUrl,
            conceptImageUrl:
              p.result.conceptImageUrl && p.result.conceptImageUrl.length > 300_000
                ? undefined
                : p.result.conceptImageUrl,
          },
        }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }
};

export const buildPreviewSnippet = (result: GenerationResult): string => {
  const raw =
    result.scriptContent ||
    result.analysisContent ||
    result.storyboard ||
    result.blogPostPackage?.content?.replace(/<[^>]+>/g, ' ').replace(/[#*`>]/g, '') ||
    result.presentationPackage?.slides?.[0]?.content ||
    result.translatedScript ||
    result.originalScript ||
    result.description ||
    result.sourcePrompt ||
    '';
  const normalized = raw.replace(/\s+/g, ' ').trim();
  return normalized.length > 160 ? `${normalized.slice(0, 157)}...` : normalized;
};

export const getSavedProjects = (): SavedProject[] => {
  return sortProjects(safeReadRaw());
};

export const saveProject = (
  inputType: InputType,
  result: GenerationResult,
  existingId?: string
): SavedProject => {
  const projects = safeReadRaw();
  const now = Date.now();
  const id =
    existingId ||
    `proj_${now}_${Math.random().toString(36).slice(2, 8)}`;

  const title = (result.title || inputType).trim() || inputType;
  const existingIndex = projects.findIndex((p) => p.id === id);
  const project: SavedProject = {
    id,
    title,
    inputType,
    snippet: buildPreviewSnippet(result),
    createdAt: existingIndex >= 0 ? projects[existingIndex].createdAt : now,
    updatedAt: now,
    pinned: existingIndex >= 0 ? projects[existingIndex].pinned : false,
    result,
  };

  if (existingIndex >= 0) {
    projects[existingIndex] = project;
  } else {
    projects.unshift(project);
  }

  safeWriteRaw(projects);
  return project;
};

export const renameProject = (id: string, newTitle: string): SavedProject[] => {
  const trimmed = newTitle.trim();
  if (!trimmed) return getSavedProjects();
  const projects = safeReadRaw().map((p) =>
    p.id === id
      ? {
          ...p,
          title: trimmed,
          updatedAt: Date.now(),
          result: { ...p.result, title: trimmed },
        }
      : p
  );
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const togglePinProject = (id: string): SavedProject[] => {
  const projects = safeReadRaw().map((p) =>
    p.id === id ? { ...p, pinned: !p.pinned } : p
  );
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const duplicateProject = (id: string): SavedProject[] => {
  const projects = safeReadRaw();
  const source = projects.find((p) => p.id === id);
  if (!source) return sortProjects(projects);
  const now = Date.now();
  const copyTitle = `${source.title} (Copy)`;
  const copy: SavedProject = {
    ...source,
    id: `proj_${now}_${Math.random().toString(36).slice(2, 8)}`,
    title: copyTitle,
    pinned: false,
    createdAt: now,
    updatedAt: now,
    result: {
      ...source.result,
      title: copyTitle,
    },
  };
  projects.unshift(copy);
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const deleteProject = (id: string): SavedProject[] => {
  const projects = safeReadRaw().filter((p) => p.id !== id);
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const deleteProjects = (ids: string[]): SavedProject[] => {
  const idSet = new Set(ids);
  const projects = safeReadRaw().filter((p) => !idSet.has(p.id));
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const bindCharactersToProject = (
  projectId: string,
  assignedCharacters: CharacterProfile[]
): SavedProject[] => {
  const projects = safeReadRaw().map((p) =>
    p.id === projectId
      ? {
          ...p,
          updatedAt: Date.now(),
          result: {
            ...p.result,
            assignedCharacters,
          },
        }
      : p
  );
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const toggleCharacterProjectBinding = (
  projectId: string,
  character: CharacterProfile
): SavedProject[] => {
  const projects = safeReadRaw().map((p) => {
    if (p.id !== projectId) return p;
    const current = p.result.assignedCharacters || [];
    const exists = current.some((c) => c.id === character.id);
    const nextAssigned = exists
      ? current.filter((c) => c.id !== character.id)
      : [...current, character];
    return {
      ...p,
      updatedAt: Date.now(),
      result: {
        ...p.result,
        assignedCharacters: nextAssigned,
      },
    };
  });
  safeWriteRaw(projects);
  return sortProjects(projects);
};

export const exportProjectsAsJson = (): string => {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    projects: getSavedProjects(),
  };
  return JSON.stringify(payload, null, 2);
};

export const importProjectsFromJson = (
  rawJson: string
): { imported: number; projects: SavedProject[] } => {
  const parsed = JSON.parse(rawJson);
  const incoming: unknown[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.projects)
    ? parsed.projects
    : [];

  const validIncoming = incoming.filter((item): item is SavedProject => {
    return (
      Boolean(item) &&
      typeof item === 'object' &&
      typeof (item as SavedProject).id === 'string' &&
      typeof (item as SavedProject).title === 'string' &&
      typeof (item as SavedProject).inputType === 'string' &&
      Boolean((item as SavedProject).result)
    );
  });

  const existing = safeReadRaw();
  const byId = new Map<string, SavedProject>(existing.map((p) => [p.id, p]));
  for (const proj of validIncoming) {
    byId.set(proj.id, {
      ...proj,
      snippet: proj.snippet || buildPreviewSnippet(proj.result),
      updatedAt: Number(proj.updatedAt) || Date.now(),
      createdAt: Number(proj.createdAt) || Date.now(),
      pinned: Boolean(proj.pinned),
    });
  }
  const merged = sortProjects(Array.from(byId.values()));
  safeWriteRaw(merged);
  return { imported: validIncoming.length, projects: merged };
};

export const formatRelativeTime = (timestamp: number): string => {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(timestamp).toLocaleDateString();
};
