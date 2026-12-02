import React from 'react';
import { useLoyalty } from '../../context/LoyaltyContext';

/**
 * Minimalist geometric brand wordmark driven by tenantConfig.
 * Ready to be replaced by an SVG asset via `tenant.logo.svgUrl`.
 *
 * Accessibility note: Use `tone="gold"` or `tone="white"` ONLY on dark
 * surfaces (e.g. --brand-primary or --brand-secondary). Use `tone="dark"` on
 * light surfaces.
 */
export function BrandLogo({ tone = 'white', size = 'md', align = 'left', className = '' }) {
  const { tenant } = useLoyalty();
  const { primary, secondary, svgUrl } = tenant.logo;

  if (svgUrl) {
    return (
      <img
        src={svgUrl}
        alt={tenant.name}
        className={`object-contain ${size === 'sm' ? 'h-7' : size === 'lg' ? 'h-12' : 'h-9'} ${className}`}
      />
    );
  }

  const toneClass =
    tone === 'gold'
      ? 'text-brand-accent'
      : tone === 'dark'
        ? 'text-brand-primary'
        : 'text-white';

  const secondaryToneClass =
    tone === 'gold'
      ? 'text-brand-accent/85'
      : tone === 'dark'
        ? 'text-brand-secondary'
        : 'text-white/80';

  const primarySizeClass =
    size === 'sm'
      ? 'text-xl tracking-[0.3em]'
      : size === 'lg'
        ? 'text-4xl tracking-[0.34em]'
        : 'text-[26px] tracking-[0.32em]';

  const secondarySizeClass =
    size === 'sm'
      ? 'text-[9px] tracking-[0.42em] mt-0.5'
      : size === 'lg'
        ? 'text-[11px] tracking-[0.52em] mt-1'
        : 'text-[10px] tracking-[0.46em] mt-0.5';

  const alignClass =
    align === 'center'
      ? 'items-center text-center'
      : align === 'right'
        ? 'items-end text-right'
        : 'items-start text-left';

  return (
    <div
      className={`inline-flex flex-col select-none font-brand leading-none ${alignClass} ${className}`}
      aria-label={tenant.name}
    >
      <span className={`font-extralight uppercase pl-[0.3em] ${primarySizeClass} ${toneClass}`}>
        {primary}
      </span>
      {secondary && (
        <span
          className={`font-light uppercase pl-[0.46em] ${secondarySizeClass} ${secondaryToneClass}`}
        >
          {secondary}
        </span>
      )}
    </div>
  );
}
