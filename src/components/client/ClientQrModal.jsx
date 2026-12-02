import React, { useEffect } from 'react';
import { Phone, ShieldCheck, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useLoyalty } from '../../context/LoyaltyContext';
import { buildCustomerQrPayload } from '../../utils/formatters';
import { BrandLogo } from '../common/BrandLogo';

/**
 * High-contrast pure white modal for reliable scanning at the counter.
 * Strictly avoids gold text on white surfaces for WCAG contrast.
 */
export function ClientQrModal({ isOpen, onClose, customer }) {
  const { tenant } = useLoyalty();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !customer) return null;

  const qrValue = buildCustomerQrPayload(tenant.id, customer.member_code);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-primary/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Código QR de cliente"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[360px] bg-white text-brand-text rounded-3xl p-6 shadow-2xl border border-brand-border relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar código QR"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-brand-canvas hover:bg-brand-border/60 text-brand-text flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center text-center pt-1">
          <BrandLogo tone="dark" size="sm" align="center" />

          <p className="mt-4 text-xs uppercase tracking-[0.18em] text-brand-muted font-medium">
            {tenant.programName}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-brand-text">{customer.full_name}</h2>

          {/* Pure white high-contrast QR container */}
          <div className="mt-5 p-5 bg-white rounded-2xl border-2 border-brand-primary/15 shadow-soft">
            <QRCodeSVG
              value={qrValue}
              size={208}
              bgColor={tenant.theme['--brand-surface']}
              fgColor={tenant.theme['--brand-text']}
              level="M"
              includeMargin={false}
            />
          </div>

          {/* Member code & phone */}
          <div className="mt-5 w-full rounded-2xl bg-brand-canvas border border-brand-border px-4 py-3 flex items-center justify-between gap-2">
            <div className="text-left">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-brand-muted">
                Código miembro
              </span>
              <span className="text-base font-bold tracking-wider text-brand-primary">
                {customer.member_code}
              </span>
            </div>
            <div className="h-7 w-px bg-brand-border" />
            <div className="text-right">
              <span className="block text-[10px] uppercase tracking-[0.16em] text-brand-muted">
                Teléfono
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-text">
                <Phone className="w-3.5 h-3.5 text-brand-secondary" />
                {customer.phone}
              </span>
            </div>
          </div>

          <p className="mt-4 text-xs text-brand-muted leading-relaxed flex items-start gap-1.5 text-left">
            <ShieldCheck className="w-4 h-4 text-brand-secondary shrink-0 mt-0.5" />
            <span>{tenant.copy.clientQrHelper}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
