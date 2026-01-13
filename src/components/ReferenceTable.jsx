import { RAIN_SCALE, WIND_SCALE } from '../utils/jmaScales';
import styles from './ReferenceTable.module.css'; // We'll create this next, or use inline for simplicity? Let's use CSS Modules for cleanliness.

export default function ReferenceTable({ rainAmount, windSpeed }) {
    // Helper to check if active
    const isRainActive = (scale) => rainAmount >= scale.min && rainAmount < scale.max;
    const isWindActive = (scale) => windSpeed >= scale.min && windSpeed < scale.max;

    return (
        <div className={styles.container}>
            <div className={styles.column}>
                <h3>Rain (mm/h)</h3>
                <div className={styles.list}>
                    {RAIN_SCALE.map((s, i) => (
                        <div key={i} className={`${styles.item} ${isRainActive(s) ? styles.active : ''}`}>
                            <div className={styles.range}>{s.min} - {s.max === 999 ? '∞' : s.max}</div>
                            <div className={styles.desc}>
                                <strong>{s.label}</strong>
                                <span>{s.description}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.column}>
                <h3>Wind (m/s)</h3>
                <div className={styles.list}>
                    {WIND_SCALE.map((s, i) => (
                        <div key={i} className={`${styles.item} ${isWindActive(s) ? styles.active : ''}`}>
                            <div className={styles.range}>{s.min} - {s.max === 999 ? '∞' : s.max}</div>
                            <div className={styles.desc}>
                                <strong>{s.label}</strong>
                                <span>{s.description}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
