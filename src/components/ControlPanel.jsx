import ReferenceTable from './ReferenceTable';
import styles from './ControlPanel.module.css';

export default function ControlPanel({
    rainAmount, setRainAmount,
    windSpeed, setWindSpeed,
    volume, setVolume,
    mode, setMode
}) {
    return (
        <div className={`glass-panel ${styles.panel}`}>
            {/* Header / Title */}
            <div className={styles.header}>
                <h2>AtmoPane</h2>
                <div className={styles.statusIndicator}>
                    <span className={styles.indicatorLabel}>STATUS:</span>
                    <span className={styles.indicatorValue}>ACTIVE</span>
                </div>
            </div>

            <div className={styles.controls}>
                {/* Rain Control */}
                <div className={styles.controlGroup}>
                    <label>Rainfall (mm/h)</label>
                    <div className={styles.inputWrapper}>
                        <input
                            type="number"
                            min="0"
                            max="200"
                            value={rainAmount}
                            onChange={(e) => setRainAmount(Number(e.target.value))}
                        />
                        <span className={styles.unit}>mm/h</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="120"
                        value={rainAmount}
                        onChange={(e) => setRainAmount(Number(e.target.value))}
                        className={styles.slider}
                    />
                </div>

                {/* Wind Control */}
                <div className={styles.controlGroup}>
                    <label>Wind Speed (m/s)</label>
                    <div className={styles.inputWrapper}>
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={windSpeed}
                            onChange={(e) => setWindSpeed(Number(e.target.value))}
                        />
                        <span className={styles.unit}>m/s</span>
                    </div>
                    <input
                        type="range"
                        min="0"
                        max="60"
                        value={windSpeed}
                        onChange={(e) => setWindSpeed(Number(e.target.value))}
                        className={styles.slider}
                    />
                </div>

                {/* Volume Control */}
                <div className={styles.controlGroup}>
                    <label>Master Volume: {Math.round(volume * 100)}%</label>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={(e) => setVolume(parseFloat(e.target.value))}
                    />
                </div>

                {/* Mode Toggle */}
                {/* Mode Toggle - Simplified to just Window Frame toggle if needed, or removed if Park is default.
            User said "delete car mode". Let's assume we might still want the window frame.
            Let's keep a simple toggle for "Window Frame" on/off?
            Or user might imply "The view IS the park".
            Let's change the toggle to "Window Frame: ON/OFF"
        */}
                <div className={styles.toggleGroup}>
                    <button
                        className={`${styles.modeBtn} ${mode === 'window' ? styles.active : ''}`}
                        onClick={() => setMode(mode === 'window' ? 'none' : 'window')}
                    >
                        {mode === 'window' ? 'Window Frame: ON' : 'Window Frame: OFF'}
                    </button>
                </div>
            </div>

            <ReferenceTable rainAmount={rainAmount} windSpeed={windSpeed} />
        </div>
    );
}
