import { Client, Message, TextChannel } from 'discord.js';
import { IMessage } from '../../types';

export class SupportBotWatcher {
    private client: Client;
    private targetBotId: string;
    private waitTimeMs: number;

    constructor(client: Client, targetBotId: string, waitTimeMs: number = 5000) {
        this.client = client;
        this.targetBotId = targetBotId;
        this.waitTimeMs = waitTimeMs;
    }

    /**
     * Waits for the Support Bot to reply in the given channel.
     * Returns the message if found, or null if timeout.
     */
    async waitForResponse(channelId: string, afterTimestamp: number): Promise<IMessage | null> {
        return new Promise((resolve) => {
            let resolved = false;

            // Listener for new messages
            const listener = (message: Message) => {
                if (
                    message.channel.id === channelId &&
                    message.author.id === this.targetBotId &&
                    message.createdTimestamp > afterTimestamp
                ) {
                    cleanup();
                    resolve({
                        id: message.id,
                        content: message.content,
                        authorId: message.author.id,
                        authorName: message.author.username,
                        channelId: message.channel.id,
                        createdAt: message.createdAt,
                        isBot: true
                    });
                }
            };

            // Cleanup function
            const cleanup = () => {
                if (!resolved) {
                    resolved = true;
                    this.client.off('messageCreate', listener);
                }
            };

            // Start listening
            this.client.on('messageCreate', listener);

            // Set timeout
            setTimeout(() => {
                if (!resolved) {
                    cleanup();
                    resolve(null);
                }
            }, this.waitTimeMs);
        });
    }
}
