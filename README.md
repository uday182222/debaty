# 🎙️ Debaty - Multi-Channel Debate Platform

A modern, interactive debate platform that allows multiple participants to present their arguments through voice recordings, with AI-powered evaluation and scoring.

## ✨ Features

- **Multi-Channel Support**: Add unlimited participants (minimum 2)
- **Voice Recording**: Real-time speech-to-text transcription using Web Speech API
- **Multiple Rounds**: Configure debate rounds for comprehensive discussions
- **AI Evaluation**: Support for OpenAI GPT-4, Ollama, or simple scoring
- **Beautiful UI**: Modern, gradient-based design with smooth animations
- **Real-time Transcription**: See your words appear as you speak
- **Comprehensive Results**: Detailed leaderboard, analysis, and round summaries

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Modern browser with Web Speech API support (Chrome, Edge, or Safari)

### Installation

1. Clone the repository and navigate to the project:

```bash
cd /Users/udaytomar/debaty
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 📖 How to Use

### 1. Setup Phase

- **Enter Debate Topic**: Set the topic for the debate
- **Configure Rounds**: Choose how many rounds of discussion (1-10)
- **Add Participants**: Add participant names for each channel (minimum 2)
- Click "Start Debate" to begin

### 2. Debate Phase

For each round and each channel:

1. Click "Start Speaking" to begin recording
2. Present your argument (speech is automatically transcribed)
3. Click "Stop Speaking" when finished
4. Click "Next Channel" to move to the next participant
5. Continue until all rounds are complete

### 3. Results Phase

- View the winner announcement
- See detailed scores and rankings
- Read AI analysis of the debate
- Review transcripts from each round
- Start a new debate

## 🤖 AI Evaluation Options

### 1. Simple Scoring (Default)

- No API key required
- Based on response length and vocabulary
- Good for testing and casual use

### 2. OpenAI GPT-4

- Requires OpenAI API key
- Most sophisticated analysis
- Evaluates argument strength, logic, evidence, and clarity
- Set up: You'll be prompted for your API key when evaluation begins

### 3. Ollama (Local LLM)

- Requires Ollama running locally
- Install Ollama from [ollama.ai](https://ollama.ai)
- Run: `ollama pull llama2`
- Start: `ollama serve`
- No API key needed, runs entirely on your machine

## 🎨 Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Speech Recognition**: Web Speech API
- **AI Integration**: OpenAI API / Ollama
- **Styling**: Custom CSS with modern gradients and animations
- **Icons**: Lucide React

## 🔧 Configuration

### Environment Variables (Optional)

Create a `.env` file in the root directory:

```env
VITE_OPENAI_API_KEY=your_openai_api_key_here
VITE_OLLAMA_URL=http://localhost:11434
```

### Supported Browsers

- ✅ Chrome/Edge (Recommended - best Speech API support)
- ✅ Safari (Good support)
- ⚠️ Firefox (Limited Speech API support)

## 📱 Responsive Design

Fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices (with microphone access)

## 🛠️ Development

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Project Structure

```
debaty/
├── src/
│   ├── components/
│   │   ├── SetupScreen.tsx      # Initial configuration
│   │   ├── DebateScreen.tsx     # Main debate interface
│   │   └── ResultsScreen.tsx    # Results display
│   ├── utils/
│   │   ├── audioRecorder.ts     # Audio recording logic
│   │   ├── transcription.ts     # Speech-to-text
│   │   └── llmEvaluator.ts      # AI evaluation
│   ├── types.ts                 # TypeScript definitions
│   ├── App.tsx                  # Main app component
│   └── main.tsx                 # Entry point
├── package.json
└── README.md
```

## 🎯 Features in Detail

### Speech Recognition

- Uses browser's native Web Speech API
- Real-time transcription as you speak
- Automatic punctuation and capitalization
- Supports continuous recording

### Scoring Criteria

When using AI evaluation, debates are scored on:

1. **Argument Strength & Logic** (40 points)
   - Coherence of arguments
   - Logical reasoning
   - Counterargument handling

2. **Evidence & Examples** (30 points)
   - Use of supporting evidence
   - Real-world examples
   - Data and facts

3. **Clarity & Articulation** (20 points)
   - Clear communication
   - Proper structure
   - Vocabulary usage

4. **Rebuttal Effectiveness** (10 points)
   - Addressing opponent's points
   - Defense of own position
   - Critical thinking

## 🐛 Troubleshooting

### Microphone Access Denied

- Check browser permissions
- Ensure HTTPS connection (required for microphone access)
- Grant microphone permissions when prompted

### Speech Recognition Not Working

- Try Chrome or Edge browsers
- Check if microphone is working
- Ensure you're not using private/incognito mode

### AI Evaluation Errors

- **OpenAI**: Verify API key is valid and has credits
- **Ollama**: Ensure Ollama is running (`ollama serve`)
- **Fallback**: System will use simple scoring if AI fails

## 📄 License

MIT License - Feel free to use this project for any purpose!

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Submit pull requests

## 💡 Tips for Best Results

1. **Speak Clearly**: Articulate your words for better transcription
2. **Use Pauses**: Natural pauses help with transcription accuracy
3. **Quality Microphone**: Better audio = better transcription
4. **Quiet Environment**: Reduce background noise for optimal results
5. **Structured Arguments**: Organize your thoughts before speaking

## 🎓 Use Cases

- **Educational Debates**: Practice debate skills
- **Team Discussions**: Structured team decision-making
- **Interview Practice**: Mock interviews and assessments
- **Content Creation**: Record and transcribe podcast discussions
- **Competition**: Host debate competitions with objective scoring

## 📧 Support

For issues or questions, please create an issue in the repository.

---

Made with ❤️ for better debates and discussions!

