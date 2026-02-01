import { Client, GatewayIntentBits, Message, TextChannel } from 'discord.js';
import { Brain } from '../../brain/Brain';
import { SupportBotWatcher } from './SupportBotWatcher';
import { IMessage } from '../../types';

export class DiscordGateway {
    private client: Client;
    private brain: Brain;
    private watcher: SupportBotWatcher | null = null;

    private readonly ENABLE_SUPPORT_MODE: boolean;
    private readonly SUPPORT_BOT_ID: string;

    constructor(token: string) {
        this.client = new Client({
            intents: [
                GatewayIntentBits.Guilds,
                GatewayIntentBits.GuildMessages,
                GatewayIntentBits.MessageContent,
                GatewayIntentBits.GuildMessageReactions
            ]
        });

        this.brain = new Brain();

        // Load config
        this.ENABLE_SUPPORT_MODE = process.env.ENABLE_SUPPORT_BOT_MODE === 'true';
        this.SUPPORT_BOT_ID = process.env.SUPPORT_TARGET_BOT_ID || '';

        // Setup listener
        this.client.on('messageCreate', this.handleMessage.bind(this));

        // Login
        this.client.login(token);

        this.client.once('ready', () => {
            console.log(`Logged in as ${this.client.user?.tag}!`);
            if (this.ENABLE_SUPPORT_MODE && this.SUPPORT_BOT_ID) {
                console.log(`Support Bot Mode ENABLED. Watching: ${this.SUPPORT_BOT_ID}`);
                this.watcher = new SupportBotWatcher(this.client, this.SUPPORT_BOT_ID);
            } else {
                console.log('Support Bot Mode DISABLED.');
            }
        });
    }

    private async handleMessage(message: Message) {
        // Ignore self and other bots (unless it is the support target, but we handle that in watcher)
        // Actually, we generally ignore bots triggering the pipeline, 
        // passing only HUMAN messages to the pipeline.
        if (message.author.bot) return;

        console.log(`Received message from ${message.author.username}: ${message.content}`);

        // Convert to IMessage
        const userMessage: IMessage = {
            id: message.id,
            content: message.content,
            authorId: message.author.id,
            authorName: message.author.username,
            channelId: message.channel.id,
            createdAt: message.createdAt,
            isBot: message.author.bot,
            isMentioned: message.mentions.has(this.client.user!.id)
        };

        // 1. Show "Thinking" reaction
        await message.react('🤔');

        try {
            let supportBotResponse: IMessage | null = null;

            // 2. Wait for Support Bot if enabled
            if (this.ENABLE_SUPPORT_MODE && this.watcher) {
                // Wait for potential reply
                supportBotResponse = await this.watcher.waitForResponse(message.channel.id, message.createdTimestamp);

                if (supportBotResponse) {
                    console.log(`Support Bot replied: ${supportBotResponse.content}`);
                } else {
                    console.log('Support Bot did not reply within timeout.');
                }
            }

            // 3. Ask Brain
            // Pass recent history (simple implementation: just current message for now, 
            // but Brain expects array. We can fetch history from channel if needed later.)
            // For now, let's just pass the current message as the "conversation".
            // TODO: Fetch previous messages for better context.

            const context: IMessage[] = [userMessage];

            const replyContent = await this.brain.processIntervention(context, supportBotResponse || undefined);

            if (replyContent) {
                await message.reply(replyContent);
            } else {
                // Remove reaction if no reply? Or just leave it?
                // Usually better to remove or change to something else if we decide NOT to reply.
                // But requirements said "Only speak if score > 80".
                // Maybe remove '🤔' or change to '👀' (observed) if not replying?
                // For now, let's just let it stay or remove it.
                // await message.reactions.resolve('🤔')?.users.remove(this.client.user!.id);
            }

        } catch (error) {
            console.error('Error handling message:', error);
        }
    }
}
