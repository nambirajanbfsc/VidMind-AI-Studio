
import React, { useState, useEffect } from 'react';
import { FilmIcon, PencilIcon, SparklesIcon, SpeakerWaveIcon, ArrowDownTrayIcon, MusicalNoteIcon, DocumentTextIcon, LightBulbIcon, CommandLineIcon, DocumentDuplicateIcon, PaintBrushIcon, ArrowUpCircleIcon, PlayCircleIcon, ChatBubbleLeftRightIcon, ClipboardDocumentListIcon, QueueListIcon } from './icons'; 
import { GenerationResult } from '../types';
import { generateVoiceoverAudio } from '../services/aiService';

interface EditingPreviewScreenProps {
  item: GenerationResult;
  onExport: () => void;
  onChatError: (error: string) => void; 
}

const EditingPreviewScreen: React.FC<EditingPreviewScreenProps> = ({ item, onExport, onChatError }) => {
  const [copySuccessMessage, setCopySuccessMessage] = useState<string | null>(null);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr'>('Kore');

  useEffect(() => {
    setTtsError(null);
    return () => {
      if (ttsAudioUrl) URL.revokeObjectURL(ttsAudioUrl);
    };
  }, [item]);

  const handleGenerateVoiceover = async (textToSpeak: string | undefined, styleHint?: string) => {
    const cleaned = textToSpeak?.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      setTtsError('No text available to convert to voiceover audio.');
      return;
    }
    setIsGeneratingTts(true);
    setTtsError(null);
    try {
      if (ttsAudioUrl) URL.revokeObjectURL(ttsAudioUrl);
      const url = await generateVoiceoverAudio(cleaned, {
        voice: selectedVoice,
        style: styleHint,
      });
      setTtsAudioUrl(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate voiceover audio.';
      setTtsError(msg);
      onChatError(msg);
    } finally {
      setIsGeneratingTts(false);
    }
  };

  const getItemSpecificIcon = () => {
    switch (item.type) {
      case 'script': return DocumentTextIcon;
      // AI Product Ad Creator now produces 'video'
      case 'video': return PlayCircleIcon; 
      case 'song': return MusicalNoteIcon;
      case 'aiGeneratedImage': return PaintBrushIcon;
      // productAdPackage is removed, this specific icon case won't be hit for Product Ad Creator now.
      // case 'productAdPackage': return TagIcon; 
      case 'presentationPackage': return QueueListIcon;
      case 'blogPostPackage': return DocumentTextIcon; 
      case 'enhancementSuggestions': return LightBulbIcon;
      case 'prompt': return CommandLineIcon;
      case 'narrationPackage': return ChatBubbleLeftRightIcon;
      case 'contentAnalysisReport': return ClipboardDocumentListIcon; 
      default: return SparklesIcon; 
    }
  };
  const ItemIcon = getItemSpecificIcon();

  const getTitle = () => {
    // Title might be set directly in GenerationResult.title by CreationWorkflow
    if (item.title) return item.title;

    switch (item.type) {
      case 'script': return "Generated Script";
      case 'video': return "Video Preview"; // Generic, specific title set in CreationWorkflow
      case 'song': return "Song Preview";
      case 'aiGeneratedImage': return "AI Generated Image";
      case 'presentationPackage': return item.presentationPackage?.presentationTitle || "AI Presentation Package";
      case 'blogPostPackage': return item.blogPostPackage?.title || "AI Blog Post"; 
      case 'enhancementSuggestions': return "Enhancement Suggestions";
      case 'prompt': return "Generated Prompt";
      case 'narrationPackage': return "VoiceStyleSync Narration Package";
      case 'contentAnalysisReport': return "Content Analysis Report"; 
      default: return "AI Generated Content";
    }
  };

  const showExportButton = ![
      'script', 
      'enhancementSuggestions', 
      'prompt',
      'contentAnalysisReport',
      'presentationPackage', // Package types usually mean multiple downloadable/copyable parts, not one "export"
      'blogPostPackage' // Same as above
  ].includes(item.type);


  const handleCopy = async (textToCopy: string | undefined, typeLabel: string) => {
    if (!textToCopy || textToCopy.trim() === '') {
      setCopySuccessMessage(`No content to copy for ${typeLabel}.`);
      setTimeout(() => setCopySuccessMessage(null), 3000);
      return;
    }
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopySuccessMessage(`${typeLabel} copied to clipboard!`);
    } catch (err) {
      console.error('Failed to copy: ', err);
      setCopySuccessMessage(`Failed to copy ${typeLabel}. See console for details.`);
    }
    setTimeout(() => setCopySuccessMessage(null), 3000);
  };
  
  const getScriptContentToCopy = (): string | undefined => {
    if (item.scriptContent) return item.scriptContent;
    if (item.url && item.url.startsWith('data:text/plain')) {
      try {
        return decodeURIComponent(item.url.split(',')[1]);
      } catch (e) {
        console.error("Error decoding script content from data URL:", e);
        return item.description; 
      }
    }
    return item.description; 
  }

  const getArticleContentToCopy = (): string | undefined => { 
    if (item.type === 'blogPostPackage' && item.blogPostPackage?.content) return item.blogPostPackage.content; 
    return item.description; 
  }
  
  const getContentAnalysisReportToCopy = (): string | undefined => { 
    if (item.analysisContent) return item.analysisContent;
    return item.description; 
  }


  return (
    <div className="w-full h-full flex flex-col bg-violet-800 rounded-lg overflow-hidden shadow-2xl">
      <div className="p-4 border-b border-violet-700 flex items-center justify-between">
         <div className="flex items-center space-x-3">
            <ItemIcon className="w-6 h-6 text-pink-400" />
            <h2 className="text-xl font-semibold text-pink-300 truncate">{getTitle()}</h2>
         </div>
         {showExportButton && (
            <button 
                onClick={onExport}
                className="bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1 shadow-sm"
            >
                <ArrowDownTrayIcon className="w-4 h-4" />
                <span>Export</span>
            </button>
        )}
      </div>

      <div className="flex-grow p-4 space-y-4 overflow-y-auto">
        {item.type === 'script' && (
          <div className="bg-violet-900 p-4 rounded-md h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold text-pink-200">Script Content:</h3>
                <button 
                onClick={() => handleCopy(getScriptContentToCopy(), 'Script')}
                title="Copy Script"
                className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1"
                >
                    <DocumentDuplicateIcon className="w-4 h-4" />
                    <span>Copy Script</span>
                </button>
            </div>
            <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans">
              {getScriptContentToCopy() || "No script content available."}
            </pre>
          </div>
        )}

        {item.type === 'blogPostPackage' && ( 
          <div className="bg-violet-900 p-4 rounded-md h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold text-pink-200">Blog Post Content:</h3>
                <button 
                onClick={() => handleCopy(getArticleContentToCopy(), 'Blog Post')}
                title={'Copy Blog Post'}
                className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1"
                >
                    <DocumentDuplicateIcon className="w-4 h-4" />
                    <span>Copy Content</span>
                </button>
            </div>
            {item.blogPostPackage?.featuredImageUrl && (
                <img 
                    src={item.blogPostPackage.featuredImageUrl} 
                    alt="Featured Blog Image" 
                    className="w-full max-w-md mx-auto aspect-video object-contain rounded-md mb-3 bg-black"
                />
            )}
            <div className="text-sm text-gray-200 whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: (getArticleContentToCopy() || "No content available.").replace(/\n/g, "<br />") }}>
            </div>
          </div>
        )}

        {item.type === 'contentAnalysisReport' && ( 
          <div className="bg-violet-900 p-4 rounded-md h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold text-pink-200">Content Analysis Report:</h3>
                <button 
                onClick={() => handleCopy(getContentAnalysisReportToCopy(), 'Analysis Report')}
                title="Copy Analysis Report"
                className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1"
                >
                    <DocumentDuplicateIcon className="w-4 h-4" />
                    <span>Copy Report</span>
                </button>
            </div>
            <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans">
              {getContentAnalysisReportToCopy() || "No analysis report available."}
            </pre>
          </div>
        )}
        
        {item.type === 'song' && (
          <div className="bg-violet-900 rounded-md overflow-hidden shadow-lg p-4 space-y-4">
            <div className="flex flex-col sm:flex-row items-start gap-4">
              {item.albumArtUrl && (
                <img src={item.albumArtUrl} alt="Album Art" className="w-36 h-36 object-cover rounded-md shadow-lg shrink-0" />
              )}
              <div className="flex-1 min-w-0 w-full">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-xl font-semibold text-pink-300 truncate">{item.title || "Untitled Song"}</h3>
                  <button
                    onClick={() => handleCopy(item.scriptContent || item.description, 'Lyrics')}
                    className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1 shrink-0"
                  >
                    <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                    <span>Copy Lyrics</span>
                  </button>
                </div>
                <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans bg-violet-800/50 p-3 rounded-md max-h-64 overflow-y-auto">
                  {item.scriptContent || item.description || "AI Song lyrics generated."}
                </pre>
                <p className="text-xs text-violet-300 mt-2">
                  Full musical track rendering requires Lyria 4 (billing-enabled API key). You can generate a spoken vocal read-through below using Gemini Audio.
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Updated to handle video generated by AI Product Ad Creator */}
        {(item.type === 'video' || item.type === 'aiGeneratedImage') && (
          <div className="space-y-3">
             {item.storyboard && item.type === 'video' && (item.title?.toLowerCase().includes("product ad")) && (
                <div className="bg-violet-900 p-3 rounded-md max-h-32 overflow-y-auto">
                    <h4 className="text-sm font-semibold text-pink-200 mb-1">Generated Video Prompt (for veo-3.0-generate-preview):</h4>
                    <pre className="text-xs text-gray-200 whitespace-pre-wrap">{item.storyboard}</pre>
                </div>
            )}
            <div className={`aspect-video bg-black rounded-md overflow-hidden shadow-lg`}>
              { (item.url && (item.url.startsWith('http') || item.url.startsWith('data:'))) ? (
                 item.type === 'video' ? (
                    <video controls src={item.url} className="w-full h-full bg-black">
                        Your browser does not support the video tag.
                        <source src={item.url} type="video/mp4" />
                        Preview: <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-pink-400 hover:underline">{item.url}</a>
                    </video>
                 ) : ( // aiGeneratedImage
                    <img src={item.url} alt={item.title || "AI Generated Image"} className="w-full h-full object-contain" />
                 )
              ) : (
                <div className="text-gray-400 p-4 text-center flex items-center justify-center h-full">
                    {item.type === 'video' ? 'Video Preview Unavailable' : 'Image Preview Unavailable'}
                </div>
              )}
            </div>
          </div>
        )}


        {item.type === 'enhancementSuggestions' && (
          <div className="bg-violet-900 p-4 rounded-md h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold text-pink-200">AI Enhancement Suggestions:</h3>
                <button 
                onClick={() => handleCopy(item.description, 'Suggestions')}
                title="Copy Suggestions"
                className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1"
                >
                    <DocumentDuplicateIcon className="w-4 h-4" />
                    <span>Copy Suggestions</span>
                </button>
            </div>
            <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans">
              {item.description || "No suggestions available."}
            </pre>
          </div>
        )}

        {item.type === 'prompt' && (
          <div className="bg-violet-900 p-4 rounded-md h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-semibold text-pink-200">AI Generated Prompt:</h3>
                <button 
                onClick={() => handleCopy(item.description, 'Prompt')}
                title="Copy Prompt"
                className="bg-pink-500 hover:bg-pink-600 text-white text-xs px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1"
                >
                    <DocumentDuplicateIcon className="w-4 h-4" />
                    <span>Copy Prompt</span>
                </button>
            </div>
            <pre className="text-sm text-gray-200 whitespace-pre-wrap font-sans">
              {item.description || "No prompt content available."}
            </pre>
          </div>
        )}
        
        {item.type === 'narrationPackage' && (
          <div className="space-y-3">
            {item.conceptImageUrl && (
              <div className="aspect-video bg-black rounded-md overflow-hidden shadow-lg flex items-center justify-center">
                <img src={item.conceptImageUrl} alt="Concept Image" className="w-full h-full object-contain" />
              </div>
            )}
            <div className="bg-violet-900 p-3 rounded-md">
              <div className="flex justify-between items-center mb-1">
                <h4 className="text-md font-semibold text-pink-200">Voice Style Prompt:</h4>
                <button onClick={() => handleCopy(item.voiceStylePrompt, 'Voice Prompt')} title="Copy Voice Prompt" className="text-xs bg-pink-500 hover:bg-pink-600 text-white px-2 py-1 rounded-md transition-colors flex items-center space-x-1">
                    <DocumentDuplicateIcon className="w-3 h-3" /> <span>Copy</span>
                </button>
              </div>
              <pre className="text-xs text-gray-200 whitespace-pre-wrap font-sans max-h-24 overflow-y-auto">{item.voiceStylePrompt || "Not available."}</pre>
            </div>
            <div className="bg-violet-900 p-3 rounded-md">
               <div className="flex justify-between items-center mb-1">
                <h4 className="text-md font-semibold text-pink-200">Original Script:</h4>
                 <button onClick={() => handleCopy(item.originalScript, 'Original Script')} title="Copy Original Script" className="text-xs bg-pink-500 hover:bg-pink-600 text-white px-2 py-1 rounded-md transition-colors flex items-center space-x-1">
                    <DocumentDuplicateIcon className="w-3 h-3" /> <span>Copy</span>
                </button>
              </div>
              <pre className="text-xs text-gray-200 whitespace-pre-wrap font-sans max-h-32 overflow-y-auto">{item.originalScript || "Not available."}</pre>
            </div>
            {item.translatedScript && (
              <div className="bg-violet-900 p-3 rounded-md">
                 <div className="flex justify-between items-center mb-1">
                    <h4 className="text-md font-semibold text-pink-200">Translated Script:</h4>
                    <button onClick={() => handleCopy(item.translatedScript, 'Translated Script')} title="Copy Translated Script" className="text-xs bg-pink-500 hover:bg-pink-600 text-white px-2 py-1 rounded-md transition-colors flex items-center space-x-1">
                        <DocumentDuplicateIcon className="w-3 h-3" /> <span>Copy</span>
                    </button>
                </div>
                <pre className="text-xs text-gray-200 whitespace-pre-wrap font-sans max-h-32 overflow-y-auto">{item.translatedScript}</pre>
              </div>
            )}
          </div>
        )}


        {item.type === 'presentationPackage' && item.presentationPackage?.slides && (
          <div className="space-y-4">
            {item.presentationPackage.slides.map((slide, index) => (
              <div key={index} className="bg-violet-900 p-4 rounded-lg shadow-md">
                <h4 className="text-lg font-semibold text-pink-300 mb-2">
                  Slide {slide.slideNumber}: {slide.title}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    {slide.conceptImageUrl ? (
                      <img src={slide.conceptImageUrl} alt={`Concept for ${slide.title}`} className="w-full aspect-video object-contain rounded-md bg-black mb-2" />
                    ) : (
                      <div className="w-full aspect-video bg-black rounded-md flex items-center justify-center text-gray-500 mb-2">No Image</div>
                    )}
                  </div>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <h5 className="text-sm font-semibold text-gray-200">Content:</h5>
                        <button onClick={() => handleCopy(slide.content, `Slide ${slide.slideNumber} Content`)} title="Copy Content" className="text-xs bg-pink-500 hover:bg-pink-600 text-white px-2 py-1 rounded-md transition-colors flex items-center space-x-1">
                           <DocumentDuplicateIcon className="w-3 h-3" /> <span>Copy</span>
                        </button>
                      </div>
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans bg-violet-800/50 p-2 rounded max-h-28 overflow-y-auto">{slide.content || "No content."}</pre>
                    </div>
                    <div>
                       <div className="flex justify-between items-center mb-1">
                        <h5 className="text-sm font-semibold text-gray-200">Speaker Notes:</h5>
                        <button onClick={() => handleCopy(slide.speakerNotes, `Slide ${slide.slideNumber} Notes`)} title="Copy Notes" className="text-xs bg-pink-500 hover:bg-pink-600 text-white px-2 py-1 rounded-md transition-colors flex items-center space-x-1">
                           <DocumentDuplicateIcon className="w-3 h-3" /> <span>Copy</span>
                        </button>
                      </div>
                      <pre className="text-xs text-gray-300 whitespace-pre-wrap font-sans bg-violet-800/50 p-2 rounded max-h-20 overflow-y-auto">{slide.speakerNotes || "No notes."}</pre>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}


        {copySuccessMessage && (
          <div className="fixed bottom-4 right-4 bg-green-500 text-white text-sm py-2 px-4 rounded-md shadow-lg transition-opacity duration-300 z-[110]">
            {copySuccessMessage}
          </div>
        )}

        {/* Conceptual Tools/Timeline Section */}
        {(item.type === 'video' || item.type === 'aiGeneratedImage') && (
          <div className="h-20 bg-violet-700/50 rounded-md flex items-center justify-center text-violet-300">
            {item.type === 'aiGeneratedImage' ? 'Image Tools (Coming Soon)' : 'Video Timeline / Scene Editor (Conceptual - Coming Soon)'}
          </div>
        )}
        {/* Real Gemini TTS Voiceover Controls for text-based outputs */}
        {(['script', 'narrationPackage', 'song', 'blogPostPackage', 'presentationPackage'].includes(item.type)) && (
          <div className="bg-violet-900/80 border border-violet-700 rounded-md p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2">
                <SpeakerWaveIcon className="w-5 h-5 text-pink-400" />
                <h4 className="text-sm font-semibold text-pink-200">AI Voiceover (Gemini Audio)</h4>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value as 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr')}
                  className="bg-violet-700 border border-violet-600 text-xs text-white rounded-md px-2 py-1.5"
                >
                  <option value="Kore">Kore</option>
                  <option value="Puck">Puck</option>
                  <option value="Zephyr">Zephyr</option>
                  <option value="Charon">Charon</option>
                  <option value="Fenrir">Fenrir</option>
                </select>
                <button
                  onClick={() => {
                    const sourceText =
                      item.type === 'script'
                        ? getScriptContentToCopy()
                        : item.type === 'narrationPackage'
                        ? item.translatedScript || item.originalScript
                        : item.type === 'song'
                        ? item.scriptContent || item.description
                        : item.type === 'blogPostPackage'
                        ? getArticleContentToCopy()
                        : item.presentationPackage?.slides.map((s) => `${s.title}. ${s.speakerNotes || s.content}`).join('\n\n');
                    handleGenerateVoiceover(sourceText, item.voiceStylePrompt);
                  }}
                  disabled={isGeneratingTts}
                  className="bg-pink-500 hover:bg-pink-600 disabled:opacity-50 text-white text-xs font-medium px-3 py-1.5 rounded-md transition-colors flex items-center space-x-1"
                >
                  <SpeakerWaveIcon className="w-4 h-4" />
                  <span>{isGeneratingTts ? 'Synthesizing...' : 'Generate Voiceover'}</span>
                </button>
              </div>
            </div>
            {ttsError && (
              <p className="text-xs text-red-300 bg-red-900/40 px-3 py-2 rounded-md">{ttsError}</p>
            )}
            {ttsAudioUrl && (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <audio controls src={ttsAudioUrl} className="w-full" />
                <a
                  href={ttsAudioUrl}
                  download={`${(item.title || 'voiceover').replace(/\s+/g, '_')}.wav`}
                  className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-md whitespace-nowrap"
                >
                  Download WAV
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      {showExportButton && (
        <div className="w-full bg-violet-700 p-4 border-t border-violet-600">
           <h3 className="text-lg font-semibold text-gray-100 mb-3">
             Tools {
                item.type === 'song' ? "(Song)" : 
                item.type === 'aiGeneratedImage' ? "(AI Image)" :
                item.type === 'video' ? "(Video)" : 
                item.type === 'narrationPackage' ? "(Narration Package)" :
                "(Content)" 
             }
           </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-sm">
              {(
                  item.type === 'song' ? [ 
                      {label: "Remix Genre", icon: MusicalNoteIcon, type: ['song']},
                      {label: "Vocal Effects", icon: SpeakerWaveIcon, type: ['song']},
                      {label: "Trim/Loop", icon: PencilIcon, type: ['song']},
                      {label: "Regen Art", icon: SparklesIcon, type: ['song']}
                  ] :
                  item.type === 'aiGeneratedImage' ? [
                      {label: "Variations", icon: SparklesIcon, type: ['aiGeneratedImage']},
                      {label: "Upscale", icon: ArrowUpCircleIcon, type: ['aiGeneratedImage']},
                      {label: "Edit Prompt", icon: PencilIcon, type: ['aiGeneratedImage']},
                  ] :
                  item.type === 'video' ? [ // Tools for video
                      {label: "Change Music", icon: MusicalNoteIcon, type: ['video']},
                      {label: "Add Text Overlay", icon: PencilIcon, type: ['video']},
                      {label: "Trim Video", icon: FilmIcon, type: ['video']},
                      {label: "Regenerate", icon: SparklesIcon, type: ['video']},
                  ] :
                   item.type === 'narrationPackage' ? [
                      {label: "Edit Script", icon: PencilIcon, type: ['narrationPackage']},
                      {label: "Regen Image", icon: SparklesIcon, type: ['narrationPackage']},
                      {label: "TTS Options", icon: SpeakerWaveIcon, type: ['narrationPackage']},
                   ]
                  : [] 
              ).map(tool => (
                  <button 
                    key={tool.label} 
                    title={`${tool.label} (Coming Soon)`}
                    className="bg-violet-600 hover:bg-pink-500 text-gray-100 hover:text-white p-2 rounded-md flex flex-col items-center space-y-1 transition-colors disabled:opacity-50 cursor-not-allowed"
                    disabled
                  >
                      <tool.icon className="w-6 h-6"/>
                      <span>{tool.label}</span>
                  </button>
              ))}
              <button 
                  onClick={onExport}
                  className="col-span-2 sm:col-span-1 md:col-span-1 bg-green-500 hover:bg-green-600 text-white p-2 rounded-md flex flex-col items-center space-y-1 transition-colors"
              >
                  <ArrowDownTrayIcon className="w-6 h-6"/>
                  <span>Export</span>
              </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditingPreviewScreen;
