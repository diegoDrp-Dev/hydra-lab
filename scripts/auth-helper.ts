import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const envPath = path.resolve(process.cwd(), '.env');

async function getHydraToken() {
    const email = process.env.HYDRA_EMAIL;
    const password = process.env.HYDRA_PASSWORD;
    const apiUrl = process.env.HYDRA_API_URL || 'http://localhost:3000';

    if (!email || !password) {
        console.error('\x1b[31m❌ Erro: HYDRA_EMAIL ou HYDRA_PASSWORD não definidos no .env\x1b[0m');
        process.exit(1);
    }

    try {
        console.log(`\x1b[33m🔑 Tentando autenticar em ${apiUrl}/auth/login...\x1b[0m`);

        const response = await fetch(`${apiUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!response.ok) {
            throw new Error(`Falha na autenticação: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        const token = data.token;

        if (!token) throw new Error('Token não recebido na resposta da API.');

        // Atualiza o arquivo .env
        const exists = fs.existsSync(envPath);
        let envContent = exists ? fs.readFileSync(envPath, 'utf8') : '';

        if (envContent.includes('HYDRA_TOKEN=')) {
            envContent = envContent.replace(/HYDRA_TOKEN=.*/, `HYDRA_TOKEN=${token}`);
        } else {
            envContent += `\nHYDRA_TOKEN=${token}`;
        }

        fs.writeFileSync(envPath, envContent);
        console.log('\x1b[32m✅ HYDRA_TOKEN obtido e salvo no arquivo .env com sucesso!\x1b[0m');
        return token;
    } catch (error: any) {
        console.error(`\x1b[31m❌ Erro ao obter token: ${error.message}\x1b[0m`);
        process.exit(1);
    }
}

if (require.main === module) {
    getHydraToken();
}

export { getHydraToken };