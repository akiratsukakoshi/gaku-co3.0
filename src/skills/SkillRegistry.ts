import { ISkill } from '../types';

export class SkillRegistry {
    private skills: Map<string, ISkill> = new Map();

    register(skill: ISkill) {
        this.skills.set(skill.name, skill);
    }

    get(name: string): ISkill | undefined {
        return this.skills.get(name);
    }

    getAll(): ISkill[] {
        return Array.from(this.skills.values());
    }

    // Future: generateToolDefinitions() for LLM
}
