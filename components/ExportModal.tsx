
import React, { useState, useEffect, useCallback } from 'react';
import { SOCIAL_PLATFORMS } from '../constants'; 
import { generateTextContent, parseJsonResponse, generateAiImage, exportGeneratedContent, convertDataUrlToPng } from '../services/aiService';
import { GenerationResult } from '../types';
import { 
    ArrowDownTrayIcon, 
    XMarkIcon, 
    SparklesIcon, 
    DocumentDuplicateIcon,
    YouTubeIcon, 
    XIcon, 
    InstagramIcon, 
    FacebookIcon, 
    BloggerIcon 
} from './icons';

interface ExportModalProps {
  item: GenerationResult;
  initialTitle: string;
  initialDescription: string;
  initialHashtags: string[];
  onClose: () => void;
}

const SOCIAL_SHARE_OPTIONS = [
    { name: 'YouTube', Icon: YouTubeIcon, colorClass: 'hover:text-[#FF0000]' },
    { name: 'X (Twitter)', Icon: XIcon, colorClass: 'hover:text-[#1DA1F2]' },
    { name: 'Instagram', Icon: InstagramIcon, colorClass: 'hover:text-[#E1306C]' },
    { name: 'Facebook', Icon: FacebookIcon, colorClass: 'hover:text-[#1877F2]' },
    { name: 'Blogger', Icon: BloggerIcon, colorClass: 'hover:text-[#FF8000]' },
];


