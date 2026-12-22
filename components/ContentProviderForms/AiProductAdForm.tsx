
import React, { useCallback, useState } from 'react';
import { AiProductAdFormData, VideoStyle } from '../../types'; // Import VideoStyle
import { 
    PRODUCT_CATEGORY_OPTIONS, 
    TARGET_AUDIENCE_OPTIONS, 
    AD_STYLE_OPTIONS, // This provides specific ad styles
    AD_DURATION_OPTIONS 
} from '../../constants';
import { ChevronDownIcon, UploadIcon, PhotoIcon, TrashIcon } from '../icons';

interface AiProductAdFormProps {
  data: AiProductAdFormData;
  onChange: (data: AiProductAdFormData) => void;
}

const AiProductAdForm: React.FC<AiProductAdFormProps> = ({ data, onChange }) => {
  const [dragOver, setDragOver] = useState(false);

  const handleChange = <K extends keyof AiProductAdFormData>(key: K, value: AiProductAdFormData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      onChange({ ...data, productImageFile: event.target.files[0] });
    }
  };

  const handleDrop = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      if (event.dataTransfer.files[0].type.startsWith('image/')) {
        onChange({ ...data, productImageFile: event.dataTransfer.files[0] });
      } else {
        alert("Please upload a valid image file.");
      }
      event.dataTransfer.clearData();
    }
  }, [data, onChange]);

  const handleDragOver = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragOver(false);
  }, []);

  const removeImage = () => {
    onChange({ ...data, productImageFile: null });
  };

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="productName" className="block text-sm font-medium text-gray-200 mb-1">Product Name</label>
        <input
          type="text"
          id="productName"
          value={data.productName}
          onChange={(e) => handleChange('productName', e.target.value)}
          placeholder="e.g., Nova Smartwatch X"
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="productCategory" className="block text-sm font-medium text-gray-200 mb-1">Product Category</label>
          <div className="relative">
            <select
              id="productCategory"
              value={data.productCategory}
              onChange={(e) => handleChange('productCategory', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {PRODUCT_CATEGORY_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="targetAudience" className="block text-sm font-medium text-gray-200 mb-1">Target Audience</label>
          <div className="relative">
            <select
              id="targetAudience"
              value={data.targetAudience}
              onChange={(e) => handleChange('targetAudience', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {TARGET_AUDIENCE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="keyFeaturesBenefits" className="block text-sm font-medium text-gray-200 mb-1">Key Features/Benefits (1-3 points)</label>
        <textarea
          id="keyFeaturesBenefits"
          rows={3}
          value={data.keyFeaturesBenefits}
          onChange={(e) => handleChange('keyFeaturesBenefits', e.target.value)}
          placeholder="e.g., Long-lasting battery; AI fitness tracking; Waterproof"
          className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="adStyle" className="block text-sm font-medium text-gray-200 mb-1">Ad Style (for Video)</label>
          <div className="relative">
            <select
              id="adStyle"
              value={data.adStyle} // This will be used as VideoStyle
              onChange={(e) => handleChange('adStyle', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {AD_STYLE_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
        <div>
          <label htmlFor="adDuration" className="block text-sm font-medium text-gray-200 mb-1">Ad Duration</label>
          <div className="relative">
            <select
              id="adDuration"
              value={data.adDuration}
              onChange={(e) => handleChange('adDuration', e.target.value)}
              className="w-full bg-violet-700 border border-violet-600 text-white py-2 px-3 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500 appearance-none"
            >
              {AD_DURATION_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
            <ChevronDownIcon className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>
      
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-1">Upload Product Image (Optional Context for Video)</label>
        <label
          htmlFor="product-image-upload"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-colors
                        ${dragOver ? 'border-pink-500 bg-pink-900/30' : 'border-violet-600 hover:border-violet-500 bg-violet-700 hover:bg-violet-600/70'}`}
        >
          <UploadIcon className={`w-8 h-8 mb-2 ${dragOver ? 'text-pink-400' : 'text-gray-400'}`} />
          <p className={`text-sm ${dragOver ? 'text-pink-300' : 'text-gray-300'}`}>
            <span className="font-semibold">Upload product image</span> or drag & drop
          </p>
          <p className="text-xs text-gray-400">PNG, JPG (for visual reference in video)</p>
          <input id="product-image-upload" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
        {data.productImageFile && (
          <div className="mt-2 p-2 bg-violet-700/50 rounded-md">
            <h4 className="text-xs font-medium text-gray-200 mb-1">Product Image:</h4>
            <div className="flex items-center space-x-2">
              <PhotoIcon className="w-5 h-5 text-pink-300" />
              <p className="text-sm text-pink-300 truncate flex-grow">{data.productImageFile.name}</p>
              <button
                onClick={removeImage}
                className="text-red-400 hover:text-red-300 p-0.5 rounded-full"
                title="Remove product image"
                aria-label="Remove product image"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-1 text-xs text-gray-400">AI will generate a video ad (simulated Veo 3) based on your inputs. Define video ratio and style in Step 3.</p>
    </div>
  );
};

export default AiProductAdForm;