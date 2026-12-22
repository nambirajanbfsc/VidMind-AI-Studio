import React, { useState, useEffect, useRef } from 'react';
import {
  SparklesIcon,
  SpeakerWaveIcon,
  ArrowDownTrayIcon,
  MusicalNoteIcon,
  DocumentTextIcon,
  LightBulbIcon,
  CommandLineIcon,
  DocumentDuplicateIcon,
  PaintBrushIcon,
  PlayCircleIcon,
  ChatBubbleLeftRightIcon,
  ClipboardDocumentListIcon,
  QueueListIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
} from './icons';
import { GenerationResult } from '../types';
import {
  exportGeneratedContent,
  generateTextContent,
  generateVoiceoverAudio,
} from '../services/aiService';

interface EditingPreviewScreenProps {
  item: GenerationResult;
  onExport: () => void;
  onChatError: (error: string) => void;
  onUpdateResult?: (updated: GenerationResult) => void;
}

type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

const VOICE_OPTIONS: { value: VoiceName; label: string }[] = [
  { value: 'Kore', label: 'Kore (Balanced)' },
  { value: 'Puck', label: 'Puck (Upbeat)' },
  { value: 'Zephyr', label: 'Zephyr (Bright)' },
  { value: 'Charon', label: 'Charon (Deep)' },
  { value: 'Fenrir', label: 'Fenrir (Bold)' },
];

const DELIVERY_STYLES: { value: string; label: string; prompt: string }[] = [
  { value: 'default', label: 'Default', prompt: '' },
  {
    value: 'warm',
    label: 'Warm & Inspiring',
    prompt: 'Warm, inspiring, and genuinely encouraging delivery with natural pauses.',
  },
  {
    value: 'energetic',
    label: 'Energetic Host',
    prompt: 'Upbeat, energetic, enthusiastic host delivery with crisp pacing.',
  },
  {
    value: 'calm',
    label: 'Calm Narrator',
    prompt: 'Calm, steady, thoughtful documentary narrator tone.',
  },
  {
    value: 'news',
    label: 'News Anchor',
    prompt: 'Clear, authoritative, well-paced broadcast news anchor delivery.',
  },
  {
    value: 'dramatic',
    label: 'Dramatic Storyteller',
    prompt: 'Expressive, cinematic storytelling with dynamic emphasis and suspense.',
  },
];

const VOICE_LANGUAGES: { value: string; label: string }[] = [
  { value: 'en-US', label: 'English (US)' },
  { value: 'en-IN', label: 'English (India)' },
  { value: 'es-ES', label: 'Spanish' },
  { value: 'fr-FR', label: 'French' },
  { value: 'de-DE', label: 'German' },
  { value: 'hi-IN', label: 'Hindi' },
  { value: 'ta-IN', label: 'Tamil' },
  { value: 'ja-JP', label: 'Japanese' },
  { value: 'ko-KR', label: 'Korean' },
];

const REWRITE_ACTIONS: { id: string; label: string; instruction: string }[] = [
  {
    id: 'shorter',
    label: 'Shorter',
    instruction:
      'Make this text noticeably tighter and more concise (about 30-40% shorter) while keeping all key ideas and structure.',
  },
  {
    id: 'punchy',
    label: 'More Punchy',
    instruction:
      'Rewrite this text to be sharper, more engaging, and punchier with stronger hooks and vivid active language.',
  },
  {
    id: 'professional',
    label: 'Professional Tone',
    instruction:
      'Polish this text into a clear, confident, professional tone suitable for business or executive audiences.',
  },
  {
    id: 'expand',
    label: 'Expand',
    instruction:
      'Expand this text with richer details, concrete examples, and smoother transitions while preserving the original intent.',
  },
];

const EDITABLE_TYPES = [
  'script',
  'blogPostPackage',
  'contentAnalysisReport',
  'song',
  'enhancementSuggestions',
  'prompt',
];

