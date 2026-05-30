import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  fetchSkillContent,
  updateSkillContent,
  deleteSkill,
} from "../api/client";
import "../styles/markdown.css";
import "./SkillDetail.css";

interface FrontMatter {
  name?: string;
  description?: string;
  "allowed-tools"?: string;
  license?: string;
  [key: string]: string | undefined;
}

function parseFrontMatter(raw: string): { meta: FrontMatter; body: string } {
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };

  const meta: FrontMatter = {};
  const lines = match[1].split("\n");
  for (const line of lines) {
    const idx = line.indexOf(":");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    meta[key] = value;
  }
  return { meta, body: match[2] };
}

export default function SkillDetail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const filePath = searchParams.get("path") || "";
  const skillName = searchParams.get("name") || "Skill";

  const [content, setContent] = useState("");
  const [editContent, setEditContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!filePath) return;
    fetchSkillContent(filePath)
      .then((data) => {
        setContent(data.content);
        setEditContent(data.content);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [filePath]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSkillContent(filePath, editContent);
      setContent(editContent);
      setEditing(false);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${skillName}"? A backup will be created.`)) return;
    try {
      await deleteSkill(filePath);
      navigate("/");
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner" />
        <span>Loading skill...</span>
      </div>
    );
  }
  if (error) return <div className="error-state">Error: {error}</div>;

  const { meta, body } = parseFrontMatter(content);
  const displayName = meta.name || skillName;
  const description = meta.description || "";
  const allowedTools = meta["allowed-tools"];
  const metaEntries = Object.entries(meta).filter(
    ([k]) => !["name", "description", "allowed-tools"].includes(k)
  );

  return (
    <div className="skill-detail">
      <div className="detail-nav">
        <button className="btn-back" onClick={() => navigate("/")}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to Skills
        </button>
        <div className="detail-actions">
          {editing ? (
            <>
              <button className="btn-outline" onClick={() => { setEditing(false); setEditContent(content); }}>
                Cancel
              </button>
              <button className="btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <>
              <button className="btn-edit" onClick={() => setEditing(true)}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M11.5 1.5L14.5 4.5L5 14H2V11L11.5 1.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                </svg>
                Edit
              </button>
              <button className="btn-danger" onClick={handleDelete}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <path d="M2 4H14M5 4V2H11V4M6 7V12M10 7V12M3 4L4 14H12L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div className="detail-hero">
        <div className="hero-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="hero-text">
          <h1>{displayName}</h1>
          {description && <p className="hero-desc">{description}</p>}
        </div>
      </div>

      {(allowedTools || metaEntries.length > 0) && (
        <div className="meta-panel">
          <div className="meta-title">Metadata</div>
          <div className="meta-grid">
            {allowedTools && (
              <div className="meta-item meta-tools">
                <span className="meta-label">Allowed Tools</span>
                <div className="tools-list">
                  {allowedTools.split(",").map((tool, i) => (
                    <span key={i} className="tool-chip">{tool.trim()}</span>
                  ))}
                </div>
              </div>
            )}
            {metaEntries.map(([key, value]) => (
              <div key={key} className="meta-item">
                <span className="meta-label">{key}</span>
                <span className="meta-value">{value}</span>
              </div>
            ))}
          </div>
          <div className="meta-path">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M2 4L8 2L14 4V10L8 14L2 10V4Z" stroke="currentColor" strokeWidth="1.2"/>
            </svg>
            {filePath}
          </div>
        </div>
      )}

      {editing ? (
        <div className="editor-wrapper">
          <div className="editor-toolbar">
            <span className="editor-label">Editing Raw Markdown</span>
            <span className="editor-hint">Includes frontmatter (---) section</span>
          </div>
          <textarea
            className="skill-editor"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="content-wrapper">
          <div className="markdown-body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
