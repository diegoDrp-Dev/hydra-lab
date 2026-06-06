import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const HYDRA_API_URL = process.env.HYDRA_API_URL || 'http://localhost:3000';
const HYDRA_TOKEN = process.env.HYDRA_TOKEN || '';

// Basic Rate Limiting: prevent spamming the same URL within 5 seconds
const cooldowns = new Map<string, number>();
const COOLDOWN_MS = 5000;

/**
 * sendAttack
 * Central function to communicate with Hydra SOC API.
 * 
 * REQUISITOS:
 * - Endpoint: POST /scan
 * - Body: { "url": string }
 * - Retries: Max 2
 */
export async function sendAttack(url: string): Promise<any> {
    if (!url) return null;

    const now = Date.now();
    const lastSent = cooldowns.get(url) || 0;
    if (now - lastSent < COOLDOWN_MS) {
        return null;
    }
    cooldowns.set(url, now);

    // Envia o ataque real para a API do Hydra
    try {
        const response = await fetch(`${HYDRA_API_URL}/scan`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${HYDRA_TOKEN}`,
            },
            body: JSON.stringify({ url }),
            timeout: 5000,
        });

        if (response.ok) {
            const data = await response.json();
            console.log(`[HYDRA_API] ✅ Ataque registrado no Hydra: ${url}`);
            return data;
        }

        console.error(`[HYDRA_API] ❌ Falha ao enviar: ${response.status} ${response.statusText}`);
    } catch (error) {
        console.error(`[HYDRA_API] ❌ Erro de conexão com o servidor Hydra em ${HYDRA_API_URL}`);
    }

    return null;
}