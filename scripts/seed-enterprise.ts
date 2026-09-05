import { api, healthcheck } from "./hydra-client";

const rules = [
  {
    name: "LAB · Password spraying", description: "Repeated authentication failures from one source", severity: "high",
    conditions: { all: [{ field: "category", operator: "equals", value: "authentication" }, { field: "action", operator: "equals", value: "login_failed" }] },
    dataSources: ["hydra-lab"], mitreTechniques: ["T1110.003"], tags: ["lab", "credential-access"],
  },
  {
    name: "LAB · Privilege escalation", description: "Suspicious privileged command execution", severity: "critical",
    conditions: { all: [{ field: "category", operator: "equals", value: "privilege_escalation" }, { field: "action", operator: "equals", value: "sudo_success" }] },
    dataSources: ["hydra-lab"], mitreTechniques: ["T1548.003"], tags: ["lab", "privilege-escalation"],
  },
  {
    name: "LAB · Data exfiltration", description: "Large outbound transfer to an untrusted destination", severity: "critical",
    conditions: { all: [{ field: "category", operator: "equals", value: "exfiltration" }, { field: "action", operator: "equals", value: "large_upload" }] },
    dataSources: ["hydra-lab"], mitreTechniques: ["T1041"], tags: ["lab", "exfiltration"],
  },
] as const;

async function main() {
  await healthcheck();
  const existing = (await api("/detections")).data as Array<{ id: string; name: string; status: string }>;
  for (const definition of rules) {
    let rule = existing.find((item) => item.name === definition.name);
    if (!rule) {
      rule = (await api("/detections", { method: "POST", body: JSON.stringify({ ...definition, status: "testing" }) })).data;
      console.log(`[created] ${definition.name}`);
    }
    if (rule!.status !== "enabled") {
      await api(`/detections/${rule!.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "enabled" }) });
      console.log(`[enabled] ${definition.name}`);
    }
  }

  const correlations = (await api("/correlations")).data as Array<{ id: string; name: string; status: string; groupBy: string }>;
  const legacy = correlations.find((item) => item.name === "LAB · Authentication burst" && item.groupBy === "user.name");
  if (legacy?.status === "enabled") {
    await api(`/correlations/${legacy.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "disabled" }) });
    console.log("[disabled] legacy authentication correlation");
  }
  if (!correlations.some((item) => item.name === "LAB · Authentication burst v2")) {
    await api("/correlations", { method: "POST", body: JSON.stringify({
      name: "LAB · Authentication burst v2", description: "Correlates repeated password-spraying alerts",
      windowMinutes: 10, threshold: 5, groupBy: "entities.user.name", severities: ["high"], outputSeverity: "critical",
      mitreTechniques: ["T1110.003"], status: "enabled",
    }) });
    console.log("[created] LAB · Authentication burst v2");
  }
}

main().catch((error) => { console.error(`Seed failed: ${error.message}`); process.exitCode = 1; });
