import React from 'react';

/**
 * Mobile-first frame that renders full-bleed on small screens and as a sleek,
 * centered luxury mobile container on desktop viewports.
 */
export function MobileShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-brand-canvas sm:py-8 sm:px-4 pb-24 sm:pb-28 flex justify-center items-start">
      <div className="w-full sm:max-w-[430px] min-h-screen sm:min-h-[780px] bg-brand-canvas sm:rounded-[28px] sm:border sm:border-brand-border sm:shadow-phone overflow-hidden flex flex-col relative">
        {children}
      </div>
    </div>
  );
}
