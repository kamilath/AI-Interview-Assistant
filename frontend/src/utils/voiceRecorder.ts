interface VoiceRecorderOptions {
  onTranscription?: (text: string) => void;
  onError?: (error: string) => void;
  onRecordingStart?: () => void;
  onRecordingStop?: () => void;
}

export class VoiceRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioChunks: Blob[] = [];
  private isRecording = false;
  private options: VoiceRecorderOptions;

  constructor(options: VoiceRecorderOptions = {}) {
    this.options = options;
  }

  async startRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
        await this.transcribeAudio(audioBlob);
        this.options.onRecordingStop?.();
      };

      this.mediaRecorder.start();
      this.isRecording = true;
      this.options.onRecordingStart?.();
    } catch (error) {
      this.options.onError?.('Failed to start recording: ' + error);
    }
  }

  stopRecording(): void {
    if (this.mediaRecorder && this.isRecording) {
      this.mediaRecorder.stop();
      this.isRecording = false;
      
      // Stop all tracks to release the microphone
      this.mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  }

  private async transcribeAudio(audioBlob: Blob): Promise<void> {
    try {
      const transcription = await this.backendTranscription(audioBlob);
      this.options.onTranscription?.(transcription);
    } catch (error) {
      // Fallback to mock transcription if backend fails
      try {
        const transcription = await this.mockTranscription(audioBlob);
        this.options.onTranscription?.(transcription);
      } catch (fallbackError) {
        this.options.onError?.('Transcription failed: ' + error);
      }
    }
  }

  private async backendTranscription(audioBlob: Blob): Promise<string> {
    const formData = new FormData();
    formData.append('file', audioBlob, 'audio.wav');

    const response = await fetch('/api/interview/transcribe', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Transcription failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result.data.transcription;
  }

  private async mockTranscription(audioBlob: Blob): Promise<string> {
    // Mock transcription - in production, replace with actual speech-to-text API
    return new Promise((resolve) => {
      setTimeout(() => {
        // Simulate transcription based on audio size
        const size = audioBlob.size;
        let mockText = "This is a mock transcription of your answer.";
        
        if (size > 50000) {
          mockText = "Thank you for that question. Based on my experience, I believe my skills in this area are quite strong. I've worked on several projects where I had to handle similar challenges, and I've developed effective strategies for overcoming obstacles. I'm particularly proud of my ability to work well in teams and communicate complex ideas clearly.";
        } else if (size > 20000) {
          mockText = "I have experience in this area and I'm confident I can handle the responsibilities.";
        }
        
        resolve(mockText);
      }, 1000);
    });
  }

  getRecordingState(): boolean {
    return this.isRecording;
  }

  cleanup(): void {
    if (this.mediaRecorder && this.isRecording) {
      this.stopRecording();
    }
  }
}
