import React from 'react';
import { X, Download, Share2 } from 'lucide-react';

export default function ImagePreviewModal({ isOpen, onClose, imageUrl, onDownload, onShare }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-3.5 border-b border-slate-800 bg-slate-900/90">
          <span className="text-sm font-semibold text-slate-200">Sister's Photograph Preview</span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Image Body */}
        <div className="flex-1 overflow-auto p-3 flex items-center justify-center bg-slate-950/60 min-h-[300px]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Biodata Photograph"
              className="max-h-[60vh] max-w-full object-contain rounded-lg shadow"
            />
          ) : (
            <div className="text-slate-500 text-sm">No image available</div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between gap-3 p-3.5 border-t border-slate-800 bg-slate-900">
          <button
            onClick={onDownload}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition border border-slate-700/80 active:scale-95"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span>Download</span>
          </button>

          <button
            onClick={onShare}
            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 text-xs font-semibold transition border border-emerald-500/30 active:scale-95"
          >
            <Share2 className="w-4 h-4 text-emerald-400" />
            <span>Share to Device</span>
          </button>
        </div>
      </div>
    </div>
  );
}
