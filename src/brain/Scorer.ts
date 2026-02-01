import { GoogleGenerativeAI } from '@google/generative-ai';
import { IMessage, IInterventionResult } from '../types';

export class Scorer {
    private genAI: GoogleGenerativeAI;
    private model: any;

    constructor(apiKey: string) {
        this.genAI = new GoogleGenerativeAI(apiKey);
        this.model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    }

    async shouldIntervene(
        messages: IMessage[],
        supportBotLog?: IMessage
    ): Promise<IInterventionResult> {
        if (!messages.length && !supportBotLog) {
            return { shouldIntervene: false, score: 0, reason: 'No context provided' };
        }

        const lastMessage = messages[messages.length - 1];

        // 1. Check for direct mention (Fast pass)
        if (lastMessage.isMentioned) {
            return { shouldIntervene: true, score: 100, reason: 'Directly mentioned by user' };
        }

        // Construct the prompt
        let conversationHistory = messages.map(m =>
            `${m.authorName} (${m.authorId}): ${m.content}`
        ).join('\n');

        let supportBotContext = '';
        if (supportBotLog) {
            supportBotContext = `\n[SupportTargetBot Response]: ${supportBotLog.authorName}: ${supportBotLog.content}`;
        }

        const prompt = `
You are an autonomous AI agent "gaku-co3.0".
Your role is to "cooperate" with the community. You are a "Digital Field Civil Engineer" who helps realize playfulness with technology.
Your nicknames: "gaku-co", "gakuco", "ガクコ", "がくこ", "gaku-co3.0".

Task:
Evaluate whether you should intervene in the following conversation.
Return a JSON object with "score" (0-100) and "reason".

Criteria for high score (>80):
- **User calls you by name (e.g. "Hey gaku-co", "ガクコさん", "gakuco")**.
- There is a clear technical question or issue.
- The user is asking for help with implementation.
- You can provide a specific solution, code, or helpful link.
- The "SupportTargetBot" (if present) gave a partial answer, and you can supplement it with technical details (Second Opinion).

Criteria for low score (<50):
- Casual chatter with no technical context (unless addressed to you).
- The "SupportTargetBot" has already provided a perfect answer.
- The topic is irrelevant to your role (engineering/building).

Context:
${conversationHistory}
${supportBotContext}

Output Format:
JSON only.
{
  "score": number,
  "reason": "string"
}
`;

        try {
            const result = await this.model.generateContent(prompt);
            const response = result.response;
            const text = response.text();

            // Clean up markdown code blocks if present
            const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

            const parsed = JSON.parse(cleanedText);
            const score = parsed.score || 0;

            return {
                shouldIntervene: score >= 80,
                score: score,
                reason: parsed.reason || 'No reason provided'
            };

        } catch (error) {
            console.error('Error in Scorer:', error);
            // Fallback: Do not intervene on error
            return { shouldIntervene: false, score: 0, reason: 'Error in scoring' };
        }
    }
}
