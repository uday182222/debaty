import { Trophy, Medal, RotateCcw, Award } from 'lucide-react';
import { DebateResult, RoundData, DebateConfig } from '../types';
import './ResultsScreen.css';

interface ResultsScreenProps {
  result: DebateResult;
  rounds: RoundData[];
  config: DebateConfig;
  onReset: () => void;
}

function ResultsScreen({ result, rounds, config, onReset }: ResultsScreenProps) {
  // Sort participants by score
  const sortedParticipants = Object.entries(result.scores)
    .sort((a, b) => b[1] - a[1])
    .map(([name, score], index) => ({
      name,
      score,
      rank: index + 1,
    }));

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#10b981'; // green
    if (score >= 70) return '#3b82f6'; // blue
    if (score >= 50) return '#f59e0b'; // orange
    return '#ef4444'; // red
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy size={32} color="#fbbf24" />;
      case 2:
        return <Medal size={32} color="#94a3b8" />;
      case 3:
        return <Award size={32} color="#cd7f32" />;
      default:
        return null;
    }
  };

  return (
    <div className="results-screen">
      <div className="results-container">
        <div className="results-header">
          <h1 className="results-title">🏆 Debate Results</h1>
          <p className="results-topic">{config.debateTopic}</p>
          <p className="results-info">
            {config.numberOfRounds} {config.numberOfRounds === 1 ? 'Round' : 'Rounds'} • 
            {config.channels.length} Participants
          </p>
        </div>

        <div className="winner-announcement">
          <div className="winner-card">
            <Trophy size={48} className="winner-trophy" />
            <h2 className="winner-text">Winner</h2>
            <h3 className="winner-name">{result.winner}</h3>
            <div className="winner-score">
              {result.scores[result.winner]} / 100
            </div>
          </div>
        </div>

        <div className="analysis-section">
          <h3 className="section-title">Analysis</h3>
          <div className="analysis-box">
            {result.analysis}
          </div>
        </div>

        <div className="leaderboard-section">
          <h3 className="section-title">Leaderboard</h3>
          <div className="leaderboard">
            {sortedParticipants.map((participant) => (
              <div key={participant.name} className="leaderboard-item">
                <div className="rank-info">
                  <div className="rank-icon">
                    {getRankIcon(participant.rank) || (
                      <span className="rank-number">{participant.rank}</span>
                    )}
                  </div>
                  <div className="participant-info">
                    <h4 className="participant-name">{participant.name}</h4>
                    {participant.name === result.winner && (
                      <span className="winner-badge">Champion</span>
                    )}
                  </div>
                </div>
                <div className="score-display">
                  <div className="score-bar-container">
                    <div
                      className="score-bar"
                      style={{
                        width: `${participant.score}%`,
                        background: getScoreColor(participant.score),
                      }}
                    />
                  </div>
                  <span className="score-text">{participant.score}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounds-section">
          <h3 className="section-title">Round Summaries</h3>
          <div className="rounds-list">
            {rounds.map((round) => (
              <div key={round.roundNumber} className="round-card">
                <h4 className="round-title">Round {round.roundNumber}</h4>
                <div className="round-transcripts">
                  {config.channels.map((channel) => {
                    const transcript = round.channelTranscripts.get(channel.id);
                    return (
                      <div key={channel.id} className="transcript-item">
                        <div className="transcript-header">
                          <span className="transcript-name">{channel.name}</span>
                        </div>
                        <div className="transcript-content">
                          {transcript || 'No response recorded'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="new-debate-button" onClick={onReset}>
          <RotateCcw size={20} />
          Start New Debate
        </button>
      </div>
    </div>
  );
}

export default ResultsScreen;

