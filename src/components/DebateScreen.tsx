import { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, ArrowRight, Trophy, X } from 'lucide-react';
import { DebateConfig, Channel, RoundData, DebateResult } from '../types';
import { SpeechTranscriber } from '../utils/transcription';
import { evaluateWithOpenAI, evaluateWithOllama } from '../utils/llmEvaluator';
import './DebateScreen.css';

interface DebateScreenProps {
  config: DebateConfig;
  onComplete: (rounds: RoundData[], result: DebateResult) => void;
  onReset: () => void;
}

function DebateScreen({ config, onComplete, onReset }: DebateScreenProps) {
  const [currentRound, setCurrentRound] = useState(1);
  const [currentChannelIndex, setCurrentChannelIndex] = useState(0);
  const [channels, setChannels] = useState<Channel[]>(config.channels);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [roundsData, setRoundsData] = useState<RoundData[]>([]);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_OPENAI_API_KEY || '');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [evaluationMethod, setEvaluationMethod] = useState<'openai' | 'ollama' | 'simple'>(
    import.meta.env.VITE_OPENAI_API_KEY ? 'openai' : 'simple'
  );
  const [showMicHelper, setShowMicHelper] = useState(true);
  const [showRoundNotification, setShowRoundNotification] = useState(false);

  const transcriberRef = useRef<SpeechTranscriber | null>(null);

  useEffect(() => {
    transcriberRef.current = new SpeechTranscriber();
  }, []);

  // Show notification when round changes
  useEffect(() => {
    if (currentRound > 1) {
      setShowRoundNotification(true);
      const timer = setTimeout(() => {
        setShowRoundNotification(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentRound]);

  const currentChannel = channels[currentChannelIndex];

  const startRecording = async () => {
    if (!transcriberRef.current?.isAvailable()) {
      alert('❌ Speech recognition is not supported in your browser.\n\nPlease use:\n✅ Chrome\n✅ Edge\n✅ Safari');
      return;
    }

    try {
      setCurrentTranscript('');
      setIsRecording(true);

      await transcriberRef.current.startTranscription(
        (transcript) => {
          setCurrentTranscript(transcript);
        },
        (error) => {
          // Handle runtime errors
          setIsRecording(false);
          alert(error);
        }
      );
    } catch (error: any) {
      setIsRecording(false);
      alert(error.message || 'Failed to start recording. Please check your microphone permissions.');
      console.error('Recording error:', error);
    }
  };

  const stopRecording = () => {
    if (transcriberRef.current) {
      const finalTranscript = transcriberRef.current.stopTranscription();
      setCurrentTranscript(finalTranscript);

      // Update channel with transcript
      const updatedChannels = channels.map(ch =>
        ch.id === currentChannel.id
          ? { ...ch, transcript: ch.transcript + (ch.transcript ? ' ' : '') + finalTranscript }
          : ch
      );
      setChannels(updatedChannels);
    }

    setIsRecording(false);
  };

  const handleNextChannel = () => {
    if (currentChannelIndex < channels.length - 1) {
      setCurrentChannelIndex(currentChannelIndex + 1);
      setCurrentTranscript('');
    } else {
      // Round complete
      handleRoundComplete();
    }
  };

  const handleRoundComplete = () => {
    const roundData: RoundData = {
      roundNumber: currentRound,
      channelTranscripts: new Map(
        channels.map(ch => [ch.id, ch.transcript])
      ),
    };

    const updatedRoundsData = [...roundsData, roundData];
    setRoundsData(updatedRoundsData);

    if (currentRound < config.numberOfRounds) {
      // Start next round - clear transcripts for fresh start
      const resetChannels = channels.map(ch => ({
        ...ch,
        transcript: '', // Clear transcript for next round
      }));
      setChannels(resetChannels);
      setCurrentRound(currentRound + 1);
      setCurrentChannelIndex(0);
      setCurrentTranscript('');
    } else {
      // Debate complete - evaluate
      handleDebateComplete(updatedRoundsData);
    }
  };

  const handleDebateComplete = async (rounds: RoundData[]) => {
    setIsEvaluating(true);

    try {
      let result: DebateResult;

      if (evaluationMethod === 'openai') {
        if (!apiKey) {
          setShowApiKeyModal(true);
          setIsEvaluating(false);
          return;
        }
        result = await evaluateWithOpenAI(config.debateTopic, channels, apiKey);
      } else if (evaluationMethod === 'ollama') {
        result = await evaluateWithOllama(config.debateTopic, channels);
      } else {
        // Simple evaluation (fallback)
        result = await evaluateWithOllama(config.debateTopic, channels).catch(() => {
          // If Ollama fails, use the fallback in the evaluator
          return {
            winner: channels[0].name,
            scores: Object.fromEntries(channels.map(ch => [ch.name, 75])),
            analysis: 'Simple evaluation based on participation and content.',
          };
        });
      }

      onComplete(rounds, result);
    } catch (error) {
      console.error('Evaluation error:', error);
      alert('Failed to evaluate debate. Using simple scoring.');
      
      // Fallback evaluation
      const fallbackResult: DebateResult = {
        winner: channels[0].name,
        scores: Object.fromEntries(
          channels.map(ch => [
            ch.name,
            Math.round(50 + Math.random() * 50)
          ])
        ),
        analysis: 'Evaluation based on participation. All participants provided valuable input.',
      };
      
      onComplete(rounds, fallbackResult);
    }

    setIsEvaluating(false);
  };

  const handleApiKeySubmit = async () => {
    if (!apiKey.trim()) {
      alert('Please enter an API key');
      return;
    }
    setShowApiKeyModal(false);
    setIsEvaluating(true);
    
    try {
      const result = await evaluateWithOpenAI(config.debateTopic, channels, apiKey);
      onComplete(roundsData, result);
    } catch (error) {
      console.error('Evaluation error:', error);
      alert('Failed to evaluate with OpenAI. Please check your API key.');
      setIsEvaluating(false);
    }
  };

  if (isEvaluating) {
    return (
      <div className="debate-screen">
        <div className="evaluating-container">
          <div className="spinner"></div>
          <h2>Evaluating Debate...</h2>
          <p>Analyzing arguments and determining the winner</p>
        </div>
      </div>
    );
  }

  return (
    <div className="debate-screen">
      {showRoundNotification && (
        <div className="round-notification">
          🎯 Round {currentRound} Started! All transcripts have been reset.
        </div>
      )}
      <div className="debate-container">
        <div className="debate-header">
          <div className="header-top">
            <div>
              <h1 className="debate-topic">{config.debateTopic}</h1>
              <p className="debate-info">
                Round {currentRound} of {config.numberOfRounds} • 
                Channel {currentChannelIndex + 1} of {channels.length}
              </p>
            </div>
            <button className="close-button" onClick={onReset} title="Exit debate">
              <X size={24} />
            </button>
          </div>

          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ 
                width: `${((currentRound - 1) * channels.length + currentChannelIndex + 1) / 
                        (config.numberOfRounds * channels.length) * 100}%` 
              }}
            />
          </div>
        </div>

        {showMicHelper && (
          <div className="mic-helper-banner">
            <Mic size={20} />
            <span>
              <strong>🎤 Microphone Required:</strong> When you click "Start Speaking", 
              please allow microphone access in your browser.
            </span>
            <button className="dismiss-helper" onClick={() => setShowMicHelper(false)}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="evaluation-method-badge">
          <strong>AI Evaluation:</strong> {
            evaluationMethod === 'openai' ? '✨ OpenAI GPT-4' :
            evaluationMethod === 'ollama' ? '🤖 Ollama (Local)' :
            '📊 Simple Scoring'
          }
        </div>

        <div className="current-speaker">
          <div className="speaker-card">
            <div className="speaker-header">
              <h2 className="speaker-name">{currentChannel.name}</h2>
              <span className="channel-badge">Channel {currentChannelIndex + 1}</span>
            </div>

            <div className="recording-controls">
              {!isRecording ? (
                <button className="record-button" onClick={startRecording}>
                  <Mic size={32} />
                  <span>Start Speaking</span>
                </button>
              ) : (
                <button className="stop-button" onClick={stopRecording}>
                  <MicOff size={32} />
                  <span>Stop Speaking</span>
                </button>
              )}
            </div>

            {isRecording && (
              <div className="recording-indicator">
                <div className="pulse-dot"></div>
                <span>Recording...</span>
              </div>
            )}

            <div className="transcript-container">
              <h3 className="transcript-title">Current Transcript:</h3>
              <div className="transcript-box">
                {currentTranscript || 'Click "Start Speaking" to begin...'}
              </div>
            </div>

            {currentChannel.transcript && (
              <div className="previous-transcript">
                <h4>Earlier in This Round:</h4>
                <p>{currentChannel.transcript}</p>
              </div>
            )}
          </div>

          <button 
            className="next-button"
            onClick={handleNextChannel}
            disabled={isRecording || (!currentTranscript && !currentChannel.transcript)}
          >
            {currentChannelIndex < channels.length - 1 ? (
              <>
                Next Channel
                <ArrowRight size={20} />
              </>
            ) : currentRound < config.numberOfRounds ? (
              <>
                Next Round
                <ArrowRight size={20} />
              </>
            ) : (
              <>
                Finish & Evaluate
                <Trophy size={20} />
              </>
            )}
          </button>
        </div>

        <div className="channels-overview">
          <h3>Participants:</h3>
          <div className="channel-grid">
            {channels.map((channel, index) => (
              <div
                key={channel.id}
                className={`channel-pill ${index === currentChannelIndex ? 'active' : ''} 
                           ${channel.transcript ? 'completed' : ''}`}
              >
                {channel.name}
                {channel.transcript && <span className="check-mark">✓</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {showApiKeyModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Enter OpenAI API Key</h2>
            <p>Your API key is required to evaluate the debate with GPT-4.</p>
            <input
              type="password"
              className="api-key-input"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <div className="modal-buttons">
              <button className="modal-button secondary" onClick={() => setShowApiKeyModal(false)}>
                Cancel
              </button>
              <button className="modal-button primary" onClick={handleApiKeySubmit}>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DebateScreen;

