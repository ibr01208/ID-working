import { useEffect, useRef, useState } from 'react';
import { Camera, Image as ImageIcon, RefreshCw, Send, AlertCircle, CheckCircle2, Loader2, X, ShieldCheck, Fingerprint, Trash2, Sparkles, Copy, Check } from 'lucide-react';
import { Modal } from '@/components/Modal';
import { fileToCompressedDataUrl } from '@/lib/image';
import { DEMO_TEST_NIN, makeUniqueReferenceNumber, simulateReview, validateNinFormat } from '@/lib/id';
import { sampleDocumentDataUrl } from '@/lib/sampleDocument';
import { DOCUMENT_TYPES } from '@/lib/format';
import { addApplication, getApplications } from '@/lib/storage';
import type { Route } from '@/App';
import type { IDApplication, IDDocumentType, StoredUser } from '@/types';

interface UploadPageProps {
  user: StoredUser;
  onNavigate: (route: Route) => void;
  onApplicationAdded: () => void;
}

type Step = 'capture' | 'review' | 'submitted';

export function UploadPage({ user, onNavigate, onApplicationAdded }: UploadPageProps) {
  const [step, setStep] = useState<Step>('capture');
  const [documentType, setDocumentType] = useState<IDDocumentType>('national_id');
  const [nin, setNin] = useState('');
  const [ninError, setNinError] = useState<string | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [result, setResult] = useState<IDApplication | null>(null);
  const [refCopied, setRefCopied] = useState(false);

  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const needsNin = user.country === 'Nigeria';

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  };

  // In-app camera: retried against each device until one grants access, with a
  // graceful fall-back to the system camera app when none do (common on Android
  // when the embedded view is blocked).
  useEffect(() => {
    if (!cameraOpen) {
      stopCamera();
      return;
    }
    let cancelled = false;
    (async () => {
      const attempts: MediaStreamConstraints[] = [
        { video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } }, audio: false },
        { video: { facingMode: 'environment' }, audio: false },
        { video: true, audio: false },
      ];
      let stream: MediaStream | null = null;
      for (const constraints of attempts) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(constraints);
          break;
        } catch {
          // try the next constraint set
        }
      }
      if (!stream) {
        if (!cancelled) {
          setCameraError(
            'This device blocked the in-app camera. No problem — tap “System camera” below to capture with your phone’s camera app.'
          );
        }
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        video.setAttribute('playsinline', 'true');
        try {
          await video.play();
        } catch {
          // Autoplay can be refused until a user gesture; capture still works.
        }
      }
      setCameraReady(true);
      setCameraError(null);
    })();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [cameraOpen]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPageError('Please choose an image file (photo of your document).');
      return;
    }
    setPageError(null);
    setProcessing(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setImageDataUrl(dataUrl);
      setStep('review');
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Could not read that image.');
    } finally {
      setProcessing(false);
    }
  };

  const openLiveCamera = () => {
    if (typeof navigator !== 'undefined' && !navigator.mediaDevices?.getUserMedia) {
      // No in-browser camera API — open the phone's own camera app instead.
      cameraInputRef.current?.click();
      return;
    }
    setCameraError(null);
    setCameraOpen(true);
  };

  const shoot = () => {
    const video = videoRef.current;
    if (!video || !cameraReady) return;
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1400 / Math.max(video.videoWidth || 1, video.videoHeight || 1));
    canvas.width = Math.round((video.videoWidth || 640) * scale);
    canvas.height = Math.round((video.videoHeight || 480) * scale);
    canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height);
    setImageDataUrl(canvas.toDataURL('image/jpeg', 0.82));
    stopCamera();
    setCameraOpen(false);
    setStep('review');
  };

  const checkNin = (value: string): boolean => {
    if (!needsNin || documentType !== 'national_id') return true;
    const problem = validateNinFormat(value);
    setNinError(problem);
    return problem === null;
  };

  const submit = () => {
    if (!imageDataUrl) {
      setPageError('Please add a photo of your document first.');
      setStep('capture');
      return;
    }
    if (!checkNin(nin)) return;

    const outcome = simulateReview();
    const app: IDApplication = {
      id: `app-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      userId: user.id,
      documentType,
      nin: needsNin && documentType === 'national_id' ? `•••• •••${nin.replace(/\D/g, '').slice(-3)}` : null,
      referenceNumber: makeUniqueReferenceNumber(),
      imageDataUrl,
      status: outcome.status,
      submittedAt: new Date().toISOString(),
      reviewedAt: outcome.status === 'pending' ? null : new Date().toISOString(),
      rejectionReason: outcome.reason,
      targetProgram: Math.random() < 0.5 ? 'ME PASS' : 'ME ID',
    };

    addApplication(app);
    onApplicationAdded();
    setResult(app);
    setStep('submitted');
  };

  const useSampleDocument = () => {
    setImageDataUrl(sampleDocumentDataUrl());
    setPageError(null);
    setStep('review');
  };

  const reset = () => {
    setStep('capture');
    setImageDataUrl(null);
    setNin('');
    setNinError(null);
    setResult(null);
    setPageError(null);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 sm:py-12 pb-28 sm:pb-12">
      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-blue-900 tracking-tight">Submit your ID</h1>
        <p className="mt-1.5 text-blue-600">
          Add a photo of your identity document{needsNin ? ' and your NIN' : ''} to apply for ME PASS or ME ID.
        </p>
      </header>

      {step === 'capture' && (
        <div className="space-y-5">
          <div>
            <span className="block text-xs font-bold text-blue-900 mb-1.5 uppercase tracking-wide">Step 1 of 3 · Choose document type</span>
            <div className="grid gap-2">
              {DOCUMENT_TYPES.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setDocumentType(t.value)}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition-all ${
                    documentType === t.value
                      ? 'border-blue-600 bg-blue-50 text-blue-900 ring-2 ring-blue-600/20'
                      : 'border-blue-100 bg-white text-blue-800 hover:border-blue-300'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${documentType === t.value ? 'border-blue-600 bg-blue-600 ring-2 ring-white ring-inset' : 'border-blue-300'}`} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {needsNin && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-blue-900 mb-1.5 uppercase tracking-wide">
                <Fingerprint className="w-3.5 h-3.5" />
                {documentType === 'national_id' ? 'Your 11-digit NIN (required)' : 'NIN (optional for this document)'}
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={nin}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 11);
                  setNin(digits);
                  setNinError(null);
                }}
                placeholder="12345678901"
                className={`w-full rounded-xl border bg-white px-4 py-3.5 text-lg font-semibold tracking-[0.2em] text-blue-900 placeholder:text-slate-300 placeholder:tracking-[0.2em] outline-none focus:ring-2 transition-all ${
                  ninError ? 'border-red-400 focus:ring-red-400/20' : 'border-blue-200 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {ninError ? (
                <p className="mt-1.5 text-xs text-red-600 font-medium">{ninError}</p>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500">
                  For testing, use the demo value{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setNin(DEMO_TEST_NIN);
                      setNinError(null);
                    }}
                    className="font-bold text-blue-600 underline decoration-dotted hover:text-blue-800"
                  >
                    {DEMO_TEST_NIN}
                  </button>{' '}
                  — it fills the field with dummy data only.
                </p>
              )}
            </div>
          )}

          <div>
            <span className="block text-xs font-bold text-blue-900 mb-1.5 uppercase tracking-wide">Step 2 of 3 · Add document photo</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={openLiveCamera}
                className="flex flex-col items-center gap-2 rounded-2xl bg-blue-600 text-white font-bold px-4 py-6 shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
              >
                <Camera className="w-7 h-7" />
                Open camera
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex flex-col items-center gap-2 rounded-2xl bg-white text-blue-700 font-bold border-2 border-blue-200 px-4 py-6 hover:bg-blue-50 hover:border-blue-300 active:scale-[.98] transition-all"
              >
                <ImageIcon className="w-7 h-7" />
                Phone gallery
              </button>
            </div>
            {/* Hidden system-camera fallback input; capture attribute opens the rear camera on Android. */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="mt-3 w-full text-center text-xs font-semibold text-blue-500 hover:text-blue-700 hover:underline"
            >
              Camera button not working? Use the system camera app instead
            </button>
            <button
              type="button"
              onClick={useSampleDocument}
              className="mt-2 w-full flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-violet-300 bg-violet-50/60 px-4 py-3 text-xs font-bold text-violet-700 hover:bg-violet-100 active:scale-[.98] transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Use sample fictional document (for demos)
            </button>
          </div>

          {processing && (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-blue-50 border border-blue-100 px-4 py-3 text-sm font-semibold text-blue-700">
              <Loader2 className="w-4 h-4 animate-spin" />
              Preparing image preview…
            </div>
          )}

          {pageError && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {pageError}
            </div>
          )}

          <div className="flex items-start gap-2.5 rounded-2xl bg-blue-50/70 border border-blue-100 px-4 py-4 text-xs text-blue-800 leading-relaxed">
            <ShieldCheck className="w-5 h-5 flex-shrink-0 text-blue-500" />
            Tips: place the document flat on a plain surface, avoid glare, and make sure all four corners and
            every detail are clearly visible. This is a demo — nothing is uploaded to a server.
          </div>
        </div>
      )}

      {step === 'review' && imageDataUrl && (
        <div className="space-y-5">
          <span className="block text-xs font-bold text-blue-900 uppercase tracking-wide">Step 3 of 3 · Check before submitting</span>
          <div className="bg-white rounded-2xl border border-blue-100 shadow-lg shadow-blue-900/5 overflow-hidden">
            <div className="relative bg-blue-950">
              <img src={imageDataUrl} alt="Your document preview" className="w-full max-h-96 object-contain" />
              {needsNin && documentType === 'national_id' && (
                <span className="absolute top-3 left-3 rounded-full bg-blue-600/90 px-3 py-1 font-mono text-xs font-bold text-white shadow">
                  NIN •••• ••• {nin.slice(-3)}
                </span>
              )}
              <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-blue-900 shadow">
                Review your photo carefully before submitting
              </span>
            </div>
            <dl className="p-5 space-y-3 text-sm">
              <Row label="Document">
                {DOCUMENT_TYPES.find((t) => t.value === documentType)?.label}
              </Row>
              {needsNin && documentType === 'national_id' && (
                <Row label="NIN">
                  {nin ? `•••• ••• ${nin.slice(-3)}` : '—'}
                </Row>
              )}
              <Row label="Applicant">{user.fullName}</Row>
              <Row label="Country">{user.country}</Row>
            </dl>
          </div>

          {pageError && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {pageError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={submit}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
            >
              <Send className="w-5 h-5" />
              Submit for verification
            </button>
            <button
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white text-blue-700 font-bold border-2 border-blue-200 hover:bg-blue-50 active:scale-[.98] transition-all"
            >
              <RefreshCw className="w-5 h-5" />
              Retake photo
            </button>
          </div>
          <button
            onClick={reset}
            className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-red-500 hover:text-red-700 hover:underline"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove photo and start over
          </button>
          <p className="text-center text-xs text-slate-500">
            Submitting runs a simulated check. Nothing leaves your device.
          </p>
        </div>
      )}

      {step === 'submitted' && result && (
        <div className="bg-white rounded-2xl border border-blue-100 shadow-lg shadow-blue-900/5 p-8 text-center">
          <span
            className={`mx-auto inline-flex w-16 h-16 rounded-full items-center justify-center ${
              result.status === 'approved'
                ? 'bg-emerald-100 text-emerald-600'
                : result.status === 'rejected'
                  ? 'bg-red-100 text-red-600'
                  : 'bg-amber-100 text-amber-600'
            }`}
          >
            <CheckCircle2 className="w-8 h-8" />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-blue-900">
            {result.status === 'approved'
              ? 'Approved!'
              : result.status === 'rejected'
                ? 'Not approved this time'
                : 'Submission received'}
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-sm mx-auto leading-relaxed">
            {result.status === 'approved' && 'Your document passed the simulated verification check.'}
            {result.status === 'pending' && 'Your document is now pending review. Check your dashboard for updates.'}
            {result.status === 'rejected' && ` ${result.rejectionReason ?? 'Please try again with a clearer photo.'}`}
          </p>
          <div className="mt-5 rounded-xl bg-blue-50 border border-blue-100 px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="text-left min-w-0">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-400">Reference number</span>
                <span className="block font-mono font-bold text-blue-900 truncate">{result.referenceNumber}</span>
              </div>
              <button
                onClick={() => {
                  void navigator.clipboard?.writeText(result.referenceNumber).then(() => {
                    setRefCopied(true);
                    window.setTimeout(() => setRefCopied(false), 2000);
                  });
                }}
                className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-white border border-blue-200 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100 active:scale-[.98] transition-all"
              >
                {refCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {refCopied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="mt-2 text-left text-[11px] text-blue-600">Keep this reference to track your application.</p>
          </div>
          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all"
            >
              Go to dashboard
            </button>
            <button
              onClick={reset}
              className="px-6 py-3 rounded-xl bg-white text-blue-700 font-bold border-2 border-blue-200 hover:bg-blue-50 active:scale-[.98] transition-all"
            >
              Submit another
            </button>
          </div>
        </div>
      )}

      <Modal open={cameraOpen} onClose={() => setCameraOpen(false)} title="Take document photo">
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-blue-950 aspect-[3/4]">
            <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
            {!cameraReady && !cameraError && (
              <div className="absolute inset-0 flex items-center justify-center text-blue-200 text-sm font-semibold">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            )}
            {cameraReady && (
              <div className="absolute inset-6 border-2 border-white/70 rounded-lg pointer-events-none" />
            )}
          </div>
          {cameraError && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              {cameraError}
            </div>
          )}
          <div className="flex gap-3">
            <button
              onClick={shoot}
              disabled={!cameraReady}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-blue-600 text-white font-bold shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-[.98] transition-all disabled:opacity-50"
            >
              <Camera className="w-5 h-5" />
              Capture
            </button>
            <button
              onClick={() => {
                stopCamera();
                setCameraOpen(false);
                cameraInputRef.current?.click();
              }}
              className="px-4 py-3.5 rounded-xl bg-white text-blue-700 font-bold border-2 border-blue-200 hover:bg-blue-50 active:scale-[.98] transition-all"
            >
              System camera
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-slate-500 flex-shrink-0">{label}</dt>
      <dd className="font-semibold text-blue-900 text-right">{children}</dd>
    </div>
  );
}
