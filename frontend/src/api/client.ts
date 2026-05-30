const API_BASE = "/api";

export interface SkillInfo {
  id: string;
  name: string;
  description: string;
  content: string;
  filePath: string;
  type: "skill" | "command" | "agent";
}

export interface PluginInfo {
  id: string;
  name: string;
  description: string;
  version: string;
  marketplace: string;
  scope: string;
  projectPath?: string;
  installPath: string;
  installedAt: string;
  lastUpdated: string;
  author?: { name?: string; email?: string; url?: string };
  homepage?: string;
  skills: SkillInfo[];
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

export async function fetchPlugins(): Promise<PluginInfo[]> {
  const res = await fetch(`${API_BASE}/plugins`);
  const json: ApiResponse<PluginInfo[]> = await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

export async function fetchSkillContent(
  filePath: string
): Promise<{ content: string; filePath: string }> {
  const res = await fetch(
    `${API_BASE}/skill/content?path=${encodeURIComponent(filePath)}`
  );
  const json: ApiResponse<{ content: string; filePath: string }> =
    await res.json();
  if (!json.success) throw new Error(json.error);
  return json.data;
}

export async function updateSkillContent(
  filePath: string,
  content: string
): Promise<void> {
  const res = await fetch(`${API_BASE}/skill/content`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filePath, content }),
  });
  const json: ApiResponse<null> = await res.json();
  if (!json.success) throw new Error(json.error);
}

export async function deleteSkill(filePath: string): Promise<void> {
  const res = await fetch(
    `${API_BASE}/skill?path=${encodeURIComponent(filePath)}`,
    { method: "DELETE" }
  );
  const json: ApiResponse<null> = await res.json();
  if (!json.success) throw new Error(json.error);
}
