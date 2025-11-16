import { PitchDetector } from './pitchDetector.js';
import { MidiEngine } from './midiEngine.js';
import { UI } from './ui.js';

const startButton = document.getElementById('startButton');
const stopButton = document.getElementById('stopButton');
const noteDisplay = document.getElementById('note');
const confidenceBar = document.getElementById('confidence-bar');
const noteIndicator = document.getElementById('note-indicator');

let pitchDetector;
let midiEngine;
let ui;

startButton.addEventListener('click', async () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    pitchDetector = new PitchDetector(audioContext, stream);
    await pitchDetector.loadModel();

    midiEngine = new MidiEngine();
    await midiEngine.setup();

    ui = new UI(noteDisplay, confidenceBar, noteIndicator);

    pitchDetector.start((pitch, confidence, rms) => {
        ui.update(pitch, confidence);
        if (confidence > 0.9 && rms > 0.01) {
            const midiNote = midiEngine.hzToMidi(pitch);
            const velocity = Math.min(127, Math.round(rms * 500));
            midiEngine.playNote(midiNote, velocity);
        } else {
            midiEngine.stopNote();
        }
    });

    startButton.disabled = true;
    stopButton.disabled = false;
});

stopButton.addEventListener('click', () => {
    pitchDetector.stop();
    startButton.disabled = false;
    stopButton.disabled = true;
});