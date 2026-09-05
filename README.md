# HYDRA-LAB

Laboratório local e intencionalmente vulnerável para validar o pipeline Enterprise do HYDRA: ingestão, detecção, alertas, risco de entidade, correlação e incidentes.

> Nunca exponha estes serviços à internet ou a redes não confiáveis. As portas dos alvos são vinculadas exclusivamente a `127.0.0.1`.

## Execução no Windows

1. Inicie o HYDRA principal com `start-hydra.cmd`.
2. Execute `start-lab.cmd` neste repositório.
3. Na primeira execução, informe no `.env` o e-mail e a senha da sua conta local do HYDRA.
4. Execute `start-lab.cmd` novamente.

O launcher inicia os quatro alvos, provisiona regras idempotentes, envia oito eventos determinísticos e verifica os resultados reais no SIEM. Ao final, abre <http://localhost:5173>.

Para encerrar somente o laboratório, execute `stop-lab.cmd`.

## Execução pelo terminal

```powershell
Copy-Item .env.example .env
# Edite HYDRA_EMAIL e HYDRA_PASSWORD
npm install
npm run docker:up
npm run enterprise
```

## Comandos

- `npm run seed`: cria e habilita regras de detecção e correlação.
- `npm run simulate`: envia cenários determinísticos para `/events`.
- `npm run verify`: consulta eventos, alertas, incidentes e regras reais.
- `npm run enterprise`: executa seed, simulação e verificação.
- `npm run type-check`: valida o código TypeScript.
- `npm run docker:down`: encerra os alvos sem afetar o HYDRA principal.

## Cenários Enterprise

| Cenário | Eventos | Detecção | MITRE ATT&CK |
|---|---:|---|---|
| Password spraying | 6 | Falhas de autenticação | T1110.003 |
| Privilege escalation | 1 | Execução privilegiada suspeita | T1548.003 |
| Data exfiltration | 1 | Upload externo de grande volume | T1041 |

Cada execução usa um `runId` exclusivo para não ser descartada pela deduplicação. O seed consulta os recursos existentes antes de criar regras.

## Alvos vulneráveis

| Serviço | URL local | Objetivo |
|---|---|---|
| insecure-api | http://localhost:4000 | Headers ausentes e endpoints inseguros |
| vulnerable-web | http://localhost:4001 | Painel administrativo e debug expostos |
| fake-login | http://localhost:4002 | Autenticação fraca e brute force |
| mixed-headers | http://localhost:4003 | Controles de segurança parciais |

Todos os dados e credenciais presentes nos alvos são fictícios. O `.env` é ignorado pelo Git.
