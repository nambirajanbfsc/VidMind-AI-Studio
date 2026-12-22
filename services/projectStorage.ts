import { GenerationResult, InputType, SavedProject } from '../types';

const STORAGE_KEY = 'vidmind_ai_studio_projects_v1';
const MAX_PROJECTS = 40;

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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects.slice(0, MAX_PROJECTS)));
    return true;
  } catch (err) {
    console.warn('localStorage write failed, retrying with trimmed previews:', err);
    try {
      const trimmed = projects.slice(0, Math.min(20, projects.length)).map((p) => ({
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
    result.blogPostPackage?.content?.replace(/<[^>]+>/g, ' ') ||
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
  return safeReadRaw().sort((a, b) => b.updatedAt - a.updatedAt);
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
  const project: SavedProject = {
    id,
    title,
    inputType,
    snippet: buildPreviewSnippet(result),
    createdAt: now,
    updatedAt: now,
    result,
  };

  const existingIndex = projects.findIndex((p) => p.id === id);
  if (existingIndex >= 0) {
    project.createdAt = projects[existingIndex].createdAt;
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
  return projects.sort((a, b) => b.updatedAt - a.updatedAt);
};

export const deleteProject = (id: string): SavedProject[] => {
  const projects = safeReadRaw().filter((p) => p.id !== id);
  safeWriteRaw(projects);
  return projects.sort((a, b) => b.updatedAt - a.updatedAt);
};

export const exportProjectsAsJson = (): string => {
  const payload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    projects: getSavedProjects(),
  };
  return JSON.stringify(payload, null, 2);
};

export const importProjectsFromJson = (rawJson: string): { imported: number; projects: SavedProject[] } => {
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
    });
  }
  const merged = Array.from(byId.values()).sort((a, b) => b.updatedAt - a.updatedAt);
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