const ExportModal: React.FC<ExportModalProps> = ({ item, initialTitle, initialDescription, initialHashtags, onClose }) => {
  const [title, setTitle] = useState(initialTitle);
  // Prioritize storyboard, then sourcePrompt (for images), then initialDescription
  const [description, setDescription] = useState(item.storyboard || item.sourcePrompt || initialDescription); 
  const [hashtags, setHashtags] = useState(initialHashtags && Array.isArray(initialHashtags) ? initialHashtags.join(' ') : '');
  const [selectedPlatform, setSelectedPlatform] = useState(SOCIAL_PLATFORMS[0]);
  const [isGeneratingSocial, setIsGeneratingSocial] = useState(false);
  const [isGeneratingPng, setIsGeneratingPng] = useState(false);
  const [pngImageUrl, setPngImageUrl] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState('');
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const isProductVideoAd = item.type === 'video' && (item.title?.toLowerCase().includes("product ad"));
  
  const getItemTypeLabel = () => {
    switch (item.type) {
        case 'song': return 'Song';
        case 'aiGeneratedImage': return item.title.toLowerCase().includes("pixel art") ? 'Pixel Art' : 'AI Image';
        case 'video': return (isProductVideoAd ? 'Product Video Ad' : 'Video');
        case 'prompt': return 'Prompt';
        case 'enhancementSuggestions': return 'Enhancement Suggestion';
        case 'narrationPackage': return 'Narration Package';
        default: return 'Content';
    }
  }
  const itemTypeLabel = getItemTypeLabel();
  const itemTypeLabelWithModel = item.type === 'video' ? `${itemTypeLabel} (veo-3.1-fast-generate-preview)` : itemTypeLabel;

  const handleRegenerateSocialPost = useCallback(async () => {
    setIsGeneratingSocial(true);
    setCopySuccess('');
    if (!title.trim() || !description.trim()) {
        setDescription("Please ensure title and a base description are filled to generate a social post.");
        setIsGeneratingSocial(false);
        return;
    }
    try {
      let contextForPrompt = description.substring(0, 200); 
      if (item.type === 'narrationPackage') {
        contextForPrompt = `Original Script Excerpt: ${item.originalScript?.substring(0,100)}... Voice Style: ${item.voiceStylePrompt?.substring(0,80)}...`;
      } else if (item.type === 'aiGeneratedImage' && item.sourcePrompt) { // Includes Pixel Art
        contextForPrompt = `This ${itemTypeLabel.toLowerCase()} was generated from a prompt like: "${item.sourcePrompt.substring(0,100)}...". ${description.substring(0,100)}`;
      } else if (item.type === 'video' && item.storyboard) { 
        contextForPrompt = `This video ad is based on the concept: "${item.storyboard.substring(0,150)}...".`;
      }


      const promptContent = `Generate a catchy social media post for a ${itemTypeLabel.toLowerCase()} titled "${title}".
      The ${itemTypeLabel.toLowerCase()} is about: ${contextForPrompt}... (briefly).
      Platform: ${selectedPlatform}.
      Include 3-5 relevant hashtags.
      The output MUST be a JSON object with two fields: "description" (string, the social media post text) and "hashtags" (array of strings).
      Example: {"description": "Check out this amazing ${itemTypeLabel.toLowerCase()}! #AwesomeContent", "hashtags": ["#${itemTypeLabel.replace(/\s+/g, '')}", "#AI", "#Creative"]}`;
      
      const systemInstruction = "You are a social media marketing expert. Output ONLY valid JSON.";
      const responseText = await generateTextContent(promptContent, systemInstruction, null, 'application/json');
      
      const parsedData = parseJsonResponse<{description: string, hashtags: string[]}>(responseText);

      if (parsedData && parsedData.description && Array.isArray(parsedData.hashtags)) {
        setDescription(parsedData.description);
        setHashtags(parsedData.hashtags.map(h => h.startsWith('#') ? h : `#${h}`).join(' '));
      } else {
        const fallbackDescription = `AI tried to generate a social post for ${selectedPlatform}, but the response was not valid JSON. Original content: ${description.substring(0,150)}... Raw AI Response: ${responseText.substring(0,100)}...`;
        setDescription(fallbackDescription);
        setHashtags(initialHashtags.join(' ')); 
        console.warn("Could not parse social post JSON or structure was invalid. Raw response:", responseText);
      }

    } catch (error) {
      console.error("Failed to generate social post:", error);
      setDescription(`Failed to generate social post: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
    setIsGeneratingSocial(false);
  }, [selectedPlatform, title, description, itemTypeLabel, item.type, item.originalScript, item.voiceStylePrompt, item.sourcePrompt, item.storyboard, initialHashtags]); 


  const copyToClipboard = () => {
    let textToCopy = `Title: ${title}\nDescription: ${description}\nHashtags: ${hashtags}`;
    if(item.type === 'narrationPackage') {
        textToCopy = `Title: ${title}\n---\nVoice Style Prompt:\n${item.voiceStylePrompt || 'N/A'}\n---\nOriginal Script:\n${item.originalScript || 'N/A'}\n---\nTranslated Script:\n${item.translatedScript || 'N/A'}\n---\nHashtags: ${hashtags}`;
    } else if (item.type === 'video' && item.storyboard) { 
        textToCopy = `Title: ${title}\nGenerated with: veo-3.1-fast-generate-preview\nVideo Prompt (Storyboard):\n${item.storyboard}\n\nSocial Media Post Suggestion:\n${description}\nHashtags: ${hashtags}`;
    } else if (item.type === 'aiGeneratedImage' && item.sourcePrompt) { // For AI Image and Pixel Art
         textToCopy = `Title: ${title}\nSource Prompt (for AI generation):\n${item.sourcePrompt}\n\nSocial Media Post Suggestion:\n${description}\nHashtags: ${hashtags}`;
    }
    navigator.clipboard.writeText(textToCopy).then(() => {
        setCopySuccess('Copied to clipboard!');
        setTimeout(() => setCopySuccess(''), 2000);
    }, (err) => {
        setCopySuccess('Failed to copy!');
        console.error('Could not copy text: ', err);
    });
  };

  const handleDownload = async (url: string, filename: string) => {
    setDownloadError(null);
    if (!url || (url.startsWith('data:text') && item.type !== 'video')) { 
        if (url.startsWith('https://picsum.photos') && (item.type === 'aiGeneratedImage' || (item.type === 'narrationPackage' && item.conceptImageUrl))) {
        } else if (url.startsWith('data:image') && (item.type === 'aiGeneratedImage' || (item.type === 'narrationPackage' && item.conceptImageUrl) || item.type === 'song')) {
        }
         else {
           setDownloadError(`Cannot download this type of content directly. URL: ${url.substring(0,50)}... Try copying text content if available.`);
           return;
        }
    }
    try {
        await exportGeneratedContent(url, filename);
    } catch (e) {
        console.error("Download failed:", e);
        setDownloadError(`Download failed: ${e instanceof Error ? e.message : "Unknown error"}`);
    }
  };

  const handleDownloadPng = async () => {
    let promptForPng = item.sourcePrompt;
    if (item.type === 'aiGeneratedImage' && item.description?.includes("Age Morph")) { 
        if (item.url && item.url.startsWith("data:image/jpeg")) {
             setDownloadError("The current image is a JPG. To get a PNG, it would need to be re-generated with that format. Downloading current JPG.");
             handleDownload(item.url, `${title.replace(/\s+/g, '_') || 'ai_image_morph'}.jpg`);
             return;
        }
        setDownloadError("Source prompt for direct PNG re-generation of age morph not available in this modal.");
        return;
    }

    if (!promptForPng) {
        setDownloadError("Cannot generate PNG: Source prompt for Imagen not found for this image.");
        return;
    }

    if (pngImageUrl) { 
        handleDownload(pngImageUrl, `${title.replace(/\s+/g, '_') || 'ai_image'}.png`);
        return;
    }

    setIsGeneratingPng(true);
    setDownloadError(null);
    try {
        let pngDataUrl: string;
        if (item.url && item.url.startsWith('data:image/')) {
            pngDataUrl = item.url.startsWith('data:image/png') ? item.url : await convertDataUrlToPng(item.url);
        } else {
            pngDataUrl = await generateAiImage(promptForPng, 'image/png');
        }
        setPngImageUrl(pngDataUrl);
        handleDownload(pngDataUrl, `${title.replace(/\s+/g, '_') || 'ai_image'}.png`);
    } catch (error) {
        console.error("Failed to generate PNG:", error);
        setDownloadError(`Failed to generate PNG: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    setIsGeneratingPng(false);
  };


  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[100]">
      <div className="bg-violet-800 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-pink-400">Export & Share {itemTypeLabelWithModel}</h2>
          <button onClick={onClose} className="text-gray-300 hover:text-white">
            <XMarkIcon className="w-7 h-7" />
          </button>
        </div>

        <div className="flex-grow overflow-y-auto pr-2 space-y-6">
            <div className={`aspect-video bg-black rounded-md overflow-hidden ${item.type === 'song' || (item.type === 'narrationPackage' && item.conceptImageUrl) || item.type === 'aiGeneratedImage' ? 'flex items-center justify-center p-2' : ''}`}>
             {item.type === 'song' && item.albumArtUrl ? (
                 <img src={item.albumArtUrl} alt="Album Art Preview" className="max-w-[50%] max-h-full object-contain rounded" />
              ) : item.type === 'song' && !item.albumArtUrl ? (
                <div className="text-gray-400">Song Preview (No Album Art)</div>
              ) : item.type === 'video' && item.url ? ( 
                <video controls src={item.url} className="w-full h-full bg-black">
                   Your browser does not support the video tag.
                   <source src={item.url} type="video/mp4" />
                </video>
              ) : item.type === 'narrationPackage' && item.conceptImageUrl ? (
                 <img src={item.conceptImageUrl} alt="Concept Image Preview" className="w-full h-full object-contain" />
              ) : item.url.startsWith('https://picsum.photos') || item.url.startsWith('data:image') ? ( 
                <img src={item.url} alt="Final Content Preview" className="w-full h-full object-contain" />
              ) : ( 
                <div className="text-gray-400 p-4 flex items-center justify-center h-full">
                    Preview for '{itemTypeLabel}'. Text content can be copied.
                    { (item.type === 'narrationPackage' && !item.conceptImageUrl) && " (No concept image was generated for this package.)"}
                </div>
              )}
            </div>

            <div className="bg-violet-700 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-100 mb-2">Social Post Generator</h3>
                <div className="mb-3">
                    <label htmlFor="title" className="block text-sm font-medium text-gray-200 mb-1">{itemTypeLabel} Title</label>
                    <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-violet-600 border-violet-500 text-white rounded-md p-2 focus:ring-pink-500 focus:border-pink-500" />
                </div>
                <div className="mb-3">
                    <label htmlFor="description" className="block text-sm font-medium text-gray-200 mb-1">
                        {item.type === 'video' && item.storyboard ? "Video Prompt / Storyboard (Edit for social post)" : 
                         item.type === 'aiGeneratedImage' && item.sourcePrompt ? "AI Prompt (Edit for social post)" : "Description"}
                    </label>
                    <textarea 
                        id="description" 
                        value={description} 
                        onChange={(e) => setDescription(e.target.value)} 
                        rows={(item.type === 'video' && item.storyboard) || (item.type === 'aiGeneratedImage' && item.sourcePrompt) ? 5 : 3} 
                        className="w-full bg-violet-600 border-violet-500 text-white rounded-md p-2 focus:ring-pink-500 focus:border-pink-500"
                    ></textarea>
                </div>
                <div className="mb-3">
                    <label htmlFor="hashtags" className="block text-sm font-medium text-gray-200 mb-1">Hashtags</label>
                    <input type="text" id="hashtags" value={hashtags} onChange={(e) => setHashtags(e.target.value)} className="w-full bg-violet-600 border-violet-500 text-white rounded-md p-2 focus:ring-pink-500 focus:border-pink-500" />
                </div>
                <div className="mb-3">
                    <label htmlFor="platform" className="block text-sm font-medium text-gray-200 mb-1">Target Platform</label>
                    <select id="platform" value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)} className="w-full bg-violet-600 border-violet-500 text-white rounded-md p-2 focus:ring-pink-500 focus:border-pink-500 appearance-none">
                        {SOCIAL_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                </div>
                <div className="flex space-x-2">
                    <button onClick={copyToClipboard} className="flex-1 bg-violet-500 hover:bg-violet-600 text-white font-medium py-2 px-3 rounded-md flex items-center justify-center space-x-1.5 transition-colors">
                        <DocumentDuplicateIcon className="w-5 h-5" />
                        <span>Copy Text</span>
                    </button>
                    <button onClick={handleRegenerateSocialPost} disabled={isGeneratingSocial} className="flex-1 bg-pink-500 hover:bg-pink-600 disabled:bg-pink-700 text-white font-medium py-2 px-3 rounded-md flex items-center justify-center space-x-1.5 transition-colors">
                        <SparklesIcon className="w-5 h-5" />
                        <span>{isGeneratingSocial ? 'Generating...' : 'Regenerate'}</span>
                    </button>
                </div>
                {copySuccess && <p className="text-sm text-green-300 mt-2 text-center">{copySuccess}</p>}
            </div>

            <div className="bg-violet-700 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-100 mb-3">Download Options</h3>
                {item.type === 'song' ? (
                    <div className="flex space-x-3">
                        <button onClick={() => handleDownload(item.url, `${title.replace(/\s+/g, '_') || 'song'}.mp3`)} className="flex-1 bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors">
                            <ArrowDownTrayIcon className="w-5 h-5" />
                            <span>Download MP3</span>
                        </button>
                        <button className="flex-1 bg-violet-500 hover:bg-violet-600 text-white font-medium py-2.5 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors opacity-50 cursor-not-allowed" disabled title="WAV download coming soon">
                            <ArrowDownTrayIcon className="w-5 h-5" />
                            <span>Download WAV</span>
                        </button>
                    </div>
                ) : item.type === 'aiGeneratedImage' ? ( // Includes Pixel Art
                     <div className="space-y-3">
                        <button 
                            onClick={() => handleDownload(item.url, `${title.replace(/\s+/g, '_') || 'ai_image'}.jpg`)} 
                            className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors"
                            title={item.url.startsWith("data:image/jpeg") ? "Download as JPG" : (item.url.startsWith("data:image/png") ? "Download as PNG (current format)" : "Download original format")}
                            >
                            <ArrowDownTrayIcon className="w-5 h-5" />
                            <span>Download Image ({item.url.startsWith("data:image/png") ? "PNG" : "JPG"})</span>
                        </button>
                        <button 
                            onClick={handleDownloadPng} 
                            disabled={isGeneratingPng || !item.sourcePrompt || item.description?.includes("Age Morph")} 
                            title={!item.sourcePrompt ? "Source prompt not available for PNG re-generation" : (item.description?.includes("Age Morph") ? "PNG re-generation for Age Morph is complex here, download current image." : "Re-generate & Download as PNG")}
                            className="w-full bg-violet-500 hover:bg-violet-600 text-white font-medium py-2.5 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors disabled:opacity-50"
                        >
                            <ArrowDownTrayIcon className="w-5 h-5" />
                            <span>{isGeneratingPng ? 'Generating PNG...' : (item.title.toLowerCase().includes("pixel art") ? 'Download as PNG (Optimal)' : 'Re-gen as PNG')}</span>
                        </button>
                    </div>
                ) : item.type === 'video' ? ( 
                    <button onClick={() => handleDownload(item.url, `${title.replace(/\s+/g, '_') || 'video_ad'}.mp4`)} className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors">
                        <ArrowDownTrayIcon className="w-5 h-5" />
                        <span>Download Video (MP4 - veo-3.1-fast-generate-preview)</span>
                    </button>
                ) : (item.type === 'narrationPackage' && item.conceptImageUrl) ? (
                    <button onClick={() => handleDownload(item.conceptImageUrl!, `${title.replace(/\s+/g, '_') || 'concept_image'}.jpg`)} className="w-full bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 px-4 rounded-md flex items-center justify-center space-x-2 transition-colors">
                        <ArrowDownTrayIcon className="w-5 h-5" />
                        <span>Download Concept Image (JPG)</span>
                    </button>
                ): ( 
                    <div className="text-sm text-violet-300 text-center p-3 bg-violet-900/50 rounded-md">
                        Download options for this content type are primarily text-based (use Copy Text).
                        {item.type === 'narrationPackage' && !item.conceptImageUrl && " (No concept image was generated for this package.)"}
                    </div>
                )}
                {downloadError && <p className="text-xs text-red-400 mt-1 text-center">{downloadError}</p>}
            </div>

            <div className="bg-violet-700 p-4 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-100 mb-2">
                    Direct Share 
                    <span className="text-xs text-violet-300 ml-2">(Coming Soon)</span>
                </h3>
                <div className="flex flex-wrap gap-3 items-center mt-2">
                    {SOCIAL_SHARE_OPTIONS.map(({ name, Icon, colorClass }) => (
                        <button 
                            key={name} 
                            title={`Share on ${name} (Coming Soon)`} 
                            className={`p-3 rounded-full bg-violet-600 text-gray-300 transition-colors duration-150 ease-in-out opacity-70 cursor-not-allowed ${colorClass}`}
                            onClick={(e) => e.preventDefault()}
                        >
                            <Icon className="w-6 h-6" />
                        </button>
                    ))}
                    <span className="text-sm text-gray-400">...and more!</span>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
