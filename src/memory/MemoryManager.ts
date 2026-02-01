import fs from 'fs/promises';
import path from 'path';
import { IMemory } from '../types';

export class MemoryManager implements IMemory {
    private memoryPath: string;
    private personalityPath: string;

    constructor() {
        this.memoryPath = path.join(process.cwd(), 'memory', 'memory.md');
        this.personalityPath = path.join(process.cwd(), 'memory', 'personality.md');
    }

    async getPersonality(): Promise<string> {
        try {
            return await fs.readFile(this.personalityPath, 'utf-8');
        } catch (error) {
            console.error('Failed to read personality:', error);
            return 'You are gaku-co3.0, a helpful assistant.';
        }
    }

    async getLongTermMemory(): Promise<string> {
        try {
            return await fs.readFile(this.memoryPath, 'utf-8');
        } catch (error) {
            console.error('Failed to read memory:', error);
            return '';
        }
    }
}
