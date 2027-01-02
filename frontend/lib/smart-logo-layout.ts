import {
  FormLogoPlacement,
  LogoAnalysisMeta,
} from '@/services/forms/iforms-service';

export function hexToLuminance(hex: string): number {
  const clean = (hex || '#ffffff').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return 255;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function pickSmartPlacement(
  meta: LogoAnalysisMeta | null | undefined,
  title: string,
  description: string | null | undefined,
  brandColor: string,
): {
  placement: Exclude<FormLogoPlacement, 'AUTO'>;
  needsContrastBadge: boolean;
  rationale: string;
} {
  const aspectRatio = meta?.aspectRatio ?? 1;
  const titleLen = (title || '').trim().length;
  const descLen = (description || '').trim().length;
  const bgLum = hexToLuminance(brandColor);

  let needsContrastBadge = false;
  if (typeof meta?.averageLuminance === 'number') {
    const contrastDelta = Math.abs(meta.averageLuminance - bgLum);
    needsContrastBadge = contrastDelta < 75;
  }

  let placement: Exclude<FormLogoPlacement, 'AUTO'>;
  let rationale: string;

  if (aspectRatio >= 2.1) {
    placement = titleLen > 28 || descLen > 70 ? 'STACKED_LEFT' : 'CENTERED_TOP';
    rationale =
      placement === 'CENTERED_TOP'
        ? `Wide wordmark (${aspectRatio.toFixed(1)}:1) placed centered above the title for clean symmetry.`
        : `Wide wordmark (${aspectRatio.toFixed(1)}:1) stacked left above longer copy so text stays easy to scan.`;
  } else if (aspectRatio < 0.75) {
    placement = 'SPLIT_HEADER';
    rationale = `Portrait crest (${aspectRatio.toFixed(1)}:1) anchored opposite the text for balanced visual weight.`;
  } else if (aspectRatio > 1.45) {
    placement = 'STACKED_LEFT';
    rationale = `Horizontal logo (${aspectRatio.toFixed(1)}:1) stacked above the heading to prevent cramped wrapping.`;
  } else {
    placement = descLen > 110 ? 'STACKED_LEFT' : 'INLINE_LEFT';
    rationale =
      placement === 'INLINE_LEFT'
        ? `Compact mark (${aspectRatio.toFixed(1)}:1) locked inline beside the title for crisp hierarchy.`
        : `Compact mark (${aspectRatio.toFixed(1)}:1) stacked above detailed description for comfortable reading width.`;
  }

  if (needsContrastBadge) {
    rationale += ' Auto-added subtle contrast backing so the logo pops against the brand color.';
  }

  return { placement, needsContrastBadge, rationale };
}

export async function analyzeLogoImage(
  src: string,
  title: string,
  description: string | null | undefined,
  brandColor: string,
): Promise<LogoAnalysisMeta> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const width = img.naturalWidth || 100;
      const height = img.naturalHeight || 100;
      const aspectRatio = Number((width / Math.max(1, height)).toFixed(2));

      let averageLuminance: number | undefined;
      let hasTransparency: boolean | undefined;

      try {
        const sampleSize = 48;
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, sampleSize / Math.max(width, height));
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let lumSum = 0;
          let opaqueCount = 0;
          let transparentCount = 0;
          for (let i = 0; i < pixels.length; i += 4) {
            const a = pixels[i + 3];
            if (a < 30) {
              transparentCount++;
              continue;
            }
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];
            lumSum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
            opaqueCount++;
          }
          if (opaqueCount > 0) {
            averageLuminance = Math.round(lumSum / opaqueCount);
          }
          hasTransparency = transparentCount > opaqueCount * 0.05;
        }
      } catch {
        // Cross-origin canvas taint fallback: rely on dimensions & aspect ratio only
      }

      const baseMeta: LogoAnalysisMeta = {
        width,
        height,
        aspectRatio,
        averageLuminance,
        hasTransparency,
      };
      const decision = pickSmartPlacement(baseMeta, title, description, brandColor);
      resolve({
        ...baseMeta,
        recommendedPlacement: decision.placement,
        needsContrastBadge: decision.needsContrastBadge,
        rationale: decision.rationale,
      });
    };

    img.onerror = () => {
      resolve({
        aspectRatio: 1,
        recommendedPlacement: 'INLINE_LEFT',
        needsContrastBadge: false,
        rationale: 'Could not inspect image pixels — using clean inline lockup.',
      });
    };

    img.src = src;
  });
}
