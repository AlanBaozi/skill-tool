import { readFileSync, readdirSync, existsSync, statSync } from "fs";
import { join, basename, dirname } from "path";
import matter from "gray-matter";
import {
  INSTALLED_PLUGINS_FILE,
  PLUGINS_CACHE_DIR,
} from "./config.js";
import type {
  InstalledPluginsFile,
  PluginInfo,
  PluginManifest,
  SkillInfo,
} from "./types.js";

function readJsonFile<T>(filePath: string): T | null {
  try {
    const content = readFileSync(filePath, "utf-8");
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

function findMarkdownFiles(dir: string, type: SkillInfo["type"]): SkillInfo[] {
  const results: SkillInfo[] = [];
  if (!existsSync(dir)) return results;

  const entries = readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findMarkdownFiles(fullPath, type));
    } else if (entry.name.endsWith(".md") && entry.name !== "README.md") {
      try {
        const raw = readFileSync(fullPath, "utf-8");
        const { data, content } = matter(raw);
        const name = data.name || basename(entry.name, ".md");
        const description = data.description || "";
        results.push({
          id: `${type}:${basename(dirname(fullPath))}/${basename(entry.name, ".md")}`,
          name,
          description,
          content: raw,
          filePath: fullPath,
          type,
        });
      } catch {
        // skip unreadable files
      }
    }
  }
  return results;
}

function loadPluginSkills(installPath: string): SkillInfo[] {
  const skills: SkillInfo[] = [];
  const skillsDir = join(installPath, "skills");
  const commandsDir = join(installPath, "commands");
  const agentsDir = join(installPath, "agents");

  skills.push(...findMarkdownFiles(skillsDir, "skill"));
  skills.push(...findMarkdownFiles(commandsDir, "command"));
  skills.push(...findMarkdownFiles(agentsDir, "agent"));

  return skills;
}

function loadPluginManifest(installPath: string): PluginManifest | null {
  const manifestPath = join(installPath, ".claude-plugin", "plugin.json");
  return readJsonFile<PluginManifest>(manifestPath);
}

export function loadAllPlugins(): PluginInfo[] {
  const installedData = readJsonFile<InstalledPluginsFile>(INSTALLED_PLUGINS_FILE);
  if (!installedData || !installedData.plugins) return [];

  const plugins: PluginInfo[] = [];

  for (const [pluginKey, entries] of Object.entries(installedData.plugins)) {
    const [pluginName, marketplace] = pluginKey.split("@");

    for (const entry of entries) {
      const manifest = loadPluginManifest(entry.installPath);
      const skills = loadPluginSkills(entry.installPath);

      plugins.push({
        id: `${pluginKey}:${entry.scope}:${entry.version}`,
        name: manifest?.name || pluginName,
        description: manifest?.description || "",
        version: entry.version,
        marketplace,
        scope: entry.scope,
        projectPath: entry.projectPath,
        installPath: entry.installPath,
        installedAt: entry.installedAt,
        lastUpdated: entry.lastUpdated,
        author: manifest?.author,
        homepage: manifest?.homepage,
        skills,
      });
    }
  }

  return plugins;
}

export function getSkillContent(filePath: string): string | null {
  try {
    if (!existsSync(filePath)) return null;
    return readFileSync(filePath, "utf-8");
  } catch {
    return null;
  }
}

export function updateSkillContent(filePath: string, content: string): boolean {
  try {
    if (!existsSync(filePath)) return false;
    const { writeFileSync } = require("fs");
    writeFileSync(filePath, content, "utf-8");
    return true;
  } catch {
    return false;
  }
}
