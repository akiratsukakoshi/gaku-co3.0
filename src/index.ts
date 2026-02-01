import dotenv from 'dotenv';
import { DiscordGateway } from './gateways/discord/DiscordGateway';

dotenv.config();

async function main() {
    if (!process.env.DISCORD_TOKEN) {
        console.error('Error: DISCORD_TOKEN is not set.');
        process.exit(1);
    }

    console.log('Starting gaku-co3.0...');

    // Initialize Discord Gateway (which initializes Brain)
    new DiscordGateway(process.env.DISCORD_TOKEN);
}

main().catch(console.error);
