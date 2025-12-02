import { useState } from 'react';
import { Plus, Trash2, Play } from 'lucide-react';
import { DebateConfig, Channel } from '../types';
import './SetupScreen.css';

interface SetupScreenProps {
  onStartDebate: (config: DebateConfig) => void;
}

function SetupScreen({ onStartDebate }: SetupScreenProps) {
  const [debateTopic, setDebateTopic] = useState('');
  const [numberOfRounds, setNumberOfRounds] = useState(3);
  const [channels, setChannels] = useState<Channel[]>([
    { id: 1, name: '', transcript: '', isRecording: false },
    { id: 2, name: '', transcript: '', isRecording: false },
  ]);

  const addChannel = () => {
    const newId = Math.max(...channels.map(c => c.id), 0) + 1;
    setChannels([...channels, { id: newId, name: '', transcript: '', isRecording: false }]);
  };

  const removeChannel = (id: number) => {
    if (channels.length > 2) {
      setChannels(channels.filter(c => c.id !== id));
    }
  };

  const updateChannelName = (id: number, name: string) => {
    setChannels(channels.map(c => c.id === id ? { ...c, name } : c));
  };

  const handleStart = () => {
    // Validation
    if (!debateTopic.trim()) {
      alert('Please enter a debate topic');
      return;
    }
    
    const filledChannels = channels.filter(c => c.name.trim());
    if (filledChannels.length < 2) {
      alert('Please add at least 2 participants with names');
      return;
    }

    if (numberOfRounds < 1 || numberOfRounds > 10) {
      alert('Number of rounds must be between 1 and 10');
      return;
    }

    onStartDebate({
      debateTopic,
      numberOfRounds,
      channels: filledChannels,
    });
  };

  return (
    <div className="setup-screen">
      <div className="setup-container">
        <div className="header">
          <h1 className="title">🎙️ Debaty</h1>
          <p className="subtitle">Multi-Channel Debate Platform</p>
        </div>

        <div className="setup-form">
          <div className="form-section">
            <label className="form-label">
              Debate Topic
              <input
                type="text"
                className="form-input"
                placeholder="Enter the debate topic..."
                value={debateTopic}
                onChange={(e) => setDebateTopic(e.target.value)}
              />
            </label>
          </div>

          <div className="form-section">
            <label className="form-label">
              Number of Rounds
              <input
                type="number"
                className="form-input"
                min="1"
                max="10"
                value={numberOfRounds}
                onChange={(e) => setNumberOfRounds(parseInt(e.target.value) || 1)}
              />
            </label>
          </div>

          <div className="form-section">
            <div className="section-header">
              <h2 className="section-title">Participants</h2>
              <button className="add-button" onClick={addChannel}>
                <Plus size={20} />
                Add Participant
              </button>
            </div>

            <div className="channels-list">
              {channels.map((channel, index) => (
                <div key={channel.id} className="channel-item">
                  <div className="channel-number">
                    Channel {index + 1}
                  </div>
                  <input
                    type="text"
                    className="channel-input"
                    placeholder={`Enter participant ${index + 1} name...`}
                    value={channel.name}
                    onChange={(e) => updateChannelName(channel.id, e.target.value)}
                  />
                  {channels.length > 2 && (
                    <button
                      className="remove-button"
                      onClick={() => removeChannel(channel.id)}
                      title="Remove channel"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button className="start-button" onClick={handleStart}>
            <Play size={20} />
            Start Debate
          </button>
        </div>
      </div>
    </div>
  );
}

export default SetupScreen;

