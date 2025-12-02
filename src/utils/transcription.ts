// This uses the Web Speech API for browser-based transcription
// It's free and works in modern browsers (Chrome, Edge, Safari)

export class SpeechTranscriber {
  private recognition: any = null;
  private isSupported: boolean = false;
  private transcript: string = '';
  private onTranscriptUpdate?: (transcript: string) => void;
  private onError?: (error: string) => void;

  constructor() {
    // Check if browser supports Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.isSupported = true;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          this.transcript += finalTranscript;
        }

        const currentTranscript = this.transcript + interimTranscript;
        if (this.onTranscriptUpdate) {
          this.onTranscriptUpdate(currentTranscript);
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        
        // Provide user-friendly error messages
        const errorMessages: { [key: string]: string } = {
          'not-allowed': '🎤 Microphone access denied!\n\nPlease:\n1. Click the 🔒 or 🎤 icon in the address bar\n2. Allow microphone permissions\n3. Try again',
          'no-speech': 'No speech detected. Please try speaking again.',
          'audio-capture': 'No microphone found. Please connect a microphone and try again.',
          'network': 'Network error. Please check your internet connection.',
          'aborted': 'Speech recognition was aborted.',
        };
        
        const userMessage = errorMessages[event.error] || `Speech recognition error: ${event.error}`;
        
        // Trigger error callback if provided
        if (this.onError) {
          this.onError(userMessage);
        }
      };
    }
  }

  isAvailable(): boolean {
    return this.isSupported;
  }

  async startTranscription(
    onUpdate: (transcript: string) => void,
    onErrorCallback?: (error: string) => void
  ): Promise<void> {
    if (!this.isSupported) {
      throw new Error('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
    }

    // Request microphone permission first
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately - we just needed permission
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Microphone permission denied:', error);
      throw new Error('🎤 Microphone access denied!\n\nPlease allow microphone access in your browser settings:\n1. Click the 🔒 or 🎤 icon in the address bar\n2. Allow microphone permissions\n3. Refresh the page and try again');
    }

    this.transcript = '';
    this.onTranscriptUpdate = onUpdate;
    this.onError = onErrorCallback;
    
    try {
      this.recognition.start();
    } catch (error) {
      console.error('Error starting transcription:', error);
      throw new Error('Failed to start speech recognition. Please try again.');
    }
  }

  stopTranscription(): string {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (error) {
        console.error('Error stopping transcription:', error);
      }
    }
    return this.transcript;
  }

  getTranscript(): string {
    return this.transcript;
  }
}

// Alternative: OpenAI Whisper API transcription (requires API key)
export async function transcribeWithWhisper(audioBlob: Blob, apiKey: string): Promise<string> {
  try {
    const formData = new FormData();
    formData.append('file', audioBlob, 'audio.webm');
    formData.append('model', 'whisper-1');

    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Transcription failed');
    }

    const data = await response.json();
    return data.text || '';
  } catch (error) {
    console.error('Whisper transcription error:', error);
    throw error;
  }
}

