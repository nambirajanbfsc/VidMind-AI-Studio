import React from 'react';
import { AiBlogPostWriterFormData } from '../../types';
import { 
    TONE_OPTIONS, 
    LANGUAGE_OPTIONS, 
    TARGET_AUDIENCE_OPTIONS,
    BLOG_LENGTH_OPTIONS
} from '../../constants';
import { ChevronDownIcon } from '../icons';

interface AiBlogPostWriterFormProps {
  data: AiBlogPostWriterFormData;
  onChange: (data: AiBlogPostWriterFormData) => void;
}

const AiBlogPostWriterForm: React.FC<AiBlogPostWriterFormProps> = ({ data, onChange }) => {
  const handleChange = <K extends keyof AiBlogPostWriterFormData>(key: K, value: AiBlogPostWriterFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const contentLanguageOptions = LANGUAGE_OPTIONS.filter(lang => !["Python", "JavaScript", "Java", "C++", "C#", "Ruby", "Go", "Swift", "Kotlin", "PHP", "HTML", "CSS"].includes(lang));

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="blogTopic" className="block text-sm font-medium text-zinc-200 mb-1">Blog Post Topic/Title</label>
        <input
          type="text"
          id="blogTopic"
          value={data.blogTopic}
          onChange={(e) => handleChange('blogTopic', e.target.value)}
          placeholder="e.g., The Impact of AI on Modern Art"
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          required
        />
      </div>

      <div>
        <label htmlFor="keyPointsOutline" className="block text-sm font-medium text-zinc-200 mb-1">Key Points/Outline (Optional)</label>
        <textarea
          id="keyPointsOutline"
          rows={3}
          value={data.keyPointsOutline || ''}
          onChange={(e) => handleChange('keyPointsOutline', e.target.value)}
          placeholder="e.g., - Introduction to AI art\n- Examples of AI tools\n- Ethical considerations"
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>

      <div>
        <label htmlFor="targetKeywords" className="block text-sm font-medium text-zinc-200 mb-1">Target Keywords (Optional, comma-separated)</label>
        <input
          type="text"
          id="targetKeywords"
          value={data.targetKeywords || ''}
          onChange={(e) => handleChange('targetKeywords', e.target.value)}
          placeholder="e.g., AI art, generative art, digital creativity"
          className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        />
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="blogTone" className="block text-sm font-medium text-zinc-200 mb-1">Tone</label>
          <div className="relative">
            <select
              id="blogTone"
              value={data.tone}
              onChange={(e) => handleChange('tone', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {TONE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="blogTargetAudience" className="block text-sm font-medium text-zinc-200 mb-1">Target Audience</label>
          <div className="relative">
            <select
              id="blogTargetAudience"
              value={data.targetAudience}
              onChange={(e) => handleChange('targetAudience', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {TARGET_AUDIENCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="blogDesiredLength" className="block text-sm font-medium text-zinc-200 mb-1">Desired Length</label>
          <div className="relative">
            <select
              id="blogDesiredLength"
              value={data.desiredLength}
              onChange={(e) => handleChange('desiredLength', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {BLOG_LENGTH_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="blogLanguage" className="block text-sm font-medium text-zinc-200 mb-1">Language</label>
          <div className="relative">
            <select
              id="blogLanguage"
              value={data.language}
              onChange={(e) => handleChange('language', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 appearance-none"
            >
              {contentLanguageOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-zinc-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
      
      <div className="flex items-center">
        <input
          id="generateFeaturedImage"
          type="checkbox"
          checked={data.generateFeaturedImage}
          onChange={(e) => handleChange('generateFeaturedImage', e.target.checked)}
          className="h-4 w-4 text-indigo-500 border-zinc-700 rounded bg-zinc-950 focus:ring-indigo-500 focus:ring-offset-zinc-900"
        />
        <label htmlFor="generateFeaturedImage" className="ml-2 text-sm text-zinc-300">
          Generate Featured Image (requires paid key)
        </label>
      </div>
      
      <p className="mt-1 text-xs text-zinc-400">Drafts a clean Markdown article with SEO keywords and category. Leave featured image unchecked on the free tier for faster results.</p>
    </div>
  );
};

export default AiBlogPostWriterForm;