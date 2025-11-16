export class UI {
    constructor(noteDisplay, confidenceBar, noteIndicator) {
        this.noteDisplay = noteDisplay;
        this.confidenceBar = confidenceBar;
        this.noteIndicator = noteIndicator;
        this.noteStrings = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
    }

    hzToNote(hz) {
        if (!hz) return "--";
        const midiNote = Math.round(69 + 12 * Math.log2(hz / 440));
        const octave = Math.floor(midiNote / 12) - 1;
        const noteIndex = midiNote % 12;
        return this.noteStrings[noteIndex] + octave;
    }

    update(pitch, confidence) {
        this.noteDisplay.textContent = this.hzToNote(pitch);
        this.confidenceBar.style.width = `${confidence * 100}%`;

        if (confidence > 0.9) {
            this.noteIndicator.style.backgroundColor = '#1DB954';
        } else {
            this.noteIndicator.style.backgroundColor = '#535353';
        }
    }
}
