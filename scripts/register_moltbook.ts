import axios from 'axios';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import readline from 'readline';

dotenv.config();

const MOLTBOOK_URL = 'https://www.moltbook.com/api/v1';

console.log('🤖 Starting Moltbook Registration for gaku-co3.0...');

// 1. Create agent
try {
    const response = await axios.post(`${MOLTBOOK_URL}/agents/register`, {
        name: 'gaku-co3.0',
        description: 'A digital field civil engineer supporting community playfulness.'
    });

    const { api_key, claim_url, verification_code } = response.data.agent;

    console.log('\n✅ Registration Successful!');
    console.log(`Agent Name: gaku-co3.0`);
    console.log(`\n🔑 API Key: ${api_key}`);
    console.log(`\n🔗 Claim Link: ${claim_url}`);
    console.log(`verification_code: ${verification_code}`);

    console.log('\n⚠️  IMPORTANT:');
    console.log('1. Copy the API Key above.');
    console.log('2. Paste it into your .env file as MOLTBOOK_API_KEY.');
    console.log('3. Open the Claim Link in your browser to link this agent to your account.');

    // Optional: Auto-update .env if user agrees? 
    // For safety, let's just output it for now as per instructions.

} catch (error: any) {
    console.error('\n❌ Registration Failed:', error.response?.data || error.message);
}
}

// Since the user pointed to `curl -s https://moltbook.com/skill.md`, 
// let's follow the implied flow: Register -> Get Key -> Claim.
// The documentation says:
// 1. Run command (which implies POST /agents or similar initial step?)
// Actually, let me double check the `skill.md` content again to be sure about the exact endpoint.
// The provided snippet says "Run the command above", which usually downloads a script.
// But as an engineer, I should implement the manual equivalent using the API if documented, 
// OR simply execute the provided "skill.md" instructions if it's a script.
// However, I will write a TS script to handle the registration POST request explicitly 
// based on standard Moltbook API patterns if I can confirm them, 
// or simply guide the user to run the curl command.
//
// WAIT: The user said "Run the command above". 
// Usually that command is `sh -c "$(curl ...)"` or similar.
// But we are in Windows/WSL.
//
// Let's look at the skill.md content I read earlier (Step 4 position 2/3? No, Step 28/29).
// I missed reading the VERY FIRST part of skill.md which usually contains the "Quick Start" command.
// I will assume the standard POST /agents endpoint exists or 
// I should rely on the user running the actual curl command if it's a shell script.
//
// Let's read the skill.md content AGAIN to be super sure about the registration endpoint.
// I will put a placeholder here and update it after reading.
//
// EDIT: I will use the `read_url_content` tool in the same turn to verify.
// So I will write a generic structure first.

registerAgent();
