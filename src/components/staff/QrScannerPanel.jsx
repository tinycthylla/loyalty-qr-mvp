import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CameraOff, Phone, QrCode, Search, Sparkles, UserCheck } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import { useLoyalty } from '../../context/LoyaltyContext';
import { normalizeQuery, parseScannedQrPayload } from '../../utils/formatters';

const READER_ELEMENT_ID = 'qr-reader-container';

export function QrScannerPanel({ onSelectCustomer }) {
  const { tenant, customers, findCustomerByLookup } = useLoyalty();
  const scannerRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [showFallback, setShowFallback] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scanError, setScanError] = useState('');

  const stopCamera = async () => {
    const instance = scannerRef.current;
    if (!instance) {
      setCameraActive(false);
      return;
    }
    try {
      if (instance.isScanning) {
        await instance.stop();
      }
      instance.clear();
    } catch {
      // Ignore cleanup errors if stream was already stopped
    } finally {
      scannerRef.current = null;
      setCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleDecodedPayload = async (decodedText) => {
    const lookupKey = parseScannedQrPayload(decodedText);
    const matched = findCustomerByLookup(lookupKey);
    if (matched) {
      setScanError('');
      await stopCamera();
      onSelectCustomer(matched.id);
    } else {
      setScanError(`No se encontró ningún cliente para "${lookupKey}".`);
    }
  };

  const startCamera = async () => {
    setCameraError('');
    setScanError('');

    try {
      const html5QrCode = new Html5Qrcode(READER_ELEMENT_ID);
      scannerRef.current = html5QrCode;
      setCameraActive(true);

      await html5QrCode.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 210, height: 210 } },
        (decodedText) => {
          handleDecodedPayload(decodedText);
        },
        () => {
          // Ignore per-frame decode misses
        }
      );
    } catch {
      scannerRef.current = null;
      setCameraActive(false);
      setCameraError(
        'No se pudo acceder a la cámara en este dispositivo. Usa el modo de simulación o búsqueda por teléfono.'
      );
      setShowFallback(true);
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = normalizeQuery(searchQuery);
    if (!q) return customers;
    return customers.filter(
      (c) =>
        normalizeQuery(c.phone).includes(q) ||
        normalizeQuery(c.member_code).includes(q) ||
        normalizeQuery(c.full_name).includes(q)
    );
  }, [customers, searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const match = findCustomerByLookup(searchQuery);
    if (match) {
      setScanError('');
      stopCamera();
      onSelectCustomer(match.id);
    } else {
      setScanError('No encontramos un cliente con ese teléfono o código.');
    }
  };

  const primaryDemoCustomer = customers[0] || null;

  return (
    <div className="space-y-4">
      {/* Camera Scanner Card */}
      <div className="bg-brand-surface rounded-2xl border border-brand-border p-4 shadow-soft">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-sm font-semibold text-brand-text">Escáner QR de Cliente</h2>
            <p className="text-xs text-brand-muted mt-0.5">{tenant.copy.staffScannerHint}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-brand-canvas border border-brand-border text-brand-secondary">
            <QrCode className="w-3.5 h-3.5" />
            Cámara
          </span>
        </div>

        {/* html5-qrcode target container */}
        <div className="relative rounded-2xl overflow-hidden bg-brand-primary/[0.04] border border-dashed border-brand-secondary/35 min-h-[210px] flex flex-col items-center justify-center p-3">
          <div
            id={READER_ELEMENT_ID}
            className={`w-full ${cameraActive ? 'block' : 'hidden'}`}
          />

          {!cameraActive && (
            <div className="text-center py-4 px-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-primary text-brand-accent flex items-center justify-center mx-auto mb-3 shadow-sm">
                <Camera className="w-5 h-5" />
              </div>
              <p className="text-xs text-brand-muted max-w-[240px] mx-auto">
                Activa la cámara para leer el código QR desde la billetera del cliente.
              </p>
              <button
                type="button"
                onClick={startCamera}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary text-white hover:bg-brand-secondary transition-colors text-xs font-semibold"
              >
                <Camera className="w-4 h-4 text-brand-accent" />
                <span>Activar cámara QR</span>
              </button>
            </div>
          )}
        </div>

        {cameraActive && (
          <button
            type="button"
            onClick={stopCamera}
            className="mt-3 w-full py-2.5 rounded-xl border border-brand-border text-xs font-semibold text-brand-text hover:bg-brand-canvas flex items-center justify-center gap-2 transition-colors"
          >
            <CameraOff className="w-3.5 h-3.5" />
            <span>Detener cámara</span>
          </button>
        )}

        {cameraError && (
          <p className="mt-3 text-xs text-brand-text bg-brand-canvas border border-brand-border rounded-xl px-3 py-2.5">
            {cameraError}
          </p>
        )}

        {scanError && (
          <p className="mt-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
            {scanError}
          </p>
        )}
      </div>

      {/* Fallback CTA Button */}
      <button
        type="button"
        onClick={() => setShowFallback((v) => !v)}
        className={`w-full py-3.5 px-4 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
          showFallback
            ? 'bg-brand-secondary text-white border-brand-secondary'
            : 'bg-brand-surface text-brand-primary border-brand-primary/25 hover:border-brand-primary/50 shadow-soft'
        }`}
      >
        <Search className="w-4 h-4" />
        <span>{tenant.copy.staffFallbackButton}</span>
      </button>

      {/* Fallback Panel: 1-Click Simulate + Phone/Code Search */}
      {showFallback && (
        <div className="bg-brand-surface rounded-2xl border border-brand-border p-4 shadow-soft space-y-4">
          {primaryDemoCustomer && (
            <div className="rounded-xl bg-brand-primary text-white p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-brand-accent font-semibold">
                  <Sparkles className="w-3 h-3" />
                  Simulación rápida
                </span>
                <p className="text-sm font-semibold truncate mt-0.5">
                  {primaryDemoCustomer.full_name}
                </p>
                <p className="text-[11px] text-white/75">
                  {primaryDemoCustomer.member_code} · {primaryDemoCustomer.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onSelectCustomer(primaryDemoCustomer.id);
                }}
                className="px-3 py-2 rounded-xl bg-white text-brand-primary hover:bg-brand-canvas text-xs font-semibold shrink-0 transition-colors"
              >
                Simular QR
              </button>
            </div>
          )}

          {/* Phone or code search */}
          <form onSubmit={handleSearchSubmit} className="space-y-2">
            <label
              htmlFor="staff-phone-search"
              className="block text-xs font-semibold text-brand-text"
            >
              Buscar cliente por teléfono, código o nombre
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Phone className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="staff-phone-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setScanError('');
                  }}
                  placeholder={
                    primaryDemoCustomer
                      ? `Ej: ${primaryDemoCustomer.phone} o ${primaryDemoCustomer.member_code}`
                      : 'Teléfono, código o nombre'
                  }
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-brand-border bg-brand-canvas focus:bg-white focus:outline-none focus:border-brand-secondary transition-colors"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-semibold hover:bg-brand-secondary transition-colors shrink-0"
              >
                Buscar
              </button>
            </div>
          </form>

          {/* Directory quick picks */}
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-wider text-brand-muted font-semibold">
              Clientes registrados ({filteredCustomers.length})
            </p>
            <div className="divide-y divide-brand-border/80 rounded-xl border border-brand-border overflow-hidden">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <button
                    key={customer.id}
                    type="button"
                    onClick={() => {
                      stopCamera();
                      onSelectCustomer(customer.id);
                    }}
                    className="w-full px-3.5 py-2.5 bg-white hover:bg-brand-canvas text-left flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-brand-text truncate">
                        {customer.full_name}
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        {customer.member_code} · {customer.phone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-brand-primary">
                        {customer.points_balance} {tenant.points.unitShort}
                      </span>
                      <UserCheck className="w-4 h-4 text-brand-secondary" />
                    </div>
                  </button>
                ))
              ) : (
                <p className="p-3.5 text-xs text-brand-muted text-center">
                  Sin coincidencias para "{searchQuery}".
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
