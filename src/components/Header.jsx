import React from 'react';
import { HeartHandshake, Settings as SettingsIcon, ArrowLeft } from 'lucide-react';

export default function Header({ currentView, onToggleView }) {
  const isSettings = currentView === 'settings';

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3.5 shadow-sm">
      <div className="max-w-md mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-500 flex items-center justify-center text-white shadow-md shadow-emerald-900/20">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight text-white tracking-tight">Biodata Sender</h1>
            <p className="text-[11px] text-slate-400 font-medium">Quick WhatsApp Matrimonial Share</p>
          </div>
        </div>

        <button
          onClick={onToggleView}
          className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 active:scale-95 text-slate-300 hover:text-white transition-all border border-slate-700/60"
          aria-label={isSettings ? 'Go to Home' : 'Settings'}
          title={isSettings ? 'Back to Sender' : 'Settings'}
        >
          {isSettings ? (
            <div className="flex items-center gap-1.5 text-xs font-semibold px-1 text-emerald-400">
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </div>
          ) : (
            <SettingsIcon className="w-5 h-5 text-slate-300" />
          )}
        </button>
      </div>
    </header>
  );
}
