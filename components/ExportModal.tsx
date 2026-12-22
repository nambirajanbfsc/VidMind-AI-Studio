import React, { useState, useCallback } from 'react';
import { SOCIAL_PLATFORMS } from '../constants';
import {
  generateTextContent,
  parseJsonResponse,
  generateAiImage,
  exportGeneratedContent,
  convertDataUrlToPng,
} from '../services/aiService';
import { GenerationResult } from '../types';
import {
  ArrowDownTrayIcon,
  XMarkIcon,
  SparklesIcon,
  DocumentDuplicateIcon,
} from './icons';

interface ExportModalProps {
  item: GenerationResult;
  initialTitle: string;
  initialDescription: string;
  initialHashtags: string[];
  onClose: () => void;
}

const ExportModal: React.FC<ExportModalProps> = ({
  item,
  initialTitle,
  initialDescription,
  initialHashtags,
  onClose,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(
    item.storyboard || item.sourcePrompt || initialDescription
  );
  const [hashtags, setHashtags] = useState(
    initialHashtags && Array.isArray(initialHashtags) ? initialHashtags.join(' ') : ''
  );
  const [selectedPlatform, setSelectedPlatform] = useState(SOCIAL_PLATFORMS[0]);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState(false);
  const [isGeneratingPng, setIsGeneratingPng] = useState(false);
  const [pngImageUrl, setPngImageUrl] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState('');
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const isProductVideoAd =
    item.type === 'video' && item.title?.toLowerCase().includes('product ad');

  const getItemTypeLabel = () => {
    switch (item.type) {
      case 'song':
        return 'Song';
      case 'aiGeneratedImage':
        return item.title.toLowerCase().includes('pixel art') ? 'Pixel Art' : 'AI Image';
      case 'video':
        return isProductVideoAd ? 'Product Video Ad' : 'Video';
      case 'prompt':
        return 'Prompt';
      case 'enhancementSuggestions':
        return 'Enhancement Suggestion';
      case 'narrationPackage':
        return 'Narration Package';
      default:
        return 'Content';
    }
  };
  const itemTypeLabel = getItemTypeLabel();

  const buildExportText = () => {
    if (item.type === 'narrationPackage') {
      return `# ${title}\n\n## Voice Style Prompt\n\n${
        item.voiceStylePrompt || 'N/A'
      }\n\n## Original Script\n\n${
        item.originalScript || 'N/A'
      }\n\n## Translated Script\n\n${
        item.translatedScript || 'N/A'
      }\n\n---\n${hashtags}`.trim();
    }
    if (item.type === 'video' && item.storyboard) {
      return `# ${title}\n\n## Storyboard\n\n${item.storyboard}\n\n## Social Post\n\n${description}\n\n${hashtags}`.trim();
    }
    if (item.type === 'aiGeneratedImage' && item.sourcePrompt) {
      return `# ${title}\n\n## Source Prompt\n\n${item.sourcePrompt}\n\n## Social Post\n\n${description}\n\n${hashtags}`.trim();
    }
    return `# ${title}\n\n${description}\n\n${hashtags}`.trim();
  };

  const handleRegenerateSocialPost = useCallback(async () => {
    setIsGeneratingSocial(true);
    setCopySuccess('');
    if (!title.trim() || !description.trim()) {
      setCopySuccess('Please fill in both title and description first.');
      setIsGeneratingSocial(false);
      return;
    }
    try {
      let contextForPrompt = description.substring(0, 200);
      if (item.type === 'narrationPackage') {
        contextForPrompt = `Original Script Excerpt: ${item.originalScript?.substring(
          0,
          100
        )}... Voice Style: ${item.voiceStylePrompt?.substring(0, 80)}...`;
      } else if (item.type === 'aiGeneratedImage' && item.sourcePrompt) {
        contextForPrompt = `This ${itemTypeLabel.toLowerCase()} was created from prompt: "${item.sourcePrompt.substring(
          0,
          100
        )}...". ${description.substring(0, 100)}`;
      } else if (item.type === 'video' && item.storyboard) {
        contextForPrompt = `Based on concept: "${item.storyboard.substring(0, 150)}...".`;
      }

      const promptContent = `Generate a catchy social media post for a ${itemTypeLabel.toLowerCase()} titled "${title}".
Context: ${contextForPrompt}
Platform: ${selectedPlatform}.
Include 3-5 relevant hashtags.
Return ONLY a JSON object with fields "description" (string) and "hashtags" (array of strings).`;

      const systemInstruction =
        'You are a social media marketing expert. Output ONLY valid JSON.';
      const responseText = await generateTextContent(
        promptContent,
        systemInstruction,
        null,
        'application/json'
      );

      const parsedData = parseJsonResponse<{
        description: string;
        hashtags: string[];
      }>(responseText);

      if (parsedData && parsedData.description && Array.isArray(parsedData.hashtags)) {
        setDescription(parsedData.description);
        setHashtags(
          parsedData.hashtags.map((h) => (h.startsWith('#') ? h : `#${h}`)).join(' ')
        );
      } else {
        setCopySuccess('Could not parse social post JSON. Try again.');
      }
    } catch (error) {
      setCopySuccess(
        `Failed to generate post: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
    setIsGeneratingSocial(false);
  }, [
    selectedPlatform,
    title,
    description,
    itemTypeLabel,
    item.type,
    item.originalScript,
    item.voiceStylePrompt,
    item.sourcePrompt,
    item.storyboard,
  ]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(buildExportText()).then(
      () => {
        setCopySuccess('Copied to clipboard.');
        setTimeout(() => setCopySuccess(''), 2200);
      },
      () => {
        setCopySuccess('Failed to copy.');
      }
    );
  };

  const handleDownload = async (url: string, filename: string) => {
    setDownloadError(null);
    if (!url) {
      setDownloadError('No downloadable file URL is available for this item.');
      return;
    }
    try {
      await exportGeneratedContent(url, filename);
    } catch (e) {
      setDownloadError(
        `Download failed: ${e instanceof Error ? e.message : 'Unknown error'}`
      );
    }
  };

  const handleDownloadMarkdown = async () => {
    const safeName = title.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 48) || 'export';
    const dataUrl = `data:text/markdown;charset=utf-8,${encodeURIComponent(
      buildExportText()
    )}`;
    await handleDownload(dataUrl, `${safeName}.md`);
  };

  const handleDownloadPng = async () => {
    const promptForPng = item.sourcePrompt;
    if (pngImageUrl) {
      await handleDownload(
        pngImageUrl,
        `${title.replace(/[^a-z0-9_-]+/gi, '_') || 'ai_image'}.png`
      );
      return;
    }

    setIsGeneratingPng(true);
    setDownloadError(null);
    try {
      let pngDataUrl: string;
      if (item.url && item.url.startsWith('data:image/')) {
        pngDataUrl = item.url.startsWith('data:image/png')
          ? item.url
          : await convertDataUrlToPng(item.url);
      } else if (promptForPng) {
        pngDataUrl = await generateAiImage(promptForPng, 'image/png');
      } else {
        throw new Error('No source image or prompt available for PNG export.');
      }
      setPngImageUrl(pngDataUrl);
      await handleDownload(
        pngDataUrl,
        `${title.replace(/[^a-z0-9_-]+/gi, '_') || 'ai_image'}.png`
      );
    } catch (error) {
      setDownloadError(
        `Failed to export PNG: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );
    }
    setIsGeneratingPng(false);
  };

  const safeName = title.replace(/[^a-z0-9_-]+/gi, '_') || 'export';

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-5 sm:p-6 w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 pb-3 border-b border-zinc-800">
          <h2 className="text-lg sm:text-xl font-semibold text-white">
            Export {itemTypeLabel}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition-colors"
            aria-label="Close export modal"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto pr-1 space-y-5">
          <div className="aspect-video bg-black border border-zinc-800 rounded-xl overflow-hidden flex items-center justify-center p-2">
            {item.type === 'song' && item.albumArtUrl ? (
              <img
                src={item.albumArtUrl}
                alt="Album Art Preview"
                className="max-w-[60%] max-h-full object-contain rounded-lg"
              />
            ) : item.type === 'video' && item.url ? (
              <video controls src={item.url} className="w-full h-full bg-black">
                Your browser does not support the video tag.
              </video>
            ) : item.type === 'narrationPackage' && item.conceptImageUrl ? (
              <img
                src={item.conceptImageUrl}
                alt="Concept Image Preview"
                className="w-full h-full object-contain"
              />
            ) : item.url && item.url.startsWith('data:image') ? (
              <img
                src={item.url}
                alt="Final Content Preview"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-zinc-400 p-4 text-sm text-center">
                Preview for {itemTypeLabel}. Use Copy Text or Download Markdown below.
              </div>
            )}
          </div>

          <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-3">
            <h3 className="text-sm font-semibold text-white">Social Post Generator</h3>
            <div>
              <label
                htmlFor="export-title"
                className="block text-xs font-medium text-zinc-400 mb-1"
              >
                {itemTypeLabel} Title
              </label>
              <input
                type="text"
                id="export-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label
                htmlFor="export-description"
                className="block text-xs font-medium text-zinc-400 mb-1"
              >
                {item.type === 'video' && item.storyboard
                  ? 'Storyboard / Post Draft'
                  : item.type === 'aiGeneratedImage' && item.sourcePrompt
                  ? 'Source Prompt / Post Draft'
                  : 'Description'}
              </label>
              <textarea
                id="export-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="export-hashtags"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Hashtags
                </label>
                <input
                  type="text"
                  id="export-hashtags"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label
                  htmlFor="export-platform"
                  className="block text-xs font-medium text-zinc-400 mb-1"
                >
                  Target Platform
                </label>
                <select
                  id="export-platform"
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 text-zinc-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {SOCIAL_PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={copyToClipboard}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <DocumentDuplicateIcon className="w-4 h-4" />
                <span>Copy Text</span>
              </button>
              <button
                type="button"
                onClick={handleRegenerateSocialPost}
                disabled={isGeneratingSocial}
                className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <SparklesIcon className="w-4 h-4" />
                <span>{isGeneratingSocial ? 'Generating...' : 'Draft Social Post'}</span>
              </button>
            </div>
            {copySuccess && (
              <p className="text-xs text-emerald-400 text-center">{copySuccess}</p>
            )}
          </div>

          <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-xl space-y-3">
            <h3 className="text-sm font-semibold text-white">Downloads</h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={handleDownloadMarkdown}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Download Markdown (.md)</span>
              </button>

              {item.type === 'aiGeneratedImage' && item.url?.startsWith('data:image') && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownload(
                        item.url,
                        `${safeName}.${item.url.startsWith('data:image/png') ? 'png' : 'jpg'}`
                      )
                    }
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <ArrowDownTrayIcon className="w-4 h-4" />
                    <span>
                      Download {item.url.startsWith('data:image/png') ? 'PNG' : 'JPG'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={isGeneratingPng}
                    className="flex-1 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    <ArrowDownTrayIcon className="w-4 h-4" />
                    <span>{isGeneratingPng ? 'Converting...' : 'Convert to PNG'}</span>
                  </button>
                </>
              )}

              {item.type === 'video' && item.url && (
                <button
                  type="button"
                  onClick={() => handleDownload(item.url, `${safeName}.mp4`)}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>Download Video (MP4)</span>
                </button>
              )}

              {item.type === 'narrationPackage' && item.conceptImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    handleDownload(item.conceptImageUrl!, `${safeName}_concept.jpg`)
                  }
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>Download Concept Image</span>
                </button>
              )}
            </div>
            {downloadError && (
              <p className="text-xs text-rose-300 text-center">{downloadError}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
