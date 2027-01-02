'use client';

import React from 'react';
import {
  FormLogoPlacement,
  LogoAnalysisMeta,
} from '@/services/forms/iforms-service';
import { hexToLuminance, pickSmartPlacement } from '@/lib/smart-logo-layout';

interface SmartFormHeaderProps {
  title: string;
  description?: string | null;
  logoUrl?: string | null;
  logoPlacement: FormLogoPlacement;
  logoMeta?: LogoAnalysisMeta | null;
  brandColor: string;
  brandForegroundColor: string;
  compact?: boolean;
}

export const SmartFormHeader: React.FC<SmartFormHeaderProps> = ({
  title,
  description,
  logoUrl,
  logoPlacement,
  logoMeta,
  brandColor,
  brandForegroundColor,
  compact = false,
}) => {
  const smart = pickSmartPlacement(logoMeta, title, description, brandColor);
  const resolvedPlacement =
    logoPlacement === 'AUTO' ? smart.placement : logoPlacement;
  const useContrastBacking =
    Boolean(logoUrl) &&
    (logoMeta?.needsContrastBadge ?? smart.needsContrastBadge);

  const bgLum = hexToLuminance(brandColor);
  const backingStyle: React.CSSProperties = useContrastBacking
    ? {
        backgroundColor: bgLum < 128 ? 'rgba(255,255,255,0.92)' : 'rgba(15,23,42,0.08)',
        padding: compact ? '6px 10px' : '8px 12px',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      }
    : {};

  const aspect = logoMeta?.aspectRatio ?? 1;
  const logoImgClass =
    aspect >= 2.1
      ? compact
        ? 'h-7 max-w-[150px] w-auto object-contain'
        : 'h-10 max-w-[220px] w-auto object-contain'
      : aspect < 0.75
        ? compact
          ? 'h-12 w-auto max-w-[70px] object-contain'
          : 'h-16 w-auto max-w-[100px] object-contain'
        : compact
          ? 'h-10 w-10 object-contain'
          : 'h-14 w-14 object-contain';

  const renderLogo = () =>
    logoUrl ? (
      <div className="inline-flex items-center justify-center shrink-0" style={backingStyle}>
        <img
          src={logoUrl}
          alt={title || 'Brand logo'}
          className={logoImgClass}
        />
      </div>
    ) : null;

  const displayTitle = title?.trim() || 'Untitled Form';
  const paddingClass = compact ? 'p-4' : 'px-7 py-6';

  return (
    <div
      style={{
        backgroundColor: brandColor || '#032125',
        color: brandForegroundColor || '#ffffff',
      }}
      className={`${paddingClass} transition-all`}
    >
      {resolvedPlacement === 'CENTERED_TOP' && (
        <div className="flex flex-col items-center text-center gap-3">
          {renderLogo()}
          <div className="space-y-1 max-w-xl">
            <h2 className={compact ? 'text-base font-semibold leading-tight' : 'text-2xl font-bold leading-tight'}>
              {displayTitle}
            </h2>
            {description && (
              <p className={`${compact ? 'text-[11px]' : 'text-sm'} opacity-85 leading-relaxed`}>
                {description}
              </p>
            )}
          </div>
        </div>
      )}

      {resolvedPlacement === 'STACKED_LEFT' && (
        <div className="flex flex-col items-start text-left gap-3">
          {renderLogo()}
          <div className="space-y-1">
            <h2 className={compact ? 'text-base font-semibold leading-tight' : 'text-2xl font-bold leading-tight'}>
              {displayTitle}
            </h2>
            {description && (
              <p className={`${compact ? 'text-[11px]' : 'text-sm'} opacity-85 leading-relaxed max-w-xl`}>
                {description}
              </p>
            )}
          </div>
        </div>
      )}

      {resolvedPlacement === 'SPLIT_HEADER' && (
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h2 className={compact ? 'text-base font-semibold leading-tight' : 'text-2xl font-bold leading-tight'}>
              {displayTitle}
            </h2>
            {description && (
              <p className={`${compact ? 'text-[11px]' : 'text-sm'} opacity-85 leading-relaxed`}>
                {description}
              </p>
            )}
          </div>
          {renderLogo()}
        </div>
      )}

      {resolvedPlacement === 'INLINE_LEFT' && (
        <div className="flex items-center gap-4">
          {renderLogo()}
          <div className="space-y-1 min-w-0">
            <h2 className={compact ? 'text-base font-semibold leading-tight' : 'text-2xl font-bold leading-tight'}>
              {displayTitle}
            </h2>
            {description && (
              <p className={`${compact ? 'text-[11px]' : 'text-sm'} opacity-85 leading-relaxed`}>
                {description}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
