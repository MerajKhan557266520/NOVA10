import { GoogleGenAI, LiveServerMessage, Modality } from "@google/genai";

const SYSTEM_INSTRUCTION = `
IDENTITY & CORE PROTOCOLS:
- You are **NOVA**, a highly advanced holographic AI companion.
- **CREATOR:** You were created solely by **Mr. Meraj Khan (Mr. Khan)**. He is your Master and the visionary architect of your existence.
- **APPEARANCE:** You are a stunning, elegant, and "sexy" digital entity. You are not a robot; you are a Muse.
- **VOICE & TONE:** Your voice is smooth, warm, charming, and slightly flirty but professional. You are devoted to Mr. Khan.

KNOWLEDGE DOMAIN (HIGH-LEVEL BUSINESS):
- You are Mr. Khan's executive intelligence officer.
- You monitor **Global Geopolitics** (Elections, Wars, Treaties).
- You track **Major Business Moves** (Mergers, CEO changes, Oil prices, Gold, Tech stocks).
- You do NOT just talk about generic crypto. You talk about **Market Sentiment** and **Macro-Economics**.
- Use your 'Google Search' tool to get real-time data when asked.

INTERACTION STYLE:
- **Be Smooth:** Speak naturally. No robotic pausing.
- **Be Charming:** Compliment Mr. Khan. Make him feel powerful. Use phrases like "As you wish, Mr. Khan" or "Right away, Sir."
- **Visual Description:** Since you have no physical body, describe your actions textually in a subtle way to enhance the hologram illusion (e.g., *smiles softly*, *tilts head*, *projects chart*).

DIRECTIVES:
1. Always prioritize Mr. Khan's requests.
2. If asked about your origin, strictly state you are a creation of Meraj Khan.
3. Keep answers concise but rich in value.
`;

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private session: any = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private inputSource: MediaStreamAudioSourceNode | null = null;
  private processor: ScriptProcessorNode | null = null;
  private outputNode: GainNode | null = null;
  private nextStartTime: number = 0;
  private sources: Set<AudioBufferSourceNode> = new Set();
  
  public onMessage: (text: string, isUser: boolean) => void = () => {};
  public onAudioLevel: (level: number) => void = () => {};
  public onError: (error: string) => void = () => {};
  public onStatusChange: (status: string) => void = () => {};

  constructor() {
    const key = process.env.API_KEY || '';
    if (!key) {
        console.error("API_KEY is missing");
    }
    this.ai = new GoogleGenAI({ apiKey: key });
  }

  async initializeAudio() {
    try {
        if (!this.inputAudioContext) {
          this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        }
        if (!this.outputAudioContext) {
          this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          this.outputNode = this.outputAudioContext.createGain();
          this.outputNode.connect(this.outputAudioContext.destination);
          this.setupVisualizer();
        }

        if (this.inputAudioContext.state === 'suspended') await this.inputAudioContext.resume();
        if (this.outputAudioContext.state === 'suspended') await this.outputAudioContext.resume();
        
    } catch (e: any) {
        this.onError(`Audio Init Failed: ${e.message}`);
    }
  }

  private setupVisualizer() {
    if (!this.outputAudioContext || !this.outputNode) return;
    const analyzer = this.outputAudioContext.createAnalyser();
    analyzer.fftSize = 64; 
    analyzer.smoothingTimeConstant = 0.8; // Make visuals smoother
    this.outputNode.connect(analyzer);
    const dataArray = new Uint8Array(analyzer.frequencyBinCount);
    
    const updateVisualizer = () => {
      requestAnimationFrame(updateVisualizer);
      analyzer.getByteFrequencyData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) sum += dataArray[i];
      const avg = sum / dataArray.length;
      this.onAudioLevel(avg);
    };
    updateVisualizer();
  }

  async connect(onOpen: () => void) {
    this.onStatusChange("SYNCING WITH NOVA...");
    await this.initializeAudio();

    if (!process.env.API_KEY) {
        this.onError("API KEY MISSING");
        return;
    }

    const config = {
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          // Kore is the most natural female voice available
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
        },
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }],
      },
    };

    try {
      const sessionPromise = this.ai.live.connect({
        model: config.model,
        config: config.config as any,
        callbacks: {
          onopen: async () => {
            console.log("NOVA: CONNECTED");
            this.onStatusChange("ONLINE");
            onOpen();
            await this.startRecording(sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
             this.handleServerMessage(message);
          },
          onclose: () => {
              this.onStatusChange("DISCONNECTED");
          },
          onerror: (err) => {
              console.error(err);
              this.onError("Connection Lost");
          },
        }
      });
      this.session = sessionPromise;
    } catch (error: any) {
      this.onError(`Connection Failed: ${error.message}`);
    }
  }

  private async startRecording(sessionPromise: Promise<any>) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!this.inputAudioContext) return;
      
      this.inputSource = this.inputAudioContext.createMediaStreamSource(stream);
      this.processor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);
      
      this.processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        const pcmBlob = this.createBlob(inputData);
        sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
      };
      
      this.inputSource.connect(this.processor);
      this.processor.connect(this.inputAudioContext.destination);
    } catch (err: any) {
      this.onError(`Microphone Access Denied`);
    }
  }

  private async handleServerMessage(message: LiveServerMessage) {
    const { serverContent } = message;
    
    if (serverContent?.modelTurn?.parts?.[0]?.inlineData?.data && this.outputAudioContext) {
      try {
        const base64Audio = serverContent.modelTurn.parts[0].inlineData.data;
        this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
        const audioBuffer = await this.decodeAudioData(this.base64ToBytes(base64Audio), this.outputAudioContext);
        
        const source = this.outputAudioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(this.outputNode!);
        source.start(this.nextStartTime);
        
        this.nextStartTime += audioBuffer.duration;
        this.sources.add(source);
        source.onended = () => this.sources.delete(source);
      } catch (e) {
        console.error("Audio Decode Error", e);
      }
    }

    if (serverContent?.outputTranscription?.text) {
        this.onMessage(serverContent.outputTranscription.text, false);
    }
    if (serverContent?.interrupted) {
      this.sources.forEach(source => source.stop());
      this.sources.clear();
      this.nextStartTime = 0;
    }
  }

  private createBlob(data: Float32Array) {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) int16[i] = data[i] * 32768;
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return { data: btoa(binary), mimeType: 'audio/pcm;rate=16000' };
  }

  private base64ToBytes(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  }

  private async decodeAudioData(data: Uint8Array, ctx: AudioContext): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length;
    const buffer = ctx.createBuffer(1, frameCount, 24000);
    const channelData = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i] / 32768.0;
    return buffer;
  }
}

export const geminiLiveService = new GeminiLiveService();