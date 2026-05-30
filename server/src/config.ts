import { homedir } from "os";
import { join } from "path";

export const CLAUDE_DIR = join(homedir(), ".claude");
export const PLUGINS_DIR = join(CLAUDE_DIR, "plugins");
export const INSTALLED_PLUGINS_FILE = join(PLUGINS_DIR, "installed_plugins.json");
export const PLUGINS_CACHE_DIR = join(PLUGINS_DIR, "cache");
export const BACKUPS_DIR = join(CLAUDE_DIR, "backups");
export const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3456;
