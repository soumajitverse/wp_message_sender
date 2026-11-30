import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import Settings from './pages/Settings';
import {
  DEFAULT_BIODATA,
  DEFAULT_COUNTRY_CODE,
  DEFAULT_DRIVE_URL,
  STORAGE_KEYS,
} from './config/defaultBiodata';

export default function App() {
  const [currentView, setCurrentView] = useState('home');

  // Load saved state or default
  const [biodata, setBiodata] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.BIODATA) || DEFAULT_BIODATA;
  });

  const [driveUrl, setDriveUrl] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.DRIVE_URL) ?? DEFAULT_DRIVE_URL;
  });

  const [countryCode, setCountryCode] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.COUNTRY_CODE) || DEFAULT_COUNTRY_CODE;
  });

  // Handle Save
  const handleSave = ({ biodata: newBio, driveUrl: newUrl, countryCode: newCC }) => {
    setBiodata(newBio);
    setDriveUrl(newUrl);
    setCountryCode(newCC);

    localStorage.setItem(STORAGE_KEYS.BIODATA, newBio);
    localStorage.setItem(STORAGE_KEYS.DRIVE_URL, newUrl);
    localStorage.setItem(STORAGE_KEYS.COUNTRY_CODE, newCC);
  };

  // Handle Reset
  const handleReset = () => {
    setBiodata(DEFAULT_BIODATA);
    setDriveUrl(DEFAULT_DRIVE_URL);
    setCountryCode(DEFAULT_COUNTRY_CODE);

    localStorage.removeItem(STORAGE_KEYS.BIODATA);
    localStorage.removeItem(STORAGE_KEYS.DRIVE_URL);
    localStorage.removeItem(STORAGE_KEYS.COUNTRY_CODE);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Header
        currentView={currentView}
        onToggleView={() => setCurrentView((v) => (v === 'home' ? 'settings' : 'home'))}
      />

      <main className="flex-1">
        {currentView === 'home' ? (
          <Home
            biodata={biodata}
            driveUrl={driveUrl}
            countryCode={countryCode}
            onNavigateSettings={() => setCurrentView('settings')}
          />
        ) : (
          <Settings
            biodata={biodata}
            driveUrl={driveUrl}
            countryCode={countryCode}
            onSave={handleSave}
            onReset={handleReset}
            onBack={() => setCurrentView('home')}
          />
        )}
      </main>
    </div>
  );
}
