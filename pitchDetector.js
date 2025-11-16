export class PitchDetector {
    constructor(audioContext, stream) {
        this.audioContext = audioContext;
        this.stream = stream;
        this.model = null;
        this.source = null;
        this.analyser = null;
        this.dataArray = null;
        this.animationFrameId = null;
    }

    async loadModel() {
        this.model = await pitchDetection.load('https://tfhub.dev/google/tfjs-model/crepe/pitch/1');
    }

    start(callback) {
        this.source = this.audioContext.createMediaStreamSource(this.stream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 1024;
        this.source.connect(this.analyser);
        this.dataArray = new Float32Array(this.analyser.fftSize);

        const detectPitch = async () => {
            this.analyser.getFloatTimeDomainData(this.dataArray);

            let sum = 0;
            for (let i = 0; i < this.dataArray.length; i++) {
                sum += this.dataArray[i] * this.dataArray[i];
            }
            const rms = Math.sqrt(sum / this.dataArray.length);

            const audioTensor = tf.tensor(this.dataArray);
            const result = await this.model.estimatePitch(audioTensor);
            if (result.pitch) {
              callback(result.pitch.dataSync()[0], result.confidence.dataSync()[0], rms);
            } else {
              callback(null, 0, rms);
            }
            this.animationFrameId = requestAnimationFrame(detectPitch);
        };

        detectPitch();
    }

    stop() {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        if (this.source) {
            this.source.disconnect();
        }
    }
}
