import React, { useState, useMemo } from 'react';
import {
  Phone,
  MessageSquare,
  Image as ImageIcon,
  ExternalLink,
  Download,
  Share2,
  Eye,
  Edit3,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Info,
  Layers
} from 'lucide-react';
import { processRecipientNumber } from '../utils/phoneValidation';
import {
  parseMultipleDriveInputs,
  getDriveImageUrls,
  generateWhatsAppUrl,
  downloadImage,
  shareMultipleImagesAndBiodata,
  isDriveFolder,
} from '../utils/whatsapp';
import ImagePreviewModal from '../components/ImagePreviewModal';

function SinglePhotoCard({ urlOrId, index, total, onPreview }) {
  const [activeUrlIndex, setActiveUrlIndex] = useState(0);
  const [hasError, setHasError] = useState(false);

  const driveInfo = useMemo(() => getDriveImageUrls(urlOrId), [urlOrId]);
  const candidates = useMemo(() => {
    return [
      driveInfo.previewUrl,
      driveInfo.fallbackPreviewUrl,
      driveInfo.altPreviewUrl,
    ].filter(Boolean);
  }, [driveInfo]);

  const handleError = () => {
    if (activeUrlIndex < candidates.length - 1) {
      setActiveUrlIndex((i) => i + 1);
    } else {
      setHasError(true);
    }
  };

  const currentUrl = candidates[activeUrlIndex];

  return (
    <div
      onClick={() => onPreview(currentUrl)}
      className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex items-center justify-center cursor-pointer group hover:border-slate-700 transition"
      style={{ height: total === 1 ? '180px' : '140px' }}
    >
      {total > 1 && (
        <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md bg-slate-900/90 text-[10px] font-bold text-emerald-400 border border-slate-700/60 shadow">
          #{index + 1}
        </span>
      )}

      <span className="absolute bottom-1.5 right-1.5 z-10 p-1 rounded-md bg-slate-900/80 text-slate-300 opacity-0 group-hover:opacity-100 transition shadow">
        <Eye className="w-3.5 h-3.5" />
      </span>

      {!hasError && currentUrl ? (
        <img
          src={currentUrl}
          alt={`Sister's Photo ${index + 1}`}
          onError={handleError}
          className="w-full h-full object-cover rounded-xl"
          loading="lazy"
        />
      ) : (
        <div className="p-3 text-center space-y-1">
          <AlertCircle className="w-5 h-5 text-amber-400 mx-auto" />
          <p className="text-[10px] text-slate-400">Protected link</p>
        </div>
      )}
    </div>
  );
}

