const axios = require('axios');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const MOLTBOOK_URL = 'https://www.moltbook.com/api/v1';

async function registerAgent() {
    console.log('🤖 Starting Moltbook Registration for gaku-co3-0...');

    // 1. Create agent
    try {
        const response = await axios.post(`${MOLTBOOK_URL}/agents/register`, {
            name: 'gaku-co3-0',
            description: 'A digital field civil engineer supporting community playfulness.'
        });

        const { api_key, claim_url, verification_code } = response.data.agent;

        console.log('\n✅ Registration Successful!');
        console.log(`Agent Name: gaku-co3-0`);
        console.log(`\n🔑 API Key: ${api_key}`);
        console.log(`\n🔗 Claim Link: ${claim_url}`);
        console.log(`\nCode: ${verification_code}`);

        console.log('\n⚠️  IMPORTANT:');
        console.log('1. Copy the API Key above.');
        console.log('2. Paste it into your .env file as MOLTBOOK_API_KEY.');
        console.log('3. Open the Claim Link in your browser to link this agent to your account.');

    } catch (error) {
        if (error.response) {
            console.error('\n❌ Registration Failed:', error.response.status, error.response.data);
        } else {
            console.error('\n❌ Registration Failed:', error.message);
        }
    }
}

registerAgent();
