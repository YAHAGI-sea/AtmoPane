import { useState, useEffect } from 'react'
import ControlPanel from './components/ControlPanel'
import Visualizer from './components/Visualizer'
import ViewOverlays from './components/ViewOverlays'
import './index.css'

function App() {
  const [rainAmount, setRainAmount] = useState(0); // 0 - 100+ mm/h
  const [windSpeed, setWindSpeed] = useState(0);   // m/s
  const [volume, setVolume] = useState(0.8);       // 0 - 1
  const [mode, setMode] = useState('window');      // 'window' | 'car'

  const [isPanelOpen, setIsPanelOpen] = useState(true);

  // Audio Engine connection
  const [audioStarted, setAudioStarted] = useState(false);

  // Initialize and Update Audio
  useEffect(() => {
    // We defer setup until user interaction to avoid auto-play policy bloack, 
    // but here we just call update which calls resume() internally.
    import('./audio/AudioEngine').then(({ audioEngine }) => {
      if (!audioStarted && (rainAmount > 0 || windSpeed > 0)) {
        audioEngine.setup().then(() => {
          setAudioStarted(true);
        });
      }
      if (audioStarted) {
        audioEngine.update(rainAmount, windSpeed);
        // Also update volume if changed
        audioEngine.setVolume(volume);
      }
    });
  }, [rainAmount, windSpeed, volume, audioStarted]);


  return (
    <div className="full-screen" style={{ position: 'relative' }}>

      {/* Visualizer Layer */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}>
        <Visualizer rainAmount={rainAmount} windSpeed={windSpeed} />
      </div>

      {/* Overlay Layer (Window/Car) */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none' }}>
        <ViewOverlays mode={mode} />
      </div>

      {/* UI Layer */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 10,
        pointerEvents: 'none'
      }}>
        {/* Toggle Button (Always visible/clickable) */}
        <button
          onClick={() => setIsPanelOpen(!isPanelOpen)}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            pointerEvents: 'auto',
            background: 'rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(255, 255, 255, 0.4)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '20px',
            cursor: 'pointer',
            backdropFilter: 'blur(4px)',
            zIndex: 100
          }}
        >
          {isPanelOpen ? 'Close Settings' : 'Open Settings'}
        </button>

        {/* Control Panel Wrapper - Centered */}
        {isPanelOpen && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '90%',
            maxWidth: '500px',
            pointerEvents: 'auto'
          }}>
            <ControlPanel
              rainAmount={rainAmount} setRainAmount={setRainAmount}
              windSpeed={windSpeed} setWindSpeed={setWindSpeed}
              volume={volume} setVolume={setVolume}
              mode={mode} setMode={setMode}
            />
          </div>
        )}
      </div>

    </div>
  )
}

export default App
