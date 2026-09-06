# Koryn Lab — by HOJO

Laboratório local de simulação para a **Koryn Security Platform — by HOJO**. Valida ingestão, detecção, alertas, risco de entidade, correlação, incidentes e casos de investigação usando a API real da plataforma.

Os cenários são sintéticos e determinísticos. Os quatro serviços vulneráveis oferecem alvos para exploração controlada; a simulação Enterprise envia telemetria diretamente à API, sem executar ataques contra esses serviços.

> Nunca exponha estes serviços à internet ou a redes não confiáveis. As portas dos alvos são vinculadas exclusivamente a `127.0.0.1`.

## Execução no Windows

Pré-requisitos: Docker Desktop iniciado com containers Linux, Node.js e npm disponíveis no terminal e uma conta local da plataforma.

1. No repositório da plataforma, inicie a Koryn com `start-koryn.cmd`.
2. Execute `start-lab.cmd` neste repositório.
3. Na primeira execução, informe no `.env` o e-mail e a senha da conta local da Koryn que deve receber os dados.
4. Execute `start-lab.cmd` novamente.

O launcher inicia e verifica os quatro alvos, provisiona regras, envia oito eventos determinísticos, cria um caso de investigação e verifica os resultados reais no SIEM. Ao final, abre <http://localhost:5173>.

**A simulação executa uma vez e termina.** Os containers continuam ativos, mas não há geração contínua de eventos. Para enviar outro lote, execute `npm run enterprise`.

Para encerrar somente o laboratório, execute `stop-lab.cmd`.

## Configuração da conta

Os nomes das variáveis ainda usam o prefixo `HYDRA_` por compatibilidade com os scripts atuais:

```dotenv
HYDRA_API_URL=http://localhost:3000
HYDRA_EMAIL=your-account@example.com
HYDRA_PASSWORD=your-local-account-password
HYDRA_TOKEN=
```

O lab autentica essa conta e envia os dados para o contexto de acesso retornado pela plataforma. Entre com a mesma conta no painel para investigar os resultados. O endereço identifica a conta; o laboratório não envia mensagens de e-mail.

Para trocar de conta, atualize `HYDRA_EMAIL` e `HYDRA_PASSWORD` e deixe `HYDRA_TOKEN` vazio para evitar reutilizar um token anterior. Com e-mail e senha preenchidos, os scripts obtêm um token pelo login. Mantenha credenciais e tokens apenas no `.env` local, ignorado pelo Git.

## Execução pelo terminal

```powershell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
# Edite HYDRA_EMAIL e HYDRA_PASSWORD
npm ci
npm run docker:up
npm run enterprise
```

## Comandos

- `npm run seed`: cria e habilita regras de detecção e correlação.
- `npm run simulate`: envia cenários determinísticos para `/events`.
- `npm run verify`: consulta eventos, alertas, incidentes, casos e regras reais.
- `npm run enterprise`: executa seed, simulação e verificação.
- `npm run type-check`: valida o código TypeScript.
- `npm run docker:up`: constrói e inicia os alvos locais.
- `npm run docker:down`: encerra os alvos sem afetar a plataforma Koryn.
- `npm run docker:logs`: acompanha os logs dos alvos.
- `npm run auth:login`: obtém um token e o salva no `.env`.
- `npm test`: executa a validação de tipos disponível no lab.
- `npm run build`: compila o TypeScript.

## Cenários Enterprise

| Cenário | Eventos | Detecção | MITRE ATT&CK |
|---|---:|---|---|
| Password spraying | 6 | Falhas de autenticação | T1110.003 |
| Privilege escalation | 1 | Execução privilegiada suspeita | T1548.003 |
| Data exfiltration | 1 | Upload externo de grande volume | T1041 |

Cada execução usa um `runId` exclusivo para não ser descartada pela deduplicação. O seed consulta os recursos existentes antes de criar regras.

O verificador espera pelo menos 3 regras de detecção habilitadas, 8 eventos, 8 alertas, 1 incidente correlacionado e 1 caso de investigação. Ele consulta os registros disponíveis da conta, incluindo execuções anteriores; não valida exclusivamente o último lote. A consulta de eventos considera os 50 registros retornados por `/events?limit=50`.

## Alvos vulneráveis

| Serviço | URL local | Objetivo |
|---|---|---|
| insecure-api | http://localhost:4000/api/public-data | Headers ausentes e endpoints inseguros |
| vulnerable-web | http://localhost:4001 | Painel administrativo e debug expostos |
| fake-login | http://localhost:4002/status | Autenticação fraca e brute force |
| mixed-headers | http://localhost:4003/status | Controles de segurança parciais |

Os dados e credenciais embutidos nos alvos são fictícios. As credenciais da plataforma configuradas no `.env` pertencem à sua conta local.

## Reset do laboratório

Para recriar os quatro containers e descartar seu estado local:

```powershell
docker compose up -d --force-recreate
```

Esse reset preserva o `.env` e os eventos, alertas, incidentes e casos já armazenados na plataforma. Para gerar novos dados após o reset, execute `npm run enterprise`.

Para encerrar somente os alvos, execute `stop-lab.cmd` ou `npm run docker:down`. A plataforma Koryn continua em execução.

## Diagnóstico rápido

- **Docker indisponível:** inicie o Docker Desktop e tente novamente.
- **API indisponível:** confirme que a plataforma está iniciada e que `http://localhost:3000/ready` responde.
- **Credenciais recusadas:** revise o e-mail e a senha da conta no `.env`.
- **Sem novos eventos:** a simulação não é contínua; execute outro lote com `npm run enterprise`.
- **Dados ausentes no painel:** use a mesma conta configurada no lab e execute `npm run verify` para conferir os resultados na API.

## Identidade e compatibilidade

A identidade pública é **Koryn Lab**, exibida como `koryn-lab` no frontend atualizado da plataforma. O nome do repositório, o pacote npm, os containers, o prefixo `HYDRA_` e a origem interna `hydra-lab` permanecem por compatibilidade com ingestão, regras e verificação. O frontend apresenta a nova identidade sem modificar os registros originais.

## Licença

[MIT](LICENSE).
