import { api, healthcheck } from "./hydra-client";

async function main() {
  await healthcheck();
  const events = await api("/events?limit=50");
  const alerts = await api("/soc/alerts");
  const incidents = await api("/soc/incidents");
  const cases = await api("/soc/cases");
  const rules = await api("/detections");
  const labEvents = events.data.filter((item: any) => item.source === "hydra-lab");
  const labAlerts = alerts.data.filter((item: any) => item.source === "hydra-lab");
  const labIncidents = incidents.data.filter((item: any) => item.alerts?.some((alert: any) => alert.source === "hydra-lab"));
  const labCases = cases.data.filter((item: any) => item.title?.startsWith("LAB Investigation ·"));
  const enabledRules = rules.data.filter((item: any) => item.name.startsWith("LAB ·") && item.status === "enabled");
  const checks = [
    [enabledRules.length >= 3, `enabled lab rules: ${enabledRules.length}/3`],
    [labEvents.length >= 8, `ingested lab events: ${labEvents.length}/8`],
    [labAlerts.length >= 8, `generated lab alerts: ${labAlerts.length}/8`],
    [labIncidents.length >= 1, `correlated lab incidents: ${labIncidents.length}/1`],
    [labCases.length >= 1, `investigation cases: ${labCases.length}/1`],
  ] as const;
  checks.forEach(([passed, label]) => console.log(`${passed ? "PASS" : "FAIL"} · ${label}`));
  if (checks.some(([passed]) => !passed)) process.exitCode = 1;
}

main().catch((error) => { console.error(`Verification failed: ${error.message}`); process.exitCode = 1; });