export default function Home({ biodata, driveUrl, countryCode, onNavigateSettings }) {
  const [recipientInput, setRecipientInput] = useState('');
  const [isEditingBiodata, setIsEditingBiodata] = useState(false);
  const [tempBiodata, setTempBiodata] = useState(biodata);
  const [previewModalUrl, setPreviewModalUrl] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);
  const [isSharing, setIsSharing] = useState(false);

  // Sync tempBiodata if saved biodata updates from settings
  React.useEffect(() => {
    setTempBiodata(biodata);
  }, [biodata]);

  // Recipient validation
  const phoneValidation = useMemo(() => {
    return processRecipientNumber(recipientInput, countryCode);
  }, [recipientInput, countryCode]);

  // Parse all photo inputs
  const photoInputs = useMemo(() => {
    return parseMultipleDriveInputs(driveUrl);
  }, [driveUrl]);

  const hasFolderLink = useMemo(() => {
    return photoInputs.some((link) => isDriveFolder(link));
  }, [photoInputs]);

  // Display notice helper
  const showNotice = (msg, type = 'success') => {
    setActionNotice({ msg, type });
    setTimeout(() => setActionNotice(null), 4000);
  };

  // Download all photos to device
  const handleDownloadAllImages = async () => {
    if (photoInputs.length === 0) {
      showNotice('Please configure Google Drive photo(s) in Settings first.', 'error');
      return;
    }

    let downloadedCount = 0;
    for (let i = 0; i < photoInputs.length; i++) {
      const info = getDriveImageUrls(photoInputs[i]);
      const targetUrl = info.downloadUrl || info.previewUrl;
      if (targetUrl) {
        const res = await downloadImage(targetUrl, `sister-biodata-photo-${i + 1}.jpg`);
        if (res.success) downloadedCount++;
      }
    }

    showNotice(
      downloadedCount > 1
        ? `Downloaded ${downloadedCount} photos to device downloads/gallery!`
        : 'Photograph downloaded to device downloads/gallery!'
    );
  };

  // Method 1: Share Multiple Photos + Biodata directly to WhatsApp
  const handleShareToWhatsApp = async () => {
    if (photoInputs.length === 0) {
      showNotice('Please add at least one Google Drive photograph in Settings.', 'error');
      return;
    }

    setIsSharing(true);
    try {
      // Auto copy phone number if available
      if (phoneValidation.isValid && navigator.clipboard) {
        try {
          await navigator.clipboard.writeText(phoneValidation.fullNumber);
          showNotice(`Number +${phoneValidation.fullNumber} copied! Choose WhatsApp to share.`);
        } catch {
          // ignore clipboard errors
        }
      }

      const res = await shareMultipleImagesAndBiodata({
        title: "Sister's Matrimonial Biodata",
        text: tempBiodata,
        driveInputs: photoInputs,
      });

      if (res.shared) {
        if (res.attachedCount > 1) {
          showNotice(`Loaded ${res.attachedCount} photos and biodata together into WhatsApp!`);
        } else if (res.attachedCount === 1) {
          showNotice('Photograph and biodata loaded together into WhatsApp!');
        } else {
          showNotice('Biodata shared to WhatsApp!');
        }
      } else if (res.cancelled) {
        // User closed share sheet
      } else {
        // Fallback for desktop/unsupported browser
        showNotice('Web Share not supported on this browser. Opening WhatsApp chat...', 'info');
        handleOpenWhatsApp();
      }
    } catch {
      handleOpenWhatsApp();
    } finally {
      setIsSharing(false);
    }
  };

  // Open Direct WhatsApp chat via wa.me (Text only)
  const handleOpenWhatsApp = () => {
    if (!phoneValidation.isValid) {
      showNotice('Please enter a valid WhatsApp phone number.', 'error');
      return;
    }

    const waUrl = generateWhatsAppUrl(phoneValidation.fullNumber, tempBiodata);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-5 space-y-4 pb-20">
      {/* Toast Notice */}
      {actionNotice && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 border animate-fadeIn transition-all shadow-lg ${
            actionNotice.type === 'error'
              ? 'bg-red-500/10 text-red-400 border-red-500/20'
              : actionNotice.type === 'info'
              ? 'bg-sky-500/10 text-sky-400 border-sky-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
          }`}
        >
          {actionNotice.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{actionNotice.msg}</span>
        </div>
      )}

      {/* 1. Recipient Phone Number Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Recipient WhatsApp Number</span>
          </label>
          <span className="text-[11px] text-slate-400 font-medium">Default: +{countryCode}</span>
        </div>

        <div className="relative">
          <div className="flex rounded-xl overflow-hidden border border-slate-700 bg-slate-950 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500 transition">
            <span className="inline-flex items-center px-3 text-slate-400 bg-slate-900/80 border-r border-slate-800 text-sm font-semibold select-none">
              +{countryCode}
            </span>
            <input
              type="tel"
              inputMode="tel"
              value={recipientInput}
              onChange={(e) => setRecipientInput(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full px-3 py-3 bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none"
              autoComplete="off"
            />
            {recipientInput && (
              <button
                type="button"
                onClick={() => setRecipientInput('')}
                className="px-3 text-slate-400 hover:text-slate-200 text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Validation status badge */}
        {recipientInput ? (
          phoneValidation.isValid ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Target: {phoneValidation.formattedNumber}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-amber-400 font-medium">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{phoneValidation.error}</span>
            </div>
          )
        ) : (
          <p className="text-[11px] text-slate-400">
            Enter 10-digit mobile number (or full international number with country code).
          </p>
        )}
      </div>

      {/* 2. Photograph Section (Supports Multiple Photos) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-300">
            <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sister's Photograph{photoInputs.length > 1 ? 's' : ''}</span>
            {photoInputs.length > 1 && (
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/15 px-1.5 py-0.5 rounded-full">
                {photoInputs.length}
              </span>
            )}
          </div>
          {photoInputs.length > 0 ? (
            <button
              onClick={onNavigateSettings}
              className="text-xs text-slate-400 hover:text-emerald-400 font-semibold"
            >
              Edit Links
            </button>
          ) : (
            <button
              onClick={onNavigateSettings}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
            >
              Configure in Settings
            </button>
          )}
        </div>

        {/* Image Grid / Card Container */}
        {photoInputs.length > 0 ? (
          hasFolderLink ? (
            <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-center space-y-2">
              <AlertCircle className="w-6 h-6 text-amber-400 mx-auto" />
              <p className="text-xs font-semibold text-amber-200">Google Drive Folder Configured</p>
              <p className="text-[11px] text-slate-300">
                You pasted a folder link. Google Drive requires the link to individual photo files. Open Settings and paste each photo link on a new line.
              </p>
              <button
                onClick={onNavigateSettings}
                className="text-xs font-semibold text-emerald-400 hover:underline inline-block pt-1"
              >
                Open Settings &rarr;
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Photo(s) Preview Grid */}
              <div
                className={`grid gap-2.5 ${
                  photoInputs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                }`}
              >
                {photoInputs.map((urlOrId, idx) => (
                  <SinglePhotoCard
                    key={idx}
                    urlOrId={urlOrId}
                    index={idx}
                    total={photoInputs.length}
                    onPreview={(url) => setPreviewModalUrl(url)}
                  />
                ))}
              </div>

              {/* Photo Action Buttons */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadAllImages}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 active:scale-95 text-slate-200 text-xs font-semibold transition border border-slate-700"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download {photoInputs.length > 1 ? `All (${photoInputs.length})` : 'Photo'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareToWhatsApp}
                  disabled={isSharing}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700/80 active:scale-95 text-slate-200 text-xs font-semibold transition border border-slate-700"
                >
                  <Share2 className="w-4 h-4 text-emerald-400" />
                  <span>Share {photoInputs.length > 1 ? `${photoInputs.length} Photos` : 'Photo'}</span>
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="p-4 rounded-xl border border-dashed border-slate-800 text-center space-y-2 bg-slate-950/40">
            <ImageIcon className="w-7 h-7 text-slate-600 mx-auto" />
            <p className="text-xs text-slate-400">No Google Drive photographs configured yet.</p>
            <button
              onClick={onNavigateSettings}
              className="text-xs font-semibold text-emerald-400 hover:underline"
            >
              Add Google Drive Image Link(s) &rarr;
            </button>
          </div>
        )}
      </div>

      {/* 3. Predefined Biodata Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
            <span>Matrimonial Biodata Message</span>
          </label>
          <div className="flex items-center gap-2">
            {isEditingBiodata && (
              <button
                onClick={() => setTempBiodata(biodata)}
                className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1"
                title="Reset temporary edits"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Revert</span>
              </button>
            )}
            <button
              onClick={() => setIsEditingBiodata(!isEditingBiodata)}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditingBiodata ? 'Done' : 'Quick Edit'}</span>
            </button>
          </div>
        </div>

        {isEditingBiodata ? (
          <div className="space-y-1.5">
            <textarea
              rows={8}
              value={tempBiodata}
              onChange={(e) => setTempBiodata(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-mono leading-relaxed focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
              placeholder="Enter matrimonial biodata..."
            />
            <p className="text-[10px] text-slate-400 italic">
              * Temporary edit for this send only. Permanent edits can be saved in Settings.
            </p>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs font-mono text-slate-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto selection:bg-emerald-900 selection:text-emerald-200">
            {tempBiodata}
          </div>
        )}
      </div>

      {/* 4. Action Buttons */}
      <div className="space-y-2.5 pt-1">
        {/* Primary Method 1: Share to WhatsApp with Multiple Photos Attached */}
        <button
          type="button"
          onClick={handleShareToWhatsApp}
          disabled={isSharing}
          className="w-full py-4 px-5 rounded-2xl flex items-center justify-center gap-2.5 font-bold text-base shadow-lg transition-all active:scale-[0.98] bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white shadow-emerald-950/40 cursor-pointer"
        >
          <Share2 className="w-5 h-5 shrink-0" />
          <span>
            {isSharing
              ? `Attaching ${photoInputs.length} Photo${photoInputs.length === 1 ? '' : 's'}...`
              : `Share to WhatsApp (${photoInputs.length > 1 ? `${photoInputs.length} Photos` : 'Photo'} + Biodata)`}
          </span>
        </button>

        {/* Secondary: Open WhatsApp Chat directly via wa.me (Text only) */}
        <button
          type="button"
          onClick={handleOpenWhatsApp}
          disabled={!phoneValidation.isValid}
          className={`w-full py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-semibold text-xs transition border active:scale-[0.98] ${
            phoneValidation.isValid
              ? 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700'
              : 'bg-slate-900/40 text-slate-600 border-slate-800/60 cursor-not-allowed'
          }`}
        >
          <ExternalLink className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>Open Direct Chat Link ({phoneValidation.formattedNumber || 'Enter Number'})</span>
        </button>

        {/* Workflow guidance hint */}
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
          <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="leading-normal">
            <strong className="text-slate-200">Share to WhatsApp</strong> attaches all {photoInputs.length > 1 ? `${photoInputs.length} photos` : 'photos'} simultaneously along with the matrimonial biodata into WhatsApp on your Android phone.
          </p>
        </div>
      </div>

      {/* Fullscreen Image Preview Modal */}
      <ImagePreviewModal
        isOpen={Boolean(previewModalUrl)}
        onClose={() => setPreviewModalUrl(null)}
        imageUrl={previewModalUrl}
        onDownload={() => downloadImage(previewModalUrl)}
        onShare={handleShareToWhatsApp}
      />
    </div>
  );
}
