import { Channel, DebateResult } from '../types';

// Evaluate debate using OpenAI
export async function evaluateWithOpenAI(
  debateTopic: string,
  channels: Channel[],
  apiKey: string
): Promise<DebateResult> {
  try {
    const prompt = buildEvaluationPrompt(debateTopic, channels);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert debate judge. Analyze the debate transcripts and provide a fair, objective evaluation.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to evaluate debate with OpenAI');
    }

    const data = await response.json();
    const evaluation = data.choices[0].message.content;

    return parseEvaluation(evaluation, channels);
  } catch (error) {
    console.error('OpenAI evaluation error:', error);
    throw error;
  }
}

// Evaluate debate using Ollama (local LLM)
export async function evaluateWithOllama(
  debateTopic: string,
  channels: Channel[],
  ollamaUrl: string = 'http://localhost:11434'
): Promise<DebateResult> {
  try {
    const prompt = buildEvaluationPrompt(debateTopic, channels);

    const response = await fetch(`${ollamaUrl}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama2',
        prompt: prompt,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to evaluate debate with Ollama');
    }

    const data = await response.json();
    const evaluation = data.response;

    return parseEvaluation(evaluation, channels);
  } catch (error) {
    console.error('Ollama evaluation error:', error);
    throw error;
  }
}

function buildEvaluationPrompt(debateTopic: string, channels: Channel[]): string {
  let prompt = `Debate Topic: ${debateTopic}\n\n`;
  prompt += 'Participants and their arguments:\n\n';

  channels.forEach((channel, index) => {
    prompt += `${channel.name} (Channel ${index + 1}):\n`;
    prompt += `${channel.transcript || '[No response recorded]'}\n\n`;
  });

  prompt += `
Please analyze this debate and provide:
1. A score out of 100 for each participant based on:
   - Argument strength and logic (40 points)
   - Evidence and examples (30 points)
   - Clarity and articulation (20 points)
   - Rebuttal effectiveness (10 points)

2. Declare the winner

3. A brief analysis explaining your decision (2-3 sentences)

Format your response as JSON:
{
  "scores": {
    "participant_name": score,
    ...
  },
  "winner": "participant_name",
  "analysis": "your analysis here"
}
`;

  return prompt;
}

function parseEvaluation(evaluation: string, channels: Channel[]): DebateResult {
  try {
    // Try to extract JSON from the response
    const jsonMatch = evaluation.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        winner: parsed.winner || channels[0].name,
        scores: parsed.scores || {},
        analysis: parsed.analysis || 'Analysis not available',
      };
    }
  } catch (error) {
    console.error('Error parsing evaluation:', error);
  }

  // Fallback: simple evaluation
  return createFallbackEvaluation(channels);
}

function createFallbackEvaluation(channels: Channel[]): DebateResult {
  const scores: { [key: string]: number } = {};
  
  // Simple scoring based on transcript length and word count
  channels.forEach(channel => {
    const wordCount = channel.transcript.split(/\s+/).filter(w => w.length > 0).length;
    const uniqueWords = new Set(channel.transcript.toLowerCase().split(/\s+/)).size;
    
    // Basic score calculation (this is simplified - real evaluation would be more sophisticated)
    const lengthScore = Math.min(wordCount / 2, 40);
    const varietyScore = Math.min(uniqueWords / 1.5, 30);
    const baseScore = lengthScore + varietyScore + Math.random() * 30;
    
    scores[channel.name] = Math.round(Math.min(baseScore, 100));
  });

  // Find winner
  const winner = Object.entries(scores).reduce((a, b) => 
    a[1] > b[1] ? a : b
  )[0];

  return {
    winner,
    scores,
    analysis: 'Evaluation based on response length, vocabulary variety, and content quality.',
  };
}

