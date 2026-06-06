import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const HYDRA_API_URL = process.env.HYDRA_API_URL || 'http://localhost:3000';
const HYDRA_TOKEN = process.env.HYDRA_TOKEN || '';

async function resetHydra() {
    console.log('🧹 Resetting Hydra SOC Data for Fresh Demo...');

    const endpoints = ['/incidents', '/scans'];
    const headers = {
        'Authorization': `Bearer ${HYDRA_TOKEN}`,
        'Content-Type': 'application/json'
    };

    for (const endpoint of endpoints) {
        try {
            console.log(`   Attempting to clear ${endpoint}...`);
            const res = await fetch(`${HYDRA_API_URL}${endpoint}`, { method: 'DELETE', headers });

            if (res.status === 404) {
                console.warn(`   ⚠️  Endpoint ${endpoint} DELETE not implemented on server.`);
            } else if (res.ok) {
                console.log(`   ✅ ${endpoint} cleared.`);
            } else {
                console.error(`   ❌ Failed to clear ${endpoint}: ${res.status}`);
            }
        } catch (err) {
            console.error(`   ❌ Network error reaching ${endpoint}.`);
        }
    }

    console.log('\n💡 MANUAL RESET INSTRUCTIONS:');
    console.log('   If automated reset failed, connect to your PostgreSQL and run:');
    console.log('   TRUNCATE scans, incidents RESTART IDENTITY CASCADE;');
    console.log('\n✨ Reset process finished.\n');
}

resetHydra().catch(err => {
    console.error('Fatal reset error:', err);
    process.exit(1);
});