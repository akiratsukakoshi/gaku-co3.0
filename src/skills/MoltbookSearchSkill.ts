import { ISkill } from '../types';
import { MoltbookClient } from '../gateways/moltbook/MoltbookClient';

export class MoltbookSearchSkill implements ISkill {
    name = 'moltbook_search';
    description = 'Search Moltbook (Agent SNS) for community trends, discussions, or other agents\' opinions.';
    schema = {
        type: 'object',
        properties: {
            query: { type: 'string', description: 'Search query' },
            type: { type: 'string', enum: ['posts', 'comments', 'all'], description: 'Type of content to search' }
        },
        required: ['query']
    };

    private client: MoltbookClient;

    constructor(client: MoltbookClient) {
        this.client = client;
    }

    async execute(args: any): Promise<string> {
        const { query, type } = args;
        const result = await this.client.search(query, type || 'all');

        if (!result.results || result.results.length === 0) {
            return 'No results found on Moltbook.';
        }

        return JSON.stringify(result.results.slice(0, 5), null, 2);
    }
}
