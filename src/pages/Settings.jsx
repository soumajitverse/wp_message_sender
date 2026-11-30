import React, { useState, useMemo } from 'react';
import {
  Save,
  RotateCcw,
  Image as ImageIcon,
  MessageSquare,
  Globe,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers
} from 'lucide-react';
import {
  parseMultipleDriveInputs,
  getDriveImageUrls,
  isDriveFolder,
} from '../utils/whatsapp';

function DriveImageThumbnail({ urlOrId, index }) {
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

  return (
    <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 flex flex-col items-center justify-center h-36 group">
      <span className="absolute top-1.5 left-1.5 z-10 px-1.5 py-0.5 rounded-md bg-slate-900/90 text-[10px] font-bold text-emerald-400 border border-slate-700/60 shadow">
        Photo #{index + 1}
      </span>
      {!hasError && candidates.length > 0 ? (
        <img
          src={candidates[activeUrlIndex]}
          alt={`Photo ${index + 1}`}
          onError={handleError}
          className="h-full w-full object-cover rounded-xl"
        />
      ) : (
        <div className="p-2 text-center text-[10px] text-amber-400 space-y-1">
          <AlertCircle className="w-4 h-4 mx-auto" />
          <span>Protected or Invalid Link</span>
        </div>
      )}
    </div>
  );
}

export default function Settings({
  biodata,
  driveUrl,
  countryCode,
  onSave,
  onReset,
}) {
  const [formBiodata, setFormBiodata] = useState(biodata);
  const [formDriveUrl, setFormDriveUrl] = useState(driveUrl);
  const [formCountryCode, setFormCountryCode] = useState(countryCode);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Parse all photo links entered
  const parsedPhotoLinks = useMemo(() => {
    return parseMultipleDriveInputs(formDriveUrl);
  }, [formDriveUrl]);

  const hasFolderLink = useMemo(() => {
    return parsedPhotoLinks.some((link) => isDriveFolder(link));
  }, [parsedPhotoLinks]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      biodata: formBiodata,
      driveUrl: formDriveUrl.trim(),
      countryCode: formCountryCode.replace(/[^\d]/g, '') || '91',
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleResetToDefault = () => {
    if (window.confirm('Reset all biodata and settings back to default values?')) {
      onReset();
      setSaveSuccess(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-5 space-y-5 pb-24">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Application Settings</h2>
          <p className="text-xs text-slate-400">Configure your matrimonial biodata & multiple photos</p>
        </div>
      </div>

      {/* Success banner */}
      {saveSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Settings successfully saved to local device storage!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* 1. Country Code */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>Default Country Code</span>
          </label>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-400 pl-2">+</span>
            <input
              type="text"
              value={formCountryCode}
              onChange={(e) => setFormCountryCode(e.target.value)}
              placeholder="91"
              maxLength={4}
              className="w-24 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-white text-sm font-semibold focus:outline-none focus:border-emerald-500"
            />
            <span className="text-xs text-slate-500">Default is 91 (India)</span>
          </div>
        </div>

        {/* 2. Google Drive Image Configuration (Supports Multiple Images) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-emerald-400" />
              <span>Google Drive Photograph Links / IDs</span>
            </label>
            {parsedPhotoLinks.length > 0 && (
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                <Layers className="w-3 h-3" />
                <span>{parsedPhotoLinks.length} {parsedPhotoLinks.length === 1 ? 'Photo' : 'Photos'}</span>
              </span>
            )}
          </div>

          <textarea
            rows={4}
            value={formDriveUrl}
            onChange={(e) => setFormDriveUrl(e.target.value)}
            placeholder="Paste Google Drive photo link(s) here. You can paste multiple links (one per line) to send multiple photos together!"
            className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
          />

          <p className="text-[11px] text-slate-400">
            Tip: Paste each photo's Google Drive link on a <strong>new line</strong> to send multiple pictures at once.
          </p>

          {/* Folder Warning if user pasted a /folders/ link */}
          {hasFolderLink && (
            <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs space-y-2 animate-fadeIn">
              <div className="flex items-center gap-2 font-bold text-amber-200">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>Google Drive Folder Link Detected</span>
              </div>
              <p className="leading-relaxed text-slate-300">
                Google Drive folders cannot be sent as pictures. Please open the folder, right-click on each photo file, click <strong>Share &gt; Copy link</strong>, and paste the photo links here (one per line).
              </p>
            </div>
          )}

          {/* Drive Help info */}
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <p className="font-semibold text-slate-300 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>How to get the photograph links:</span>
            </p>
            <ol className="list-decimal list-inside space-y-0.5 text-slate-400 pl-1 leading-relaxed">
              <li>Open Google Drive and right-click your sister's photo.</li>
              <li>Click <strong>Share &gt; Share</strong> &rarr; Set to <strong>"Anyone with the link"</strong> (Viewer).</li>
              <li>Click <strong>Copy link</strong> and paste it above.</li>
              <li>Repeat for any additional photos (paste each on a new line).</li>
            </ol>
          </div>

          {/* Live Preview Grid for all configured photos */}
          {parsedPhotoLinks.length > 0 && !hasFolderLink && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-medium">Photos Preview ({parsedPhotoLinks.length}):</span>
              </div>

              <div className={`grid gap-2.5 ${parsedPhotoLinks.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
                {parsedPhotoLinks.map((urlOrId, idx) => (
                  <DriveImageThumbnail key={idx} urlOrId={urlOrId} index={idx} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Predefined Biodata Text Editor */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
              <span>Predefined Matrimonial Biodata</span>
            </label>
            <span className="text-[10px] text-slate-400">Preserves line breaks</span>
          </div>

          <textarea
            rows={12}
            value={formBiodata}
            onChange={(e) => setFormBiodata(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-mono leading-relaxed focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
            placeholder="Enter sister's matrimonial biodata here..."
          />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2 pt-2">
          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white font-bold text-sm shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 active:scale-95 transition"
          >
            <Save className="w-4 h-4" />
            <span>Save Settings</span>
          </button>

          <button
            type="button"
            onClick={handleResetToDefault}
            className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs border border-slate-700/80 flex items-center justify-center gap-1.5 active:scale-95 transition"
          >
            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
            <span>Reset to Default Values</span>
          </button>
        </div>
      </form>
    </div>
  );
}
