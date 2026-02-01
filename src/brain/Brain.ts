import Anthropic from '@anthropic-ai/sdk';
import { Scorer } from './Scorer';
import { MemoryManager } from '../memory/MemoryManager';
import { IMessage } from '../types';
import { SkillRegistry } from '../skills/SkillRegistry';
import { WebSearchSkill } from '../skills/WebSearchSkill';
import { MoltbookSearchSkill } from '../skills/MoltbookSearchSkill';
import { MoltbookClient } from '../gateways/moltbook/MoltbookClient';

export class Brain {
    private scorer: Scorer;
    private memoryManager: MemoryManager;
    private anthropic: Anthropic;
    private skillRegistry: SkillRegistry;

    constructor() {
        const geminiKey = process.env.GEMINI_API_KEY || '';
        const anthropicKey = process.env.ANTHROPIC_API_KEY || '';
        const moltbookKey = process.env.MOLTBOOK_API_KEY || '';
        const tavilyKey = process.env.TAVILY_API_KEY || '';

        this.scorer = new Scorer(geminiKey);
        this.memoryManager = new MemoryManager();
        this.anthropic = new Anthropic({ apiKey: anthropicKey });

        // Initialize Skills
        this.skillRegistry = new SkillRegistry();

        if (tavilyKey) {
            this.skillRegistry.register(new WebSearchSkill(tavilyKey));
        }

        if (moltbookKey) {
            const moltbookClient = new MoltbookClient(moltbookKey);
            this.skillRegistry.register(new MoltbookSearchSkill(moltbookClient));
        }
    }

    async processIntervention(
        messages: IMessage[],
        supportBotLog?: IMessage
    ): Promise<string | null> {
        // 1. Checks if we should intervene
        const intervention = await this.scorer.shouldIntervene(messages, supportBotLog);

        console.log(`[Scorer] Score: ${intervention.score}, Reason: ${intervention.reason}`);

        if (!intervention.shouldIntervene) {
            return null;
        }

        // 2. Generate Response
        return this.generateResponse(messages, supportBotLog);
    }

    private async generateResponse(messages: IMessage[], supportBotLog?: IMessage): Promise<string> {
        const personality = await this.memoryManager.getPersonality();
        const memory = await this.memoryManager.getLongTermMemory();

        let conversationHistory = messages.map(m =>
            `${m.authorName}: ${m.content}`
        ).join('\n');

        if (supportBotLog) {
            conversationHistory += `\n[Context: Support Bot (${supportBotLog.authorName}) replied]: ${supportBotLog.content}`;
        }

        const systemPrompt = `
${personality}

You have access to the following long-term memory:
${memory}

**Conversation Context:**
- **You**: gaku-co3.0 (ID: ${this.anthropic ? 'Self' : 'Self'})
- **Current Speaker**: ${messages[messages.length - 1].authorName}
- **Support Target (Bocci)**: ${process.env.SUPPORT_TARGET_BOT_ID || 'Not configured'}

**Instructions:**
- Do NOT confuse the Current Speaker with Bocci (Support Target) unless their IDs match.
- If the user interacts with you, reply to THEM directly.
- Your goal is to provide a "Second Opinion" or concrete implementation details.
`;

        // Prepare tools
        const tools = this.skillRegistry.getAll().map(skill => ({
            name: skill.name,
            description: skill.description,
            input_schema: skill.schema
        }));

        let currentMessages: any[] = [
            { role: 'user', content: `Current Conversation:\n${conversationHistory}\n\nPlease respond as gaku-co3.0.` }
        ];

        try {
            // Main Loop for Tool Use
            while (true) {
                const response = await this.anthropic.messages.create({
                    model: 'claude-3-haiku-20240307',
                    max_tokens: 1024,
                    system: systemPrompt,
                    messages: currentMessages,
                    tools: tools.length > 0 ? tools : undefined
                });

                // Add assistant response to history
                currentMessages.push({ role: 'assistant', content: response.content });

                // Check stop reason
                if (response.stop_reason === 'tool_use') {
                    const toolUses = response.content.filter(block => block.type === 'tool_use');

                    const toolResults = [];

                    for (const toolUse of toolUses) {
                        if (toolUse.type !== 'tool_use') continue; // Should not happen

                        const toolName = toolUse.name;
                        const toolArgs = toolUse.input;
                        const toolId = toolUse.id;

                        console.log(`[Brain] Executing tool: ${toolName}`);

                        const skill = this.skillRegistry.get(toolName);
                        let resultString = '';

                        if (skill) {
                            try {
                                resultString = await skill.execute(toolArgs);
                            } catch (e: any) {
                                resultString = `Error executing tool: ${e.message}`;
                            }
                        } else {
                            resultString = `Error: Tool ${toolName} not found.`;
                        }

                        toolResults.push({
                            type: 'tool_result',
                            tool_use_id: toolId,
                            content: resultString
                        });
                    }

                    // Add results to messages and continue loop
                    currentMessages.push({ role: 'user', content: toolResults });

                } else {
                    // Final response
                    const textBlock = response.content.find(block => block.type === 'text');
                    return textBlock && textBlock.type === 'text' ? textBlock.text : '';
                }
            }

        } catch (error: any) {
            console.error('Error generating response:', error);
            // Return actual error for debugging
            return `申し訳ありません、思考中にエラーが発生しました。\nError: ${error.message}`;
        }
    }
}
