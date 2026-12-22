
import React, { useCallback, useState } from 'react';
import { SocialMediaTemplateFormData } from '../../types';
import { 
    SOCIAL_MEDIA_TEMPLATE_PLATFORM_OPTIONS, 
    SOCIAL_MEDIA_TEMPLATE_LABEL_OPTIONS, 
    SOCIAL_MEDIA_TEMPLATE_VISUAL_STYLE_OPTIONS 
} from '../../constants';
import { UploadIcon, PhotoIcon, TrashIcon, ChevronDownIcon } from '../icons';

interface SocialMediaTemplateFormProps {
  data: SocialMediaTemplateFormData;
  onChange: (data: SocialMediaTemplateFormData) => void;
}

const SocialMediaTemplateForm: React.FC<SocialMediaTemplateFormProps> = ({ data, onChange }) => {
  const [dragOverLogo, setDragOverLogo] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOverPoster, setDragOverPoster] = useState(false);

  const handleChange = <K extends keyof SocialMediaTemplateFormData>(key: K, value: SocialMediaTemplateFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>, fileType: 'logoFile' | 'posterFile') => {
    if (event.target.files && event.target.files[0]) {
      handleChange(fileType, event.target.files[0]);
    } else {
      handleChange(fileType, null);
    }
  };

  const createDropHandler = (fileType: 'logoFile' | 'posterFile', setDragOverState: React.Dispatch<React.SetStateAction<boolean>>) => 
    useCallback((event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      event.stopPropagation();
      setDragOverState(false);
      if (event.dataTransfer.files && event.dataTransfer.files[0]) {
        if (event.dataTransfer.files[0].type.startsWith('image/')) {
          handleChange(fileType, event.dataTransfer.files[0]);
        } else {
          setUploadError("Please upload a valid image file (PNG, JPG, etc.).");
        }
        event.dataTransfer.clearData();
      }
  }, [handleChange, setDragOverState]); 

  const handleDropLogo = createDropHandler('logoFile', setDragOverLogo);
  const handleDropPoster = createDropHandler('posterFile', setDragOverPoster);

  const removeFile = (fileType: 'logoFile' | 'posterFile') => {
    handleChange(fileType, null);
  };

  return (
    <div className="space-y-4">
      {uploadError && (
        <p className="text-xs text-rose-300 bg-rose-950/50 border border-rose-900 px-3 py-2 rounded-lg">{uploadError}</p>
      )}
      <div className="p-3 bg-yellow-800/60 border-2 border-yellow-500 rounded-lg text-yellow-100 text-xs space-y-1.5 shadow-lg">
        <h4 className="font-bold text-sm text-yellow-50">AI Image Generation - Not Direct Editing!</h4>
        <p>Please understand, this tool uses AI to <strong>generate a brand new image template</strong> based on your text descriptions and choices.</p>
        <ul className="list-disc list-inside pl-1 space-y-1">
            <li>If you upload a logo or poster, the AI is instructed to design <strong>placeholder areas</strong> within the template that are stylistically integrated and suitable for such items. The AI will then <strong>generate visual content inside these placeholders</strong> to simulate how a logo or poster might look there.</li>
            <li>The AI <strong>does not directly embed, edit, or place your uploaded image files</strong> into the output. It creates a <em>new design</em> intended to look like it's ready for your assets.</li>
            <li><strong>Tip for better results:</strong> If you want the AI to try and mimic the style of your specific logo or poster in the generated placeholder areas, please <strong>describe their key visual elements</strong> (e.g., "logo is a red circle with a white eagle", "poster is dark blue with yellow text") in the "Additional Details / Custom Prompt" field below. The AI does not see the content of your uploaded files.</li>
        </ul>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-200 mb-1">Upload Logo (AI designs placeholder area)</label>
          <label
            htmlFor="logoFile"
            onDrop={handleDropLogo}
            onDragOver={(e) => { e.preventDefault(); setDragOverLogo(true); }}
            onDragLeave={() => setDragOverLogo(false)}
            className={`flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                          ${dragOverLogo ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
          >
            <UploadIcon className={`w-6 h-6 mb-1 ${dragOverLogo ? 'text-indigo-400' : 'text-zinc-400'}`} />
            <p className={`text-xs ${dragOverLogo ? 'text-indigo-300' : 'text-zinc-300'}`}>Upload or drag & drop logo</p>
            <input id="logoFile" type="file" accept="image/png, image/jpeg, image/svg+xml" className="hidden" onChange={(e) => handleFileChange(e, 'logoFile')} />
          </label>
          {data.logoFile && (
            <div className="mt-1.5 p-1 bg-zinc-950/70 rounded-md text-xs">
              <div className="flex items-center space-x-1.5">
                <PhotoIcon className="w-4 h-4 text-indigo-300 flex-shrink-0" />
                <p className="text-indigo-300 truncate flex-grow" title={data.logoFile.name}>{data.logoFile.name}</p>
                <button onClick={() => removeFile('logoFile')} className="text-red-400 hover:text-red-300 p-0.5" title="Remove logo"><TrashIcon className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-200 mb-1">Upload Poster/Image (AI designs placeholder area)</label>
          <label
            htmlFor="posterFile"
            onDrop={handleDropPoster}
            onDragOver={(e) => { e.preventDefault(); setDragOverPoster(true); }}
            onDragLeave={() => setDragOverPoster(false)}
            className={`flex flex-col items-center justify-center w-full h-28 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                          ${dragOverPoster ? 'border-indigo-500 bg-indigo-950/40' : 'border-zinc-700 hover:border-zinc-700 bg-zinc-950 hover:bg-zinc-800/80'}`}
          >
            <UploadIcon className={`w-6 h-6 mb-1 ${dragOverPoster ? 'text-indigo-400' : 'text-zinc-400'}`} />
            <p className={`text-xs ${dragOverPoster ? 'text-indigo-300' : 'text-zinc-300'}`}>Upload or drag & drop poster</p>
            <input id="posterFile" type="file" accept="image/png, image/jpeg" className="hidden" onChange={(e) => handleFileChange(e, 'posterFile')} />
          </label>
          {data.posterFile && (
            <div className="mt-1.5 p-1 bg-zinc-950/70 rounded-md text-xs">
              <div className="flex items-center space-x-1.5">
                <PhotoIcon className="w-4 h-4 text-indigo-300 flex-shrink-0" />
                <p className="text-indigo-300 truncate flex-grow" title={data.posterFile.name}>{data.posterFile.name}</p>
                <button onClick={() => removeFile('posterFile')} className="text-red-400 hover:text-red-300 p-0.5" title="Remove poster"><TrashIcon className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div>
        <label htmlFor="platform" className="block text-sm font-medium text-zinc-200 mb-1">Social Media Platform</label>
        <div className="relative">
          <select
            id="platform"
            value={data.platform}
            onChange={(e) => handleChange('platform', e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
          >
            {SOCIAL_MEDIA_TEMPLATE_PLATFORM_OPTIONS.map(opt => <option key={opt.id} value={opt.id}>{opt.name} ({opt.ratio})</option>)}
          </select>
          <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="labelType" className="block text-sm font-medium text-zinc-200 mb-1">Label Text</label>
          <div className="relative">
            <select
              id="labelType"
              value={data.labelType}
              onChange={(e) => handleChange('labelType', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {SOCIAL_MEDIA_TEMPLATE_LABEL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="visualStyle" className="block text-sm font-medium text-zinc-200 mb-1">Label Visual Style</label>
          <div className="relative">
            <select
              id="visualStyle"
              value={data.visualStyle}
              onChange={(e) => handleChange('visualStyle', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {SOCIAL_MEDIA_TEMPLATE_VISUAL_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="customDate" className="block text-sm font-medium text-zinc-200 mb-1">Custom Date / Event Time (Optional)</label>
        <input
          type="text"
          id="customDate"
          value={data.customDate || ''}
          onChange={(e) => handleChange('customDate', e.target.value)}
          placeholder="e.g., October 26th, Next Friday at 8 PM, This Weekend"
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="customDetailPrompt" className="block text-sm font-medium text-zinc-200 mb-1">Additional Details / Custom Prompt (Optional)</label>
        <textarea
          id="customDetailPrompt"
          rows={3}
          value={data.customDetailPrompt || ''}
          onChange={(e) => handleChange('customDetailPrompt', e.target.value)}
          placeholder="e.g., Logo style: red circle with white eagle. Poster style: dark blue with yellow text. Theme: action movie. Add subtle film grain."
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      <p className="mt-1 text-xs text-zinc-400">The AI will generate a social media template image based on your choices and descriptions.</p>
    </div>
  );
};

export default SocialMediaTemplateForm;
