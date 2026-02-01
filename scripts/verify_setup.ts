import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const requiredEnvVars = [
    'DISCORD_TOKEN',
    'GEMINI_API_KEY',
    'ANTHROPIC_API_KEY',
    'MOLTBOOK_API_KEY',
    'TAVILY_API_KEY'
];

console.log('Checking environment variables...');

let missing = false;
for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        console.error(`❌ Missing: ${envVar}`);
        missing = true;
    } else {
        console.log(`✅ Present: ${envVar}`);
    }
}

// Check memory files
const memoryDir = path.join(process.cwd(), 'memory');
if (!fs.existsSync(memoryDir)) {
    console.error(`❌ Missing memory directory: ${memoryDir}`);
    missing = true;
} else {
    console.log(`✅ Memory directory present`);
}

if (missing) {
    console.log('\nPlease set the missing environment variables in .env file.');
    process.exit(1);
} else {
    console.log('\nAll checks passed! You can run the bot.');
}
