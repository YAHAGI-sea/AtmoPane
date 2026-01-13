import styles from './ViewOverlays.module.css';

export default function ViewOverlays({ mode }) {
    if (mode === 'window') {
        return (
            <div className={styles.windowFrame}>
                <div className={styles.windowGlass}>
                    {/* Reflections can go here */}
                </div>
                <div className={styles.windowSill} />
            </div>
        );
    }

    return null;
}
