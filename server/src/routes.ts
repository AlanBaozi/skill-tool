import { Router, Request, Response } from "express";
import { writeFileSync, existsSync, mkdirSync, unlinkSync, copyFileSync } from "fs";
import { join, dirname } from "path";
import { loadAllPlugins, getSkillContent } from "./scanner.js";
import { BACKUPS_DIR } from "./config.js";

const router = Router();

router.get("/plugins", (_req: Request, res: Response) => {
  try {
    const plugins = loadAllPlugins();
    res.json({ success: true, data: plugins });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.get("/skill/content", (req: Request, res: Response) => {
  const filePath = req.query.path as string;
  if (!filePath) {
    res.status(400).json({ success: false, error: "path query param required" });
    return;
  }
  const content = getSkillContent(filePath);
  if (content === null) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }
  res.json({ success: true, data: { content, filePath } });
});

router.put("/skill/content", (req: Request, res: Response) => {
  const { filePath, content } = req.body;
  if (!filePath || typeof content !== "string") {
    res.status(400).json({ success: false, error: "filePath and content required" });
    return;
  }
  if (!existsSync(filePath)) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }

  // backup before edit
  try {
    if (!existsSync(BACKUPS_DIR)) mkdirSync(BACKUPS_DIR, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupName = `${filePath.replace(/\//g, "_")}_${timestamp}.bak`;
    copyFileSync(filePath, join(BACKUPS_DIR, backupName));
  } catch {
    // non-fatal if backup fails
  }

  try {
    writeFileSync(filePath, content, "utf-8");
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

router.delete("/skill", (req: Request, res: Response) => {
  const filePath = req.query.path as string;
  if (!filePath) {
    res.status(400).json({ success: false, error: "path query param required" });
    return;
  }
  if (!existsSync(filePath)) {
    res.status(404).json({ success: false, error: "File not found" });
    return;
  }

  // backup before delete
  try {
    if (!existsSync(BACKUPS_DIR)) mkdirSync(BACKUPS_DIR, { recursive: true });
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const backupName = `${filePath.replace(/\//g, "_")}_${timestamp}.deleted.bak`;
    copyFileSync(filePath, join(BACKUPS_DIR, backupName));
  } catch {
    // non-fatal
  }

  try {
    unlinkSync(filePath);
    res.json({ success: true });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

export default router;
