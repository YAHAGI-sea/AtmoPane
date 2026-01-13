export class AudioEngine {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.isSetup = false;

        // Nodes
        this.rainGain = null;
        this.rainFilter = null;
        this.windGain = null;
        this.windFilter = null;
        this.windOsc = null; // Maybe used for tonal wind whistle
    }

    async setup() {
        if (this.isSetup) return;
        this.isSetup = true;

        // Create Noise Buffer (Pink Noise approximation)
        const bufferSize = 2 * this.ctx.sampleRate;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        // Pink noise generation
        let b0, b1, b2, b3, b4, b5, b6;
        b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            let white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            output[i] *= 0.11; // (roughly) compensate for gain
            b6 = white * 0.115926;
        }

        // Master Gain
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8; // Default 80%
        this.masterGain.connect(this.ctx.destination);

        // --- Rain Graph ---
        const rainSource = this.ctx.createBufferSource();
        rainSource.buffer = noiseBuffer;
        rainSource.loop = true;
        rainSource.start(0);

        this.rainFilter = this.ctx.createBiquadFilter();
        this.rainFilter.type = 'lowpass';
        this.rainFilter.frequency.value = 400; // Start muffled

        this.rainGain = this.ctx.createGain();
        this.rainGain.gain.value = 0;

        rainSource.connect(this.rainFilter);
        this.rainFilter.connect(this.rainGain);
        this.rainGain.connect(this.masterGain); // Connect to master instead of destination

        // --- Wind Graph ---
        const windSource = this.ctx.createBufferSource();
        windSource.buffer = noiseBuffer;
        windSource.loop = true;
        windSource.start(0);

        this.windFilter = this.ctx.createBiquadFilter();
        this.windFilter.type = 'lowpass'; // Bandpass or Lowpass depending on desired sound. Lowpass with high resonance works for wind.
        this.windFilter.frequency.value = 200;
        this.windFilter.Q.value = 0; // Resonance

        this.windGain = this.ctx.createGain();
        this.windGain.gain.value = 0;

        windSource.connect(this.windFilter);
        this.windFilter.connect(this.windGain);
        this.windGain.connect(this.ctx.destination);

        // Optional: Whistle/Howl for high wind
        // (Omitted for simplicity, noise is usually enough for "whoosh")
    }

    async resume() {
        if (this.ctx.state === 'suspended') {
            await this.ctx.resume();
        }
    }

    update(rainAmount, windSpeed) {
        if (!this.isSetup) return;

        // Resume context if needed (browsers block auto-play)
        this.resume();

        const now = this.ctx.currentTime;
        const rampTime = 0.1;

        // --- Rain Logic ---
        // Rain Amount 0-100+
        // Rain Volume
        // Use normalized 0-1 range based on 100mm/h max (but let it go higher)
        const normRain = Math.min(rainAmount / 100, 1.5);
        // Square root curve for better sensitivity at low levels, plus a BOOST
        // Previously * 0.8, now * 1.2 to allow louder max
        const targetRainVol = Math.sqrt(normRain) * 1.5;

        // Frequency opens up with intensity
        const targetRainFreq = 400 + (normRain * 4000);

        this.rainFilter.frequency.setTargetAtTime(targetRainFreq, now, rampTime);


        // --- Wind Logic ---
        // Wind Speed 0-60+
        // Volume: 0 -> 1
        // Filter Freq: Shifts higher with speed (whoosh pitch)
        // Resonance (Q): Increases slightly for "howling"
        const normWind = Math.min(windSpeed / 50, 1);

        const targetWindVol = normWind * 1.5; // Wind can be loud
        const targetWindFreq = 100 + (normWind * 600); // 100Hz -> 700Hz center
        const targetWindQ = normWind * 5; // Howling effect

        this.windGain.gain.setTargetAtTime(targetWindVol, now, rampTime);
        this.windFilter.frequency.setTargetAtTime(targetWindFreq, now, rampTime);
        this.windFilter.Q.setTargetAtTime(targetWindQ, now, rampTime);
    }
}

export const audioEngine = new AudioEngine();
