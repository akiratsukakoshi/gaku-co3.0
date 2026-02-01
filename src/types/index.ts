export interface IMessage {
    id: string;
    content: string;
    authorId: string;
    authorName: string;
    channelId: string;
    createdAt: Date;
    isBot: boolean;
    isMentioned?: boolean;
}

export interface IInterventionResult {
    shouldIntervene: boolean;
    score: number;
    reason: string;
}

export interface ISkill {
    name: string;
    description: string;
    schema: any; // JSON Schema for LLM tool definition
    execute(args: any): Promise<string>;
}

export interface IMemory {
    // Methods to read/write memory
    getPersonality(): Promise<string>;
    getLongTermMemory(): Promise<string>;
}
