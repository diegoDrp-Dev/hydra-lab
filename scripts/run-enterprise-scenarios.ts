import { api, ingest } from "./hydra-client";

const runId = `lab-${Date.now()}`;
const base = { source: "hydra-lab", sourceType: "hydra-lab", host: { id: "lab-workstation-01", name: "LAB-WKS-01" } };

async function main() {
  console.log(`HYDRA-LAB enterprise run: ${runId}`);
  for (let attempt = 1; attempt <= 6; attempt++) {
    const result = await ingest({ ...base, category: "authentication", action: "login_failed", outcome: "failure", severity: "medium",
      user: { id: "lab-admin", name: "administrator" }, network: { sourceIp: "198.51.100.77", destinationIp: "192.0.2.10", destinationPort: 443 },
      rawEvent: { runId, scenario: "password-spraying", attempt }, metadata: { lab: true, mitre: "T1110.003" } });
    console.log(`[${attempt}/6] authentication event · matches=${result.data.matches.length}`);
  }
  const escalation = await ingest({ ...base, category: "privilege_escalation", action: "sudo_success", outcome: "success", severity: "critical",
    user: { id: "lab-user", name: "service-account" }, process: { name: "sudo", commandLine: "sudo /usr/bin/id" },
    rawEvent: { runId, scenario: "privilege-escalation" }, metadata: { lab: true, mitre: "T1548.003" } });
  console.log(`[critical] privilege escalation · matches=${escalation.data.matches.length}`);
  const exfiltration = await ingest({ ...base, category: "exfiltration", action: "large_upload", outcome: "success", severity: "critical",
    network: { sourceIp: "192.0.2.10", destinationIp: "203.0.113.66", destinationPort: 443, bytesSent: 524288000 },
    rawEvent: { runId, scenario: "data-exfiltration", bytes: 524288000 }, metadata: { lab: true, mitre: "T1041" } });
  console.log(`[critical] data exfiltration · matches=${exfiltration.data.matches.length}`);
  const alerts = (await api("/soc/alerts")).data as Array<{ id: string; match?: { event?: { rawEvent?: { runId?: string } } } }>;
  const runAlertIds = alerts.filter((alert) => alert.match?.event?.rawEvent?.runId === runId).map((alert) => alert.id);
  const createdCase = await api("/soc/cases", { method: "POST", body: JSON.stringify({
    title: `LAB Investigation · ${runId}`,
    description: "Automated investigation case generated from deterministic HYDRA-LAB telemetry.",
    priority: "critical", alertIds: runAlertIds,
  }) });
  console.log(`[case] investigation created · alerts=${createdCase.data.alerts.length}`);
  console.log("Scenarios delivered. Open http://localhost:5173 to investigate alerts and incidents.");
}

main().catch((error) => { console.error(`Scenario failed: ${error.message}`); process.exitCode = 1; });
