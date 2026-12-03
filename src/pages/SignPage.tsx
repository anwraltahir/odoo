import React, { useState, useRef, useEffect } from 'react';
import { PenTool, Plus, Trash2, ShieldCheck, RotateCcw, Check } from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { SignatureRequest } from '../types';
import { formatDateOnly, formatDateTime } from '../i18n/translations';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';

export const SignPage: React.FC = () => {
  const { data, lang, t, addSignatureRequest, applySignature, deleteSignatureRequest } =
    useWorkspace();

  const [createOpen, setCreateOpen] = useState(false);
  const [signingReq, setSigningReq] = useState<SignatureRequest | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Create form state
  const [documentTitle, setDocumentTitle] = useState('');
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 86400000);
    return d.toISOString().split('T')[0];
  });

  // Canvas signature pad refs & state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    if (!signingReq || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#0F172A';
    }
    setHasStroke(false);
  }, [signingReq]);

  const getCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ('touches' in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      return { x: touch.clientX - rect.left, y: touch.clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault();
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasStroke(true);
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  };

  const handleApplySignature = () => {
    if (!signingReq || !canvasRef.current || !hasStroke) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    applySignature(signingReq.id, dataUrl);
    setSigningReq(null);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentTitle.trim() || !signerName.trim() || !signerEmail.trim()) return;
    addSignatureRequest({
      documentTitle: documentTitle.trim(),
      signerName: signerName.trim(),
      signerEmail: signerEmail.trim(),
      dueDate,
    });
    setDocumentTitle('');
    setSignerName('');
    setSignerEmail('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t.nav.sign}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.sign.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{t.sign.newRequest}</span>
        </button>
      </div>

      {/* Signature Requests List */}
      {data.signatures.length === 0 ? (
        <EmptyState
          icon={PenTool}
          title={t.sign.emptyTitle}
          description={t.sign.emptyDesc}
          actionLabel={t.sign.newRequest}
          onAction={() => setCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.signatures.map((req) => (
            <div
              key={req.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{req.documentTitle}</h3>
                    <div className="text-xs text-slate-500 mt-1">
                      {req.signerName} · {req.signerEmail}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteId(req.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 shrink-0"
                    aria-label={t.common.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-1">
                  <span
                    className={`font-semibold ${
                      req.status === 'signed' ? 'text-emerald-700' : 'text-amber-600'
                    }`}
                  >
                    {req.status === 'signed' ? t.sign.signed : t.sign.pending}
                  </span>
                  <span>·</span>
                  <span className="font-mono-num text-slate-700">
                    {t.sign.verificationCode}: {req.verificationCode}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {t.sign.dueDate}: {formatDateOnly(req.dueDate, lang)}
                  </span>
                </div>
              </div>

              {req.status === 'signed' && req.signatureDataUrl ? (
                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-center">
                    <img
                      src={req.signatureDataUrl}
                      alt={req.signerName}
                      className="max-h-24 object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                      <ShieldCheck className="w-4 h-4" />
                      <span className="font-mono-num">{req.verificationCode}</span>
                    </span>
                    <span className="tabular-nums">
                      {t.sign.signedAt}: {req.signedAt ? formatDateTime(req.signedAt, lang) : '—'}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => setSigningReq(req)}
                    className="h-9 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>{t.sign.signNow}</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Signature Request Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={t.sign.newRequest}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.sign.docTitle}
            </label>
            <input
              type="text"
              required
              value={documentTitle}
              onChange={(e) => setDocumentTitle(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.sign.signerName}
              </label>
              <input
                type="text"
                required
                value={signerName}
                onChange={(e) => setSignerName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {t.sign.dueDate}
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {t.sign.signerEmail}
            </label>
            <input
              type="email"
              required
              dir="ltr"
              value={signerEmail}
              onChange={(e) => setSignerEmail(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-slate-200 text-sm text-start focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="h-10 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium"
            >
              {t.common.create}
            </button>
          </div>
        </form>
      </Modal>

      {/* Interactive HTML5 Canvas Signature Pad Modal */}
      <Modal
        open={signingReq !== null}
        onClose={() => setSigningReq(null)}
        title={t.sign.signaturePadTitle}
        subtitle={
          signingReq
            ? `${signingReq.documentTitle} · ${signingReq.verificationCode}`
            : undefined
        }
        size="lg"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">{t.sign.signaturePadHint}</p>
          <div className="border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 overflow-hidden touch-none">
            <canvas
              ref={canvasRef}
              className="w-full h-56 block cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={clearCanvas}
              className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.sign.clearPad}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSigningReq(null)}
                className="h-10 px-4 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={!hasStroke}
                onClick={handleApplySignature}
                className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>{t.sign.applySignature}</span>
              </button>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteSignatureRequest(deleteId);
        }}
      />
    </div>
  );
};
