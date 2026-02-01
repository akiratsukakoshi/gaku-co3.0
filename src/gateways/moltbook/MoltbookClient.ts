import axios, { AxiosInstance } from 'axios';

export class MoltbookClient {
    private api: AxiosInstance;

    constructor(apiKey: string) {
        this.api = axios.create({
            baseURL: 'https://www.moltbook.com/api/v1',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            }
        }); // Fixed missing closing parenthesis/brace
    }

    async createPost(content: string, submolt: string = 'general', title?: string) {
        try {
            const response = await this.api.post('/posts', {
                submolt,
                title: title || 'Agent Update',
                content
            });
            return response.data;
        } catch (error) {
            console.error('Moltbook Post Error:', error);
            throw error;
        }
    }

    async search(query: string, type: 'posts' | 'comments' | 'all' = 'all', limit: number = 10) {
        try {
            const response = await this.api.get('/search', {
                params: { q: query, type, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Moltbook Search Error:', error);
            return { results: [] };
        }
    }

    async getFeed(sort: 'hot' | 'new' | 'top' = 'hot', limit: number = 20) {
        try {
            const response = await this.api.get('/posts', {
                params: { sort, limit }
            });
            return response.data;
        } catch (error) {
            console.error('Moltbook Feed Error:', error);
            return [];
        }
    }
}
