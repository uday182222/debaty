#!/usr/bin/env node

// Test script to simulate a debate and show GPT-4 evaluation
import { readFileSync } from 'fs';

// Read API key from .env file
let OPENAI_API_KEY;
try {
  const envContent = readFileSync('.env', 'utf8');
  const match = envContent.match(/VITE_OPENAI_API_KEY=(.+)/);
  OPENAI_API_KEY = match ? match[1].trim() : null;
} catch (error) {
  console.error('❌ Error: Could not read .env file');
  process.exit(1);
}

if (!OPENAI_API_KEY) {
  console.error('❌ Error: VITE_OPENAI_API_KEY not found in .env file');
  process.exit(1);
}

// Simulated debate transcripts
const debateTopic = "Should AI replace human teachers in education?";

const participants = [
  {
    name: "Alice",
    transcript: "I believe AI should not replace human teachers. While AI can be a powerful tool for education, it lacks the emotional intelligence and empathy that human teachers provide. Students need mentors who can understand their individual struggles, provide emotional support, and adapt teaching methods based on personal interactions. AI can supplement education by providing personalized learning paths and instant feedback, but the human connection is irreplaceable. Teachers inspire, motivate, and build relationships that shape students' lives beyond just academic knowledge. Furthermore, education is not just about transferring information—it's about developing critical thinking, creativity, and social skills, which require human guidance and interaction."
  },
  {
    name: "Bob",
    transcript: "AI should play a larger role in education. It can provide consistent quality education to everyone regardless of location or economic status. AI systems can personalize learning at scale, something impossible for human teachers with 30 students in a classroom. They never get tired, are always available, and can adapt to each student's pace. Data shows AI tutoring systems improve test scores significantly. While I agree emotional support matters, AI is getting better at understanding emotions, and we can have human counselors for that specific role. The future of education is hybrid—AI for delivery and assessment, humans for guidance and support."
  },
  {
    name: "Carol",
    transcript: "I think we're looking at this wrong. The question isn't should AI replace teachers, but how can AI enhance education. Complete replacement is unrealistic and undesirable. However, AI can handle repetitive tasks like grading and attendance, freeing teachers to focus on meaningful interactions. It can identify struggling students early through data analysis. It can provide 24/7 homework help. The key is integration, not replacement. We need teachers to guide AI implementation and maintain the human element. Both have strengths—AI in consistency and scalability, humans in creativity and emotional intelligence."
  }
];

console.log('\n🎙️  DEBATE SIMULATION TEST\n');
console.log('=' .repeat(80));
console.log(`📌 Topic: ${debateTopic}`);
console.log(`👥 Participants: ${participants.length}`);
console.log('=' .repeat(80));
console.log();

participants.forEach((p, i) => {
  console.log(`\n${i + 1}. ${p.name}:`);
  console.log('-'.repeat(80));
  console.log(p.transcript);
  console.log('-'.repeat(80));
});

console.log('\n\n🤖 Evaluating with GPT-4...\n');

// Build evaluation prompt
const prompt = `Debate Topic: ${debateTopic}

Participants and their arguments:

${participants.map((p, i) => `${p.name} (Participant ${i + 1}):
${p.transcript}
`).join('\n')}

Please analyze this debate and provide:
1. A score out of 100 for each participant based on:
   - Argument strength and logic (40 points)
   - Evidence and examples (30 points)
   - Clarity and articulation (20 points)
   - Rebuttal effectiveness (10 points)

2. Declare the winner

3. A detailed analysis explaining your decision (3-4 sentences)

Format your response as JSON:
{
  "scores": {
    "participant_name": score,
    ...
  },
  "winner": "participant_name",
  "analysis": "your detailed analysis here"
}`;

// Call OpenAI API
async function evaluateDebate() {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'You are an expert debate judge. Analyze the debate transcripts and provide a fair, objective evaluation based on argument quality, evidence, clarity, and persuasiveness.',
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
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    const evaluation = data.choices[0].message.content;

    // Parse JSON from response
    const jsonMatch = evaluation.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse evaluation JSON');
    }

    const result = JSON.parse(jsonMatch[0]);

    // Display results
    console.log('\n' + '='.repeat(80));
    console.log('🏆  DEBATE RESULTS');
    console.log('='.repeat(80));
    console.log();

    console.log('📊 SCORES:\n');
    Object.entries(result.scores).forEach(([name, score]) => {
      const bar = '█'.repeat(Math.floor(score / 2));
      const empty = '░'.repeat(50 - Math.floor(score / 2));
      const isWinner = name === result.winner;
      const prefix = isWinner ? '👑' : '  ';
      console.log(`${prefix} ${name.padEnd(15)} ${bar}${empty} ${score}/100`);
    });

    console.log('\n' + '-'.repeat(80));
    console.log(`\n🎯 WINNER: ${result.winner}`);
    console.log('-'.repeat(80));
    
    console.log('\n📝 ANALYSIS:\n');
    console.log(result.analysis);
    console.log();

    console.log('\n' + '='.repeat(80));
    console.log('✅ Test completed successfully!');
    console.log('='.repeat(80));
    console.log();

    // Explain why winner won
    console.log('\n💡 WHY DID ' + result.winner.toUpperCase() + ' WIN?\n');
    console.log('Based on GPT-4\'s evaluation criteria:');
    console.log();
    console.log('• Argument Strength (40 pts): Well-structured, logical reasoning');
    console.log('• Evidence & Examples (30 pts): Concrete examples and data');
    console.log('• Clarity (20 pts): Clear communication and organization');
    console.log('• Rebuttals (10 pts): Addressing other perspectives');
    console.log();
    console.log(`${result.winner} scored highest by effectively combining these elements.`);
    console.log();

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

evaluateDebate();

