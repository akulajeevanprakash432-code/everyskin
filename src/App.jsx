import React, { useState, useEffect } from 'react';
import HomeScreen from './components/HomeScreen.jsx';
import CameraView from './components/CameraView.jsx';
import ScanningState from './components/ScanningState.jsx';
import ResultsScreen from './components/ResultsScreen.jsx';
import HistoryDashboard from './components/HistoryDashboard.jsx';

// Simple local history store (browser memory only — no laptop storage)
let scanHistory = [];

const SCREENS = {
  HOME: 'home',
  CAMERA: 'camera',
  SCANNING: 'scanning',
  RESULTS: 'results',
  HISTORY: 'history',
};

export default function App() {
  const [screen, setScreen] = useState(SCREENS.HOME);
  const [capturedImage, setCapturedImage] = useState(null); // { base64, mimeType, previewUrl }
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState(null);

  const handleImageCaptured = (imageData) => {
    setCapturedImage(imageData);
    setScreen(SCREENS.SCANNING);
    analyzeImage(imageData);
  };

  const analyzeImage = async (imageData) => {
    setError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageData.base64,
          mimeType: imageData.mimeType
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || `Server error ${res.status}`);
      }

      const entry = {
        id: Date.now(),
        date: new Date().toISOString(),
        imageUrl: imageData.previewUrl,
        ...data
      };
      scanHistory = [entry, ...scanHistory];
      setScanResult(entry);
      setScreen(SCREENS.RESULTS);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setScreen(SCREENS.HOME);
    }
  };

  const lastScan = scanHistory[1] || null; // second-most-recent for comparison

  return (
    <div className="app">
      {screen === SCREENS.HOME && (
        <HomeScreen
          lastScan={scanHistory[0] || null}
          onOpenCamera={() => setScreen(SCREENS.CAMERA)}
          onOpenHistory={() => setScreen(SCREENS.HISTORY)}
          error={error}
        />
      )}
      {screen === SCREENS.CAMERA && (
        <CameraView
          onCapture={handleImageCaptured}
          onBack={() => setScreen(SCREENS.HOME)}
        />
      )}
      {screen === SCREENS.SCANNING && (
        <ScanningState imageUrl={capturedImage?.previewUrl} />
      )}
      {screen === SCREENS.RESULTS && scanResult && (
        <ResultsScreen
          result={scanResult}
          lastScan={lastScan}
          onBack={() => setScreen(SCREENS.HOME)}
          onHistory={() => setScreen(SCREENS.HISTORY)}
        />
      )}
      {screen === SCREENS.HISTORY && (
        <HistoryDashboard
          history={scanHistory}
          onBack={() => setScreen(SCREENS.HOME)}
        />
      )}
    </div>
  );
}
