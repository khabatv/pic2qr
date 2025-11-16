export class MidiEngine {
    constructor() {
        this.midiAccess = null;
        this.output = null;
        this.currentNote = null;
    }

    async setup() {
        if (navigator.requestMIDIAccess) {
            this.midiAccess = await navigator.requestMIDIAccess();
            const outputs = this.midiAccess.outputs.values();
            this.output = outputs.next().value;
        } else {
            console.warn("Web MIDI API is not supported in this browser.");
        }
    }

    hzToMidi(hz) {
        if (!hz) return null;
        return Math.round(69 + 12 * Math.log2(hz / 440));
    }

    playNote(note, velocity = 127) {
        if (this.output) {
            if (this.currentNote && this.currentNote !== note) {
                this.stopNote();
            }
            if (this.currentNote !== note) {
                const noteOnMessage = [0x90, note, velocity];
                this.output.send(noteOnMessage);
                this.currentNote = note;
            }
        }
    }

    stopNote() {
        if (this.output && this.currentNote) {
            const noteOffMessage = [0x80, this.currentNote, 0];
            this.output.send(noteOffMessage);
            this.currentNote = null;
        }
    }
}
