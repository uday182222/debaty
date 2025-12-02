import { useState } from 'react';
import { AppState, DebateConfig, Channel, RoundData, DebateResult } from './types';
import SetupScreen from './components/SetupScreen';
import DebateScreen from './components/DebateScreen';
import ResultsScreen from './components/ResultsScreen';
import './App.css';

function App() {
  const [appState, setAppState] = useState<AppState>('setup');
  const [debateConfig, setDebateConfig] = useState<DebateConfig | null>(null);
  const [roundsData, setRoundsData] = useState<RoundData[]>([]);
  const [debateResult, setDebateResult] = useState<DebateResult | null>(null);

  const handleStartDebate = (config: DebateConfig) => {
    setDebateConfig(config);
    setAppState('debating');
  };

  const handleDebateComplete = (rounds: RoundData[], result: DebateResult) => {
    setRoundsData(rounds);
    setDebateResult(result);
    setAppState('results');
  };

  const handleReset = () => {
    setAppState('setup');
    setDebateConfig(null);
    setRoundsData([]);
    setDebateResult(null);
  };

  return (
    <div className="app">
      {appState === 'setup' && (
        <SetupScreen onStartDebate={handleStartDebate} />
      )}
      {appState === 'debating' && debateConfig && (
        <DebateScreen
          config={debateConfig}
          onComplete={handleDebateComplete}
          onReset={handleReset}
        />
      )}
      {appState === 'results' && debateResult && debateConfig && (
        <ResultsScreen
          result={debateResult}
          rounds={roundsData}
          config={debateConfig}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

export default App;

