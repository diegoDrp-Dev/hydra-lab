import { spawnSync, spawn } from 'child_process';
import dotenv from 'dotenv';
import path from 'path';
import net from 'net';

dotenv.config();

/**
 * INTERVIEW ORCHESTRATOR
 * 
 * Este script centraliza a execução de todo o laboratório para apresentações.
 * Fluxo: Scan Inicial -> Simulação de Brute Force -> Loop de Demo Contínuo.
 */

const colors = {
    cyan: '\x1b[36m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    reset: '\x1b[0m',
    bold: '\x1b[1m'
};

function printStep(message: string) {
    console.log(`\n${colors.cyan}${colors.bold}>>> ${message}${colors.reset}\n`);
}

async function isPortOpen(port: number): Promise<boolean> {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        const onError = () => { socket.destroy(); resolve(false); };
        socket.setTimeout(1000);
        socket.once('error', onError);
        socket.once('timeout', onError);
        socket.connect(port, '127.0.0.1', () => { socket.end(); resolve(true); });
    });
}

async function run() {
    console.clear();
    console.log(`${colors.cyan}================================================================================`);
    console.log(`🐉  HYDRA-LAB — MESTRE DE CERIMÔNIA (MODO ENTREVISTA)`);
    console.log(`================================================================================${colors.reset}`);

    const spawnOptions = {
        stdio: 'inherit' as const,
        shell: true,
        env: { ...process.env, DEMO_MODE: 'true' }
    };

    // Validação de Token e Login Automático
    if (!process.env.HYDRA_TOKEN) {
        if (process.env.HYDRA_EMAIL && process.env.HYDRA_PASSWORD) {
            printStep('TOKEN AUSENTE: Realizando login automático...');
            spawnSync('npm', ['run', 'auth:login'], spawnOptions);
            dotenv.config({ override: true });
        } else {
            console.error(`${colors.red}❌ ERRO: HYDRA_TOKEN não encontrado e credenciais ausentes no .env.${colors.reset}`);
            process.exit(1);
        }
    }

    // 1.1 Validar se os targets estão online
    console.log(`${colors.yellow}🔍 Verificando se os serviços alvos estão rodando...${colors.reset}`);
    const ports = [4000, 4001, 4002, 4003];
    const status = await Promise.all(ports.map(isPortOpen));

    if (status.includes(false)) {
        console.error(`${colors.red}❌ ERRO: Alguns serviços não foram encontrados nas portas ${ports.join(', ')}.${colors.reset}`);
        console.log(`Por favor, execute ${colors.bold}npm run start:all${colors.reset} em outro terminal antes de começar.`);
        process.exit(1);
    }

    console.log(`${colors.green}✅ Ambiente validado. Iniciando sequência de demonstração...${colors.reset}`);

    try {
        // 2. Executar Scan Geral (Primeira Impressão)
        printStep('PASSO 1: Executando Scan Geral em todos os targets...');
        const scanResult = spawnSync('npx', ['tsx', path.join(__dirname, 'run-all-scans.ts')], spawnOptions);

        if (scanResult.error) throw scanResult.error;

        // Pequena pausa para o usuário processar a informação
        await new Promise(resolve => setTimeout(resolve, 2000));

        // 3. Executar Simulação de Brute Force
        printStep('PASSO 2: Simulando ataque de Brute Force (Porta 4002)...');
        spawnSync('npx', ['tsx', path.join(__dirname, 'brute-force-sim.ts')], spawnOptions);

        await new Promise(resolve => setTimeout(resolve, 2000));

        // 4. Iniciar Demo Loop Contínuo
        printStep('PASSO 3: Iniciando monitoramento em tempo real (Demo Loop)...');
        console.log(`${colors.yellow}A partir de agora, o Hydra receberá eventos a cada poucos segundos.${colors.reset}`);
        console.log(`${colors.yellow}Mantenha este terminal visível ao lado do Dashboard do Hydra.${colors.reset}\n`);

        const demo = spawn('npx', ['tsx', path.join(__dirname, 'demo-loop.ts')], spawnOptions);

        demo.on('exit', (code) => {
            if (code !== 0) {
                console.log(`\n${colors.red}O processo de demo encerrou inesperadamente.${colors.reset}`);
            }
        });

    } catch (error) {
        console.error(`${colors.red}An error occurred during the orchestration:${colors.reset}`, error);
    }
}

process.on('SIGINT', () => {
    console.log(`\n${colors.yellow}🛑 Demonstração finalizada pelo usuário.${colors.reset}`);
    process.exit(0);
});

run();