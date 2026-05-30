export interface PluginManifest {
  name: string;
  description: string;
  version: string;
  author?: {
    name?: string;
    email?: string;
    url?: string;
  };
  homepage?: string;
  repository?: string;
  license?: string;
  keywords?: string[];
}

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

export interface InstalledPluginEntry {
  scope: string;
  projectPath?: string;
  installPath: string;
  version: string;
  installedAt: string;
  lastUpdated: string;
  gitCommitSha: string;
}

export interface InstalledPluginsFile {
  version: number;
  plugins: Record<string, InstalledPluginEntry[]>;
}
