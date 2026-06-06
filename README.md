# hydra-lab

![Educational Use Only](https://img.shields.io/badge/Educational-Use%20Only-yellow)
![Local Environment](https://img.shields.io/badge/Environment-Local%20Only-blue)
![License MIT](https://img.shields.io/badge/License-MIT-green)

## O que é hydra-lab?

**hydra-lab** é um laboratório de simulação de ataques criado para validar o SOC (Security Operations Center) engine do [Hydra](https://github.com/diegoDrp-Dev/hydra).

Este repositório fornece **4 serviços web intencionalmente vulneráveis** que cobrem todas as principais regras de detecção do Hydra, permitindo testar e demonstrar:

- ✅ **Cobertura de regras** — Cada serviço ativa um conjunto específico de vulnerabilidades
- ✅ **Scoring de risco** — Validar se os scores gerados são precisos
- ✅ **Geração de incidents** — Verificar se o pipeline de incident completo funciona
- ✅ **Demonstrations** — Modo ao vivo para apresentar o Hydra a stakeholders

## ⚠️ Aviso de Segurança

**NUNCA expor estes serviços em rede pública ou ambiente de produção.**

Este é um ambiente de **teste local apenas**. Todos os serviços são:
- Intencionalmente vulneráveis
- Sem proteção de segurança
- Com credenciais hardcoded
- Sem TLS/HTTPS

Use apenas em ambiente controlado e isolado.

---

## Pré-requisitos

- **Node.js 18+** (para execução local)
- **Docker & Docker Compose** (opcional, para containerização)
- **npm** ou **yarn**
- Acesso a uma instância do **Hydra** rodando localmente (padrão: `http://localhost:3000`)

---

## 🎤 Modo Entrevista

Para demonstrar o sistema em entrevista técnica:

```bash
# 1. Resetar dados anteriores para começar do zero
npm run demo:reset

# 2. Subir os targets vulneráveis (em um terminal separado)
npm run start:all

# 3. Iniciar o fluxo completo de entrevista (Scan -> Brute Force -> Demo Loop)
npm run interview

# 4. Para finalizar tudo e limpar os dados (após a entrevista)
npm run lab:clean
```

O sistema irá escanear os alvos a cada 2-7 segundos, gerando um fluxo visual constante no terminal e no dashboard do Hydra.

**O que mostrar:**
1. O terminal processando eventos em paralelo.
2. O stream de incidentes do Hydra atualizando em tempo real.
3. A diferença de criticidade entre os alvos (Porta 4000 vs 4003).

## 🚀 Como subir

### Opção 1: Execução Local (Recomendado para desenvolvimento)

```bash
# Clone o repositório
git clone https://github.com/diegoDrp-Dev/hydra-lab.git
cd hydra-lab

# Instale as dependências
npm install

# Copie o arquivo .env.example para .env e configure seus valores
cp .env.example .env
# Edite .env com seu HYDRA_TOKEN

# Inicie todos os 4 serviços vulneráveis
npm run start:all
```

Você verá na saída:

```
🚨 INSECURE-API listening on http://localhost:4000
🌐 VULNERABLE-WEB listening on http://localhost:4001
🔓 FAKE-LOGIN-ENDPOINT listening on http://localhost:4002
⚠️  MIXED-HEADERS listening on http://localhost:4003
```

### Opção 2: Execução em Docker

```bash
# Suba os containers
npm run docker:up

# Para visualizar logs em tempo real
npm run docker:logs

# Para parar os containers
npm run docker:down
```

---

## 🎬 Modo Demonstração ao Vivo

Para uma apresentação visual e em tempo real do Hydra detectando vulnerabilidades:

```bash
# Execute o loop de demo contínuo (escaneia a cada 3 minutos)
npm run demo
```

### Comportamento esperado:

```
╔════════════════════════════════════════════════════════════════════════════════╗
║                    🐉 HYDRA-LAB DEMO — LIVE SCANNING                          ║
║                                                                                ║
║  Targets: insecure-api | vulnerable-web | fake-login | mixed-headers          ║
║  Scan Interval: Every 3 minutes                                               ║
║  Press Ctrl+C to stop                                                         ║
╚════════════════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

⏰ Scan Cycle #1 — 2024-12-04T18:30:00.000Z

● insecure-api        │ PORT 4000 │ Score:  92/100 │ 🔴 CRITICAL
   └─ Rules: missing_csp, missing_hsts, missing_x_frame_options +4 more

● vulnerable-web      │ PORT 4001 │ Score:  68/100 │ 🟠 HIGH
   └─ Rules: missing_csp, exposed_admin_panel, missing_hsts

● fake-login          │ PORT 4002 │ Score:  55/100 │ 🟠 HIGH
   └─ Rules: weak_authentication, http_only

● mixed-headers       │ PORT 4003 │ Score:  28/100 │ 🟡 MEDIUM
   └─ Rules: missing_csp, missing_content_type_options
```

**Cores por severidade:**
- 🟢 **GREEN** — LOW (20-35 score)
- 🟡 **YELLOW** — MEDIUM (36-50 score)
- 🟠 **ORANGE** — HIGH (51-75 score)
- 🔴 **RED** — CRITICAL (76-100 score)

---

## 📋 Alvos Disponíveis

| Serviço           | Porta | Vulnerabilidades                                                         |
|-------------------|-------|-------------------------------------------------------------------------|
| **insecure-api**  | 4000  | missing_csp, missing_hsts, missing_x_frame_options,                    |
|                   |       | missing_content_type_options, http_only, slow_response                 |
| **vulnerable-web**| 4001  | missing_csp, missing_hsts, exposed_admin_panel                         |
| **fake-login**    | 4002  | weak_authentication, http_only                                         |
| **mixed-headers** | 4003  | missing_csp, missing_content_type_options                              |

---

## 🎯 Cobertura do Risk Engine

| Regra                        | Ativada em                 | Descrição                                            |
|------------------------------|----------------------------|------------------------------------------------------|
| **missing_csp**              | 4000, 4001, 4003           | Sem Content-Security-Policy header                  |
| **missing_hsts**             | 4000, 4001, 4002           | Sem Strict-Transport-Security header                |
| **missing_x_frame_options**  | 4000, 4002                 | Sem X-Frame-Options (clickjacking)                  |
| **missing_content_type_options** | 4000, 4003              | Sem X-Content-Type-Options (MIME sniffing)         |
| **http_only**                | 4000, 4002                 | Sem HTTPS/TLS enforcement                           |
| **slow_response**            | 4000                       | Endpoint intencional com delay 3-8 segundos         |
| **exposed_admin_panel**      | 4001                       | /admin sem autenticação retorna dados sensíveis     |
| **weak_authentication**      | 4002                       | Credenciais hardcoded: admin/password               |

---

## 📡 Rodando os Scans

### Scan Único Contra Todos os Targets

```bash
npm run scan
```

Saída esperada:

```
================================================================================
🐉 HYDRA-LAB SCAN EXECUTION
================================================================================
⏰ Started at: 2024-12-04T18:25:30.000Z
🔗 Hydra API: http://localhost:3000
🎯 Targets: 4

🔍 Scanning insecure-api (http://localhost:4000)...
🔍 Scanning vulnerable-web (http://localhost:4001)...
🔍 Scanning fake-login (http://localhost:4002)...
🔍 Scanning mixed-headers (http://localhost:4003)...

================================================================================
📊 SCAN RESULTS
================================================================================

│ insecure-api     │ 4000 │ 92         │ CRITICAL │ missing_csp, missing_hsts...  │
│ vulnerable-web   │ 4001 │ 68         │ HIGH     │ missing_csp, exposed_admin... │
│ fake-login       │ 4002 │ 55         │ HIGH     │ weak_authentication, http...  │
│ mixed-headers    │ 4003 │ 28         │ MEDIUM   │ missing_csp, missing_conte... │
```

### Simular Ataque de Brute Force

```bash
npm run brute
```

Saída esperada:

```
================================================================================
🔓 BRUTE FORCE SIMULATION
================================================================================
⏰ Started at: 2024-12-04T18:26:00.000Z
🎯 Target: http://localhost:4002/login
👤 Username: admin
🔑 Password list: 20 common passwords

🚀 Attempting passwords...

[01/20] ✗ failed   password="admin"         (12ms)
[02/20] ✗ failed   password="123456"        (11ms)
[03/20] ✗ failed   password="password"      (10ms) ✓ SUCCESS
...

================================================================================
📊 BRUTE FORCE RESULTS
================================================================================

🎯 SUCCESSFUL PASSWORD CRACKED: "password"
   Time to compromise: 3 attempts

📈 ATTACK METRICS:
   Total attempts: 20
   Avg response time: 11ms
   Max response time: 15ms
   Min response time: 9ms

🚨 VULNERABILITIES EXPOSED:
   ✗ No rate limiting — all 20 attempts succeeded instantly
   ✗ No account lockout — no protection after failed attempts
   ✗ Consistent response time — no timing variation
   ✗ No CAPTCHA — no challenge protection
   ✗ No 2FA — weak authentication
```

---

## 🏗️ Detalhes Técnicos

### insecure-api (porta 4000)

**Endpoints:**
- `GET /api/public-data` — Retorna credenciais expostas
- `POST /api/login` — Login sem rate limiting
- `GET /api/slow` — Delay intencional de 3-8 segundos
- `GET /api/raw` — Resposta sem Content-Type header

**Vulnerabilidades:**
- Nenhum header de segurança
- Credenciais em endpoint público
- Sem proteção de brute force
- Sem HTTPS

---

### vulnerable-web (porta 4001)

**Endpoints:**
- `GET /` — HTML sem CSP
- `GET /admin` — Admin panel desprotegido
- `GET /debug` — Vazamento de environment variables

**Vulnerabilidades:**
- XSS através de falta de CSP
- Information disclosure
- Acesso não autenticado a dados sensíveis

---

### fake-login-endpoint (porta 4002)

**Endpoints:**
- `POST /login` — username: "admin", password: "password"
- `GET /status` — Status do serviço

**Vulnerabilidades:**
- Credenciais hardcoded
- Sem rate limiting para brute force
- Sem proteção de conta
- HTTP 200 em todas as respostas

---

### mixed-headers (porta 4003)

**Endpoints:**
- `GET /` — HTML com headers parciais
- `GET /partial` — Demonstra implementação parcial
- `GET /status` — Status do serviço

**Implementado:**
- ✓ HSTS header
- ✓ X-Frame-Options header

**Faltando:**
- ✗ CSP header
- ✗ X-Content-Type-Options header

---

## 📊 Resultados Esperados

### Risk Scores

| Alvo              | Score | Severidade | Justificativa                                  |
|-------------------|-------|------------|------------------------------------------------|
| insecure-api      | 85-95 | 🔴 CRITICAL | Todas as vulnerabilidades + slow_response     |
| vulnerable-web    | 60-75 | 🟠 HIGH    | Múltiplos headers faltando + exposed_admin   |
| fake-login        | 50-65 | 🟠 HIGH    | weak_authentication + http_only               |
| mixed-headers     | 20-35 | 🟡 MEDIUM  | Implementação parcial de segurança           |

---

## 🔧 Configuração do .env

Crie um arquivo `.env` copiando do `.env.example`:

```bash
cp .env.example .env
```

Edite os valores:

```env
# URL da API do Hydra (seu endpoint local)
HYDRA_API_URL=http://localhost:3000

# Token JWT obtido da autenticação no Hydra
HYDRA_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# (Opcional) Ativar logging verboso
DEBUG=false
```

Para obter seu `HYDRA_TOKEN`, autentique-se no Hydra:

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"seu@email.com","password":"sua_senha"}'
```

---

## 🐳 Dockerização

### Build Individual

```bash
# Construir imagem de um alvo específico
docker build -f Dockerfile.insecure-api -t hydra-lab-insecure-api .

# Executar container
docker run -p 4000:4000 hydra-lab-insecure-api
```

### Docker Compose

```bash
# Subir todos os 4 serviços
docker-compose up -d

# Parar todos
docker-compose down

# Ver logs
docker-compose logs -f

# Limpar volumes
docker-compose down -v
```

---

## 📖 Estrutura de Arquivos

```
hydra-lab/
├── targets/
│   ├── insecure-api.ts            # Port 4000: Sem nenhuma proteção
│   ├── vulnerable-web.ts          # Port 4001: Admin exposed
│   ├── fake-login-endpoint.ts     # Port 4002: Brute force
│   └── mixed-headers.ts           # Port 4003: Parcial
├── scripts/
│   ├── run-all-scans.ts           # Escaneia todos os alvos
│   ├── brute-force-sim.ts         # Simula brute force
│   └── demo-loop.ts               # Demo contínua a cada 3 min
├── docker-compose.yml             # Orquestração de containers
├── Dockerfile.*                   # 4 Dockerfiles individuais
├── package.json                   # Dependências Node.js
├── tsconfig.json                  # Configuração TypeScript
├── .env.example                   # Modelo de variáveis de ambiente
├── .gitignore                     # Arquivos ignorados por Git
└── README.md                      # Este arquivo
```

---

## 🎓 Caso de Uso: Demonstração

Este repositório é ideal para:

1. **Validação de Coverage** — Verificar se o Hydra detecta todas as regras
2. **Apresentações** — Mostrar live o SOC engine funcionando
3. **Treinamento** — Ensinar conceitos de segurança e scanning
4. **Prototipagem** — Testar novas regras de detecção rapidamente
5. **CI/CD** — Testes de integração automática do Hydra

---

## 🚨 Vulnerabilidades Documentadas

Cada serviço possui comentários inline explicando **POR QUE** cada vulnerabilidade existe e qual regra do Hydra deve ser ativada.

Exemplos:

```typescript
/**
 * VULNERABILITY: No rate limiting — brute force attacks possible
 * Hydra Rule: weak_authentication
 * Impact: Attacker can guess passwords without consequence
 */
```

---

## 📈 Métricas Suportadas

O Hydra deve detectar e registrar:

- ✅ Risk scores (0-100)
- ✅ Severidade (low/medium/high/critical)
- ✅ Regras violadas
- ✅ Headers faltando
- ✅ Padrões de ataque (brute force)
- ✅ Endpoints expostos
- ✅ Response times anômalos

---

## 🔗 Relacionado

→ **[Hydra SOC Engine](https://github.com/diegoDrp-Dev/hydra)** — Security incident detection and response platform

---

## 📝 Licença

MIT — Veja LICENSE para detalhes

---

## 👤 Author

**Diego Rodrigues Pereira**
Security Engineer | Backend Developer

[![LinkedIn](https://img.shields.io/badge/LinkedIn-diego--rodrigues--pereira-0077b5?style=flat&logo=linkedin)](https://www.linkedin.com/in/diego-rodrigues-pereira-drp/)
[![GitHub](https://img.shields.io/badge/GitHub-diegoDrp--Dev-181717?style=flat&logo=github)](https://github.com/diegoDrp-Dev)

## ⚖️ Aviso Legal

Este projeto é fornecido **"AS IS"** para fins educacionais e de teste.

- **Não use em produção**
- **Não expor em rede pública**
- **Use apenas em ambientes controlados**
- **Siga as leis locais de segurança**

---

## 💬 Suporte

Para dúvidas ou sugestões, abra uma issue no GitHub ou entre em contato.

**Criado com ❤️ para validar a segurança**
