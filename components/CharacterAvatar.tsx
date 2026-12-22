import React from 'react';
import { CharacterProfile } from '../types';
import { getInitials } from '../services/characterStorage';

interface CharacterAvatarProps {
  character: Pick<CharacterProfile, 'name' | 'accentColor' | 'avatarUrl' | 'avatarPresetId'>;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<CharacterAvatarProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-md text-[9px]',
  sm: 'w-7 h-7 rounded-lg text-[10px]',
  md: 'w-9 h-9 rounded-lg text-xs',
  lg: 'w-12 h-12 rounded-xl text-sm',
  xl: 'w-16 h-16 rounded-2xl text-lg',
};

const renderPresetGlyph = (presetId?: string) => {
  switch (presetId) {
    case 'creator':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="13.5" r="5.5" fill="rgba(255,255,255,0.92)" />
          <path d="M9.5 14c0-5 3.8-8.5 8.5-8.5s8.5 3.5 8.5 8.5" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="6.5" y="13" width="3" height="5.5" rx="1.5" fill="rgba(255,255,255,0.9)" />
          <rect x="26.5" y="13" width="3" height="5.5" rx="1.5" fill="rgba(255,255,255,0.9)" />
          <path d="M8 31c1.2-5.5 5-8.5 10-8.5s8.8 3 10 8.5" fill="rgba(255,255,255,0.92)" />
        </svg>
      );
    case 'host':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="13" r="5.5" fill="rgba(255,255,255,0.92)" />
          <path d="M7.5 31c1.2-5.8 5.1-9 10.5-9s9.3 3.2 10.5 9" fill="rgba(255,255,255,0.92)" />
          <path d="M18 22l2.2 4.5L18 29l-2.2-2.5L18 22z" fill="rgba(24,24,27,0.35)" />
        </svg>
      );
    case 'explorer':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="14" r="5.5" fill="rgba(255,255,255,0.92)" />
          <rect x="11.5" y="9" width="13" height="4" rx="2" fill="rgba(24,24,27,0.45)" />
          <circle cx="15" cy="11" r="1.4" fill="rgba(255,255,255,0.85)" />
          <circle cx="21" cy="11" r="1.4" fill="rgba(255,255,255,0.85)" />
          <path d="M8.5 31c1.2-5.2 4.8-8.2 9.5-8.2s8.3 3 9.5 8.2" fill="rgba(255,255,255,0.92)" />
        </svg>
      );
    case 'chef':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <path d="M11 11.5c-1.8 0-3-1.2-3-2.8C8 7 9.5 5.8 11.3 6c.9-1.7 2.8-2.8 5-2.8h3.4c2.2 0 4.1 1.1 5 2.8 1.8-.2 3.3 1 3.3 2.7 0 1.6-1.2 2.8-3 2.8z" fill="rgba(255,255,255,0.92)" />
          <circle cx="18" cy="16.5" r="5" fill="rgba(255,255,255,0.92)" />
          <path d="M8.5 31c1.2-4.8 4.8-7.5 9.5-7.5s8.3 2.7 9.5 7.5" fill="rgba(255,255,255,0.92)" />
        </svg>
      );
    case 'scholar':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <circle cx="18" cy="13.5" r="5.5" fill="rgba(255,255,255,0.92)" />
          <rect x="12.5" y="12.2" width="4.4" height="3.2" rx="1" fill="none" stroke="rgba(24,24,27,0.55)" strokeWidth="1.3" />
          <rect x="19.1" y="12.2" width="4.4" height="3.2" rx="1" fill="none" stroke="rgba(24,24,27,0.55)" strokeWidth="1.3" />
          <line x1="16.9" y1="13.6" x2="19.1" y2="13.6" stroke="rgba(24,24,27,0.55)" strokeWidth="1.3" />
          <path d="M7.5 31c1.2-5.5 5-8.5 10.5-8.5s9.3 3 10.5 8.5" fill="rgba(255,255,255,0.92)" />
        </svg>
      );
    case 'bold':
      return (
        <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
          <polygon points="18,4 21,9 15,9" fill="rgba(255,255,255,0.8)" />
          <circle cx="18" cy="14.5" r="5.3" fill="rgba(255,255,255,0.92)" />
          <path d="M7 31l3.5-8.5H25.5L29 31z" fill="rgba(255,255,255,0.92)" />
        </svg>
      );
    default:
      return null;
  }
};

const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  size = 'md',
  className = '',
}) => {
  const sizeClass = SIZE_CLASSES[size];

  if (character.avatarUrl) {
    return (
      <img
        src={character.avatarUrl}
        alt={character.name}
        className={`${sizeClass} object-cover shrink-0 border border-white/15 bg-zinc-800 ${className}`}
      />
    );
  }

  const glyph = character.avatarPresetId && character.avatarPresetId !== 'initials'
    ? renderPresetGlyph(character.avatarPresetId)
    : null;

  return (
    <span
      className={`${sizeClass} inline-flex items-center justify-center font-bold text-white shrink-0 overflow-hidden border border-white/10 ${className}`}
      style={{ backgroundColor: character.accentColor || '#6366f1' }}
      title={character.name}
    >
      {glyph || getInitials(character.name)}
    </span>
  );
};

export default CharacterAvatar;
