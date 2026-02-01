import axios from 'axios';
import { ISkill } from '../types';

export class WebSearchSkill implements ISkill {
    name = 'web_search';
    description = 'Search the web for technical information, documentation, or recent news.';
    schema = {
        type: 'object',
        properties: {
            query: {
                type: 'string',
                description: 'The search query (e.g., "Discord.js v14 button interaction example")'
            }
        },
        required: ['query']
    };

    private apiKey: string;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async execute(args: any): Promise<string> {
        const { query } = args;
        if (!query) return 'Error: No query provided.';

        try {
            const response = await axios.post('https://api.tavily.com/search', {
                api_key: this.apiKey,
                query: query,
                search_depth: 'basic',
                max_results: 3
            });

            const results = response.data.results.map((r: any) =>
                `- [${r.title}](${r.url}): ${r.content}`
            ).join('\n');

            return `Search Results for "${query}":\n${results}`;
        } catch (error) {
            console.error('Tavily Search Error:', error);
            return 'Error occurred during web search.';
        }
    }
}