const EditingPreviewScreen: React.FC<EditingPreviewScreenProps> = ({
  item,
  onExport,
  onChatError,
  onUpdateResult,
}) => {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [isRewriting, setIsRewriting] = useState<string | null>(null);

  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [voiceMode, setVoiceMode] = useState<'single' | 'dialogue'>('single');
  const [selectedVoice, setSelectedVoice] = useState<VoiceName>('Kore');
  const [secondaryVoice, setSecondaryVoice] = useState<VoiceName>('Puck');
  const [deliveryStyle, setDeliveryStyle] = useState<string>('default');
  const [voiceLanguage, setVoiceLanguage] = useState<string>('en-US');
  const ttsUrlRef = useRef<string | null>(null);

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  useEffect(() => {
    setTtsError(null);
    setIsEditing(false);
    setDraftText('');
  }, [item.title, item.type]);

  useEffect(() => {
    return () => {
      if (ttsUrlRef.current) {
        URL.revokeObjectURL(ttsUrlRef.current);
        ttsUrlRef.current = null;
      }
    };
  }, []);

  const getScriptContent = (): string | undefined => {
    if (item.scriptContent) return item.scriptContent;
    if (item.url && item.url.startsWith('data:text/plain')) {
      try {
        return decodeURIComponent(item.url.split(',')[1]);
      } catch {
        return item.description;
      }
    }
    return item.description;
  };

  const getEditableText = (): string => {
    switch (item.type) {
      case 'script':
        return getScriptContent() || '';
      case 'blogPostPackage':
        return item.blogPostPackage?.content || item.description || '';
      case 'contentAnalysisReport':
        return item.analysisContent || item.description || '';
      case 'song':
        return item.scriptContent || item.description || '';
      case 'enhancementSuggestions':
      case 'prompt':
        return item.description || '';
      default:
        return '';
    }
  };

  const applyUpdatedText = (newText: string, feedback: string) => {
    let updated: GenerationResult = { ...item };
    const encoded = `data:text/plain;charset=utf-8,${encodeURIComponent(newText)}`;

    switch (item.type) {
      case 'script':
        updated = {
          ...item,
          scriptContent: newText,
          url: encoded,
          ...(item.storyboard ? { storyboard: newText } : {}),
        };
        break;
      case 'blogPostPackage':
        updated = {
          ...item,
          description: newText,
          blogPostPackage: item.blogPostPackage
            ? { ...item.blogPostPackage, content: newText }
            : { title: item.title, content: newText, metaDescription: '', keywords: [] },
        };
        break;
      case 'contentAnalysisReport':
        updated = {
          ...item,
          analysisContent: newText,
          description: newText,
        };
        break;
      case 'song':
        updated = {
          ...item,
          scriptContent: newText,
          description: newText,
        };
        break;
      case 'enhancementSuggestions':
      case 'prompt':
        updated = {
          ...item,
          description: newText,
          url: encoded,
        };
        break;
      default:
        return;
    }

    onUpdateResult?.(updated);
    showToast(feedback);
  };

  const handleStartEdit = () => {
    setDraftText(getEditableText());
    setIsEditing(true);
  };

  const handleSaveEdit = () => {
    applyUpdatedText(draftText, 'Changes saved to project.');
    setIsEditing(false);
  };

  const handleRewrite = async (action: (typeof REWRITE_ACTIONS)[number]) => {
    const sourceText = isEditing ? draftText : getEditableText();
    if (!sourceText.trim()) {
      showToast('Nothing to rewrite yet.');
      return;
    }
    setIsRewriting(action.id);
    try {
      const prompt = `${action.instruction}\nReturn ONLY the rewritten text without extra commentary or markdown code fences.\n\n---\n${sourceText}`;
      const rewritten = await generateTextContent(
        prompt,
        'You are a sharp editor. Preserve formatting intent and return only the improved text.'
      );
      const cleaned = rewritten.trim();
      if (!cleaned) {
        throw new Error('The rewrite returned empty text.');
      }
      if (isEditing) {
        setDraftText(cleaned);
        applyUpdatedText(cleaned, `Updated (${action.label}) & saved.`);
      } else {
        applyUpdatedText(cleaned, `Rewritten (${action.label}) & saved.`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to rewrite text.';
      onChatError(msg);
      showToast(msg);
    } finally {
      setIsRewriting(null);
    }
  };

  const handleGenerateVoiceover = async (textToSpeak: string | undefined) => {
    const cleaned = textToSpeak?.replace(/<[^>]+>/g, ' ').trim();
    if (!cleaned) {
      setTtsError('No text available to convert to voiceover audio.');
      return;
    }
    setIsGeneratingTts(true);
    setTtsError(null);
    try {
      if (ttsUrlRef.current) {
        URL.revokeObjectURL(ttsUrlRef.current);
        ttsUrlRef.current = null;
      }
      const presetPrompt =
        DELIVERY_STYLES.find((s) => s.value === deliveryStyle)?.prompt ||
        item.voiceStylePrompt;
      const url = await generateVoiceoverAudio(cleaned, {
        voice: selectedVoice,
        secondaryVoice: voiceMode === 'dialogue' ? secondaryVoice : undefined,
        mode: voiceMode,
        style: presetPrompt || undefined,
        language: voiceLanguage,
      });
      ttsUrlRef.current = url;
      setTtsAudioUrl(url);
      showToast('Voiceover ready.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Failed to generate voiceover audio.';
      setTtsError(msg);
      onChatError(msg);
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const getItemSpecificIcon = () => {
    switch (item.type) {
      case 'script':
        return DocumentTextIcon;
      case 'video':
        return PlayCircleIcon;
      case 'song':
        return MusicalNoteIcon;
      case 'aiGeneratedImage':
        return PaintBrushIcon;
      case 'presentationPackage':
        return QueueListIcon;
      case 'blogPostPackage':
        return DocumentTextIcon;
      case 'enhancementSuggestions':
        return LightBulbIcon;
      case 'prompt':
        return CommandLineIcon;
      case 'narrationPackage':
        return ChatBubbleLeftRightIcon;
      case 'contentAnalysisReport':
        return ClipboardDocumentListIcon;
      default:
        return SparklesIcon;
    }
  };
  const ItemIcon = getItemSpecificIcon();

  const getTitle = () => {
    if (item.title) return item.title;
    switch (item.type) {
      case 'script':
        return 'Generated Script';
      case 'video':
        return 'Video Preview';
      case 'song':
        return 'Song Lyrics & Plan';
      case 'aiGeneratedImage':
        return 'AI Generated Image';
      case 'presentationPackage':
        return item.presentationPackage?.presentationTitle || 'AI Presentation';
      case 'blogPostPackage':
        return item.blogPostPackage?.title || 'AI Blog Post';
      case 'enhancementSuggestions':
        return 'Video Enhancement Suggestions';
      case 'prompt':
        return 'Generated Prompt';
      case 'narrationPackage':
        return 'Narration Package';
      case 'contentAnalysisReport':
        return 'Content Analysis Report';
      default:
        return 'Generated Content';
    }
  };

  const showExportButton = ['aiGeneratedImage', 'video', 'narrationPackage'].includes(
    item.type
  );
  const isEditableType = EDITABLE_TYPES.includes(item.type);

  const handleCopy = async (textToCopy: string | undefined, typeLabel: string) => {
    if (!textToCopy || textToCopy.trim() === '') {
      showToast(`No content to copy for ${typeLabel}.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(textToCopy);
      showToast(`${typeLabel} copied.`);
    } catch {
      showToast(`Failed to copy ${typeLabel}.`);
    }
  };

  const handleDownloadFile = async (
    text: string | undefined,
    filenameBase: string,
    ext: 'txt' | 'md'
  ) => {
    if (!text || !text.trim()) return;
    const safeName =
      filenameBase.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 48) || 'output';
    const content =
      ext === 'md'
        ? `# ${getTitle()}\n\n${text.trim()}\n${
            item.hashtags && item.hashtags.length > 0
              ? `\n---\n${item.hashtags.join(' ')}\n`
              : ''
          }`
        : text;
    const mime = ext === 'md' ? 'text/markdown' : 'text/plain';
    const dataUrl = `data:${mime};charset=utf-8,${encodeURIComponent(content)}`;
    await exportGeneratedContent(dataUrl, `${safeName}.${ext}`);
  };

  const buildPresentationMarkdown = () => {
    if (!item.presentationPackage?.slides) return '';
    return item.presentationPackage.slides
      .map(
        (s) =>
          `## Slide ${s.slideNumber}: ${s.title}\n\n${s.content}\n\n> **Speaker Notes:** ${
            s.speakerNotes || 'None'
          }`
      )
      .join('\n\n---\n\n');
  };

  const buildNarrationMarkdown = () => {
    const parts: string[] = [];
    if (item.voiceStylePrompt) parts.push(`## Voice Style\n\n${item.voiceStylePrompt}`);
    if (item.originalScript) parts.push(`## Original Script\n\n${item.originalScript}`);
    if (item.translatedScript)
      parts.push(`## Translated Script\n\n${item.translatedScript}`);
    return parts.join('\n\n');
  };

  const voiceoverSourceText =
    item.type === 'script'
      ? isEditing
        ? draftText
        : getScriptContent()
      : item.type === 'narrationPackage'
      ? item.translatedScript || item.originalScript
      : item.type === 'song'
      ? isEditing
        ? draftText
        : item.scriptContent || item.description
      : item.type === 'blogPostPackage'
      ? isEditing
        ? draftText
        : item.blogPostPackage?.content || item.description
      : item.type === 'enhancementSuggestions'
      ? isEditing
        ? draftText
        : item.description
      : item.type === 'presentationPackage'
      ? item.presentationPackage?.slides
          .map((s) => `${s.title}. ${s.speakerNotes || s.content}`)
          .join('\n\n')
      : undefined;

  const canUseVoiceover = Boolean(
    voiceoverSourceText &&
      [
        'script',
        'narrationPackage',
        'song',
        'blogPostPackage',
        'presentationPackage',
        'enhancementSuggestions',
      ].includes(item.type)
  );

  const renderEditableToolbar = (copyLabel: string) => {
    const currentText = isEditing ? draftText : getEditableText();
    return (
      <div className="space-y-2.5">
        <div className="flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-sm font-semibold text-zinc-200">{copyLabel}</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                >
                  <CheckIcon className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                >
                  <XMarkIcon className="w-3.5 h-3.5" />
                  <span>Cancel</span>
                </button>
              </>
            ) : (
              onUpdateResult && (
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                >
                  <PencilIcon className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => handleDownloadFile(currentText, getTitle(), 'txt')}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>TXT</span>
            </button>
            <button
              type="button"
              onClick={() => handleDownloadFile(currentText, getTitle(), 'md')}
              className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <ArrowDownTrayIcon className="w-3.5 h-3.5" />
              <span>MD</span>
            </button>
            <button
              type="button"
              onClick={() => handleCopy(currentText, copyLabel)}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1"
            >
              <DocumentDuplicateIcon className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
          </div>
        </div>

        {onUpdateResult && (
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-medium text-zinc-400 mr-1">AI Rewrite:</span>
            {REWRITE_ACTIONS.map((action) => (
              <button
                key={action.id}
                type="button"
                disabled={Boolean(isRewriting)}
                onClick={() => handleRewrite(action)}
                className="text-[11px] bg-zinc-950 hover:bg-zinc-800 disabled:opacity-50 border border-zinc-700 text-zinc-200 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1"
              >
                <SparklesIcon className="w-3 h-3 text-indigo-400" />
                <span>{isRewriting === action.id ? 'Rewriting...' : action.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderEditableBody = (placeholder: string) => {
    if (isEditing) {
      return (
        <textarea
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          rows={14}
          placeholder={placeholder}
          className="w-full bg-zinc-950 border border-indigo-500/70 rounded-lg p-3 text-sm text-zinc-100 font-sans leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      );
    }
    return (
      <pre className="text-sm text-zinc-200 whitespace-pre-wrap font-sans leading-relaxed">
        {getEditableText() || placeholder}
      </pre>
    );
  };

  return (
    <div className="w-full h-full flex flex-col bg-zinc-950/60 border border-zinc-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <ItemIcon className="w-5 h-5 text-indigo-400 shrink-0" />
          <h2 className="text-base sm:text-lg font-semibold text-white truncate">
            {getTitle()}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {showExportButton && (
            <button
              type="button"
              onClick={onExport}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              <span>Export</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {isEditableType && item.type !== 'song' && (
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-3">
            {renderEditableToolbar(
              item.type === 'script'
                ? 'Script & Storyboard'
                : item.type === 'blogPostPackage'
                ? 'Blog Post'
                : item.type === 'contentAnalysisReport'
                ? 'Analysis Report'
                : item.type === 'enhancementSuggestions'
                ? 'Video Enhancement Recommendations'
                : 'Generated Prompt'
            )}
            {item.type === 'blogPostPackage' && item.blogPostPackage?.featuredImageUrl && (
              <img
                src={item.blogPostPackage.featuredImageUrl}
                alt="Featured Blog Visual"
                className="w-full max-w-md mx-auto aspect-video object-contain rounded-lg bg-black"
              />
            )}
            {renderEditableBody('No content available.')}
          </div>
        )}

        {item.type === 'song' && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              {item.albumArtUrl && (
                <img
                  src={item.albumArtUrl}
                  alt="Album Art"
                  className="w-36 h-36 object-cover rounded-lg shadow-md shrink-0"
                />
              )}
              <div className="flex-1 min-w-0 w-full space-y-3">
                {renderEditableToolbar('Lyrics & Arrangement')}
                <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg max-h-80 overflow-y-auto">
                  {renderEditableBody('Song lyrics generated.')}
                </div>
                <p className="text-xs text-zinc-400">
                  Full musical track rendering requires Lyria 4 (billing-enabled API key). Use AI Voiceover below for a spoken read-through.
                </p>
              </div>
            </div>
          </div>
        )}

        {(item.type === 'video' || item.type === 'aiGeneratedImage') && (
          <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center">
            {item.url && (item.url.startsWith('http') || item.url.startsWith('data:')) ? (
              item.type === 'video' ? (
                <video controls src={item.url} className="w-full h-full bg-black">
                  Your browser does not support the video tag.
                </video>
              ) : (
                <img
                  src={item.url}
                  alt={item.title || 'AI Generated Image'}
                  className="w-full h-full object-contain"
                />
              )
            ) : (
              <div className="text-zinc-400 p-4 text-sm text-center">
                {item.type === 'video'
                  ? 'Video preview unavailable'
                  : 'Image preview unavailable'}
              </div>
            )}
          </div>
        )}

        {item.type === 'narrationPackage' && (
          <div className="space-y-3">
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  handleDownloadFile(buildNarrationMarkdown(), getTitle(), 'md')
                }
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                <span>Download MD</span>
              </button>
            </div>
            {item.conceptImageUrl && (
              <div className="aspect-video bg-black rounded-xl overflow-hidden border border-zinc-800 flex items-center justify-center">
                <img
                  src={item.conceptImageUrl}
                  alt="Concept"
                  className="w-full h-full object-contain"
                />
              </div>
            )}
            <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl">
              <div className="flex justify-between items-center mb-1.5">
                <h4 className="text-xs font-semibold text-zinc-300">Voice Style Prompt</h4>
                <button
                  type="button"
                  onClick={() => handleCopy(item.voiceStylePrompt, 'Voice Prompt')}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-2.5 py-1 rounded-md"
                >
                  Copy
                </button>
              </div>
              <pre className="text-xs text-zinc-300 whitespace-pre-wrap font-sans max-h-24 overflow-y-auto">
                {item.voiceStylePrompt || 'Not available.'}
              </pre>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl">
              <div className="flex justify-between items-center mb-1.5">
                <h4 className="text-xs font-semibold text-zinc-300">Original Script</h4>
                <button
                  type="button"
                  onClick={() => handleCopy(item.originalScript, 'Original Script')}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-2.5 py-1 rounded-md"
                >
                  Copy
                </button>
              </div>
              <pre className="text-xs text-zinc-200 whitespace-pre-wrap font-sans max-h-36 overflow-y-auto">
                {item.originalScript || 'Not available.'}
              </pre>
            </div>
            {item.translatedScript && (
              <div className="bg-zinc-900 border border-zinc-800 p-3.5 rounded-xl">
                <div className="flex justify-between items-center mb-1.5">
                  <h4 className="text-xs font-semibold text-zinc-300">Translated Script</h4>
                  <button
                    type="button"
                    onClick={() => handleCopy(item.translatedScript, 'Translated Script')}
                    className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-2.5 py-1 rounded-md"
                  >
                    Copy
                  </button>
                </div>
                <pre className="text-xs text-zinc-200 whitespace-pre-wrap font-sans max-h-36 overflow-y-auto">
                  {item.translatedScript}
                </pre>
              </div>
            )}
          </div>
        )}

        {item.type === 'presentationPackage' && item.presentationPackage?.slides && (
          <div className="space-y-3">
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() =>
                  handleDownloadFile(buildPresentationMarkdown(), getTitle(), 'md')
                }
                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5"
              >
                <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                <span>Download Deck (.md)</span>
              </button>
            </div>
            {item.presentationPackage.slides.map((slide, index) => (
              <div
                key={index}
                className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-semibold text-white">
                    Slide {slide.slideNumber}: {slide.title}
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        `${slide.title}\n\n${slide.content}\n\nNotes: ${slide.speakerNotes}`,
                        `Slide ${slide.slideNumber}`
                      )
                    }
                    className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-100 px-2.5 py-1 rounded-md"
                  >
                    Copy Slide
                  </button>
                </div>
                {slide.conceptImageUrl && (
                  <img
                    src={slide.conceptImageUrl}
                    alt={`Concept for ${slide.title}`}
                    className="w-full max-w-sm aspect-video object-contain rounded-lg bg-black"
                  />
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg">
                    <div className="text-xs font-medium text-zinc-400 mb-1">Slide Content</div>
                    <pre className="text-xs text-zinc-200 whitespace-pre-wrap font-sans">
                      {slide.content || 'No content.'}
                    </pre>
                  </div>
                  <div className="bg-zinc-950 border border-zinc-800 p-3 rounded-lg">
                    <div className="text-xs font-medium text-zinc-400 mb-1">Speaker Notes</div>
                    <pre className="text-xs text-zinc-300 whitespace-pre-wrap font-sans">
                      {slide.speakerNotes || 'No notes.'}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {canUseVoiceover && (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <SpeakerWaveIcon className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-semibold text-white">AI Voiceover (Gemini Audio)</h4>
              </div>
              <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-lg p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setVoiceMode('single')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    voiceMode === 'single'
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Single Voice
                </button>
                <button
                  type="button"
                  onClick={() => setVoiceMode('dialogue')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    voiceMode === 'dialogue'
                      ? 'bg-indigo-600 text-white'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  Dialogue (2 Speakers)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <label className="space-y-1">
                <span className="text-[11px] text-zinc-400 block">
                  {voiceMode === 'dialogue' ? 'Speaker 1 Voice' : 'Voice'}
                </span>
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value as VoiceName)}
                  className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.value} value={v.value}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>

              {voiceMode === 'dialogue' && (
                <label className="space-y-1">
                  <span className="text-[11px] text-zinc-400 block">Speaker 2 Voice</span>
                  <select
                    value={secondaryVoice}
                    onChange={(e) => setSecondaryVoice(e.target.value as VoiceName)}
                    className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {VOICE_OPTIONS.map((v) => (
                      <option key={v.value} value={v.value}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="space-y-1">
                <span className="text-[11px] text-zinc-400 block">Delivery Style</span>
                <select
                  value={deliveryStyle}
                  onChange={(e) => setDeliveryStyle(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {DELIVERY_STYLES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-zinc-400 block">Language</span>
                <select
                  value={voiceLanguage}
                  onChange={(e) => setVoiceLanguage(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 text-xs text-zinc-100 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {VOICE_LANGUAGES.map((l) => (
                    <option key={l.value} value={l.value}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {voiceMode === 'dialogue' && (
              <p className="text-[11px] text-zinc-400">
                Lines formatted as <span className="text-zinc-200 font-medium">Host: Hello...</span> and <span className="text-zinc-200 font-medium">Guest: Thanks...</span> will automatically alternate between Speaker 1 and Speaker 2.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleGenerateVoiceover(voiceoverSourceText)}
                disabled={isGeneratingTts}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <SpeakerWaveIcon className="w-4 h-4" />
                <span>
                  {isGeneratingTts
                    ? 'Synthesizing...'
                    : voiceMode === 'dialogue'
                    ? 'Generate Dialogue Audio'
                    : 'Generate Voiceover'}
                </span>
              </button>
            </div>

            {ttsError && (
              <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">
                {ttsError}
              </p>
            )}
            {ttsAudioUrl && (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <audio controls src={ttsAudioUrl} className="w-full" />
                <a
                  href={ttsAudioUrl}
                  download={`${getTitle().replace(/[^a-z0-9_-]+/gi, '_')}.wav`}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 text-white px-3 py-2 rounded-lg whitespace-nowrap"
                >
                  Download WAV
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {statusMessage && (
        <div className="fixed bottom-4 right-4 bg-zinc-900 border border-indigo-500 text-white text-xs py-2 px-4 rounded-lg shadow-lg z-[110]">
          {statusMessage}
        </div>
      )}
    </div>
  );
};

export default EditingPreviewScreen;
