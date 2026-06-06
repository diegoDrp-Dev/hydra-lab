# 🐉 HYDRA-LAB — GUIA DE INÍCIO RÁPIDO

## ✅ O que foi criado

Um repositório completo de **4 serviços vulneráveis** para testar o Hydra SOC engine:

```
hydra-lab/
├── targets/                      # 4 serviços vulneráveis
│   ├── insecure-api.ts          ✓ Porta 4000 (CRÍTICO)
│   ├── vulnerable-web.ts        ✓ Porta 4001 (ALTO)
│   ├── fake-login-endpoint.ts   ✓ Porta 4002 (ALTO)
│   └── mixed-headers.ts         ✓ Porta 4003 (MÉDIO)
├── scripts/                      # 3 scripts de teste
│   ├── run-all-scans.ts         ✓ Escaneia todos os alvos
│   ├── brute-force-sim.ts       ✓ Simula ataque brute force
│   └── demo-loop.ts             ✓ Demo ao vivo (recomendado!)
├── package.json                 ✓ Dependências npm
├── tsconfig.json                ✓ Configuração TypeScript
├── docker-compose.yml           ✓ Orquestração Docker
├── Dockerfile.*                 ✓ 4 Dockerfiles
├── .env.example                 ✓ Variáveis de ambiente
├── .gitignore                   ✓ Git configuration
└── README.md                    ✓ Documentação completa
```

## 🚀 Próximos Passos

### 1️⃣ Configurar Variáveis de Ambiente

```bash
cd hydra-lab
cp .env.example .env
# Edite .env com seu HYDRA_TOKEN
```

### 2️⃣ Iniciar os Serviços

**Opção A: Local (Recomendado)**
```bash
npm run start:all
```

**Opção B: Docker**
```bash
npm run docker:up
```

### 3️⃣ Executar o Modo Demo (RECOMENDADO PARA APRESENTAÇÕES)

```bash
npm run demo
```

Isto iniciará um loop contínuo que:
- Escaneia todos os 4 alvos a cada 3 minutos
- Exibe risk scores em tempo real
- Mostra cores: 🟢 GREEN → 🟡 YELLOW → 🟠 ORANGE → 🔴 RED
- Ideal para apresentar a recrutadores

### 4️⃣ Rodar Scans Individuais

```bash
# Escanear todos os alvos uma vez
npm run scan

# Simular brute force no fake-login-endpoint
npm run brute
```

## 📊 Cobertura de Vulnerabilidades

Cada serviço foi desenvolvido para ativar regras específicas do Hydra:

| Porto | Serviço           | Regras Ativadas                                       | Score Esperado |
|-------|-------------------|-------------------------------------------------------|----------------|
| 4000  | insecure-api      | missing_csp, missing_hsts, missing_x_frame_options, missing_content_type_options, http_only, slow_response | 85-95 🔴 |
| 4001  | vulnerable-web    | missing_csp, missing_hsts, exposed_admin_panel       | 60-75 🟠 |
| 4002  | fake-login        | weak_authentication, http_only                       | 50-65 🟠 |
| 4003  | mixed-headers     | missing_csp, missing_content_type_options            | 20-35 🟡 |

## 🎯 Endpoints Principais

### insecure-api (4000)
- GET /api/public-data — Credenciais expostas
- POST /api/login — Sem rate limiting
- GET /api/slow — Delay de 3-8 segundos
- GET /api/raw — Sem Content-Type

### vulnerable-web (4001)
- GET /admin — Admin desprotegido
- GET /debug — Environment variables vazadas

### fake-login (4002)
- POST /login — admin/password

### mixed-headers (4003)
- GET /partial — Headers parciais

## 🔧 Scripts Disponíveis

```bash
npm run start:all              # Inicia todos os 4 serviços
npm run start:insecure-api     # Apenas insecure-api
npm run start:vulnerable-web   # Apenas vulnerable-web
npm run start:fake-login       # Apenas fake-login
npm run start:mixed-headers    # Apenas mixed-headers

npm run scan                   # Executa 1 scan contra todos
npm run brute                  # Simula brute force
npm run demo                   # Loop contínuo a cada 3 min (🌟 RECOMENDADO)

npm run docker:up              # Suba os containers
npm run docker:down            # Parar containers
npm run docker:logs            # Ver logs em tempo real

npm run build                  # Compilar TypeScript
npm run type-check             # Verificar tipos
```

## ⚡ Dica: Modo Demonstração Ideal

Para impressionar recrutadores ou stakeholders:

```bash
# Terminal 1: Inicie os serviços
npm run start:all

# Terminal 2: Execute o demo loop contínuo
npm run demo
```

O Hydra vai automaticamente:
1. Detectar cada vulnerabilidade
2. Calcular risk scores
3. Gerar incidents
4. Exibir tudo em cores visuais a cada 3 minutos

Perfeito para uma apresentação ao vivo! 🎬

## 📚 Documentação Completa

Veja **README.md** para detalhes técnicos completos, incluindo:
- Explicação de cada vulnerabilidade
- Como o Hydra as detecta
- Métricas de scoring
- Configuração avançada
- Troubleshooting

## ⚠️ Avisos de Segurança

- ❌ NUNCA expor em rede pública
- ❌ NUNCA usar em produção
- ✅ Use apenas localmente
- ✅ Use apenas para teste do Hydra

## ✨ Pronto para começar?

```bash
npm run demo
```

Aperte Ctrl+C para parar.

---

**Criado para validar o Hydra Security SOC Engine** 🐉

