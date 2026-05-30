import { useEffect, useState, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import {
  fetchSkillContent,
  updateSkillContent,
  deleteSkill,
} from "../api/client";

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const yamlBlock = match[1];
  const body = match[2];
  const data: Record<string, unknown> = {};
  for (const line of yamlBlock.split("\n")) {
    const colonIdx = line.indexOf(":");
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    let value: string = line.slice(colonIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key) data[key] = value;
  }
  return { data, body };
}
import "./SkillDetail.css";

interface FrontmatterData {
  name?: string;
  description?: string;
  [key: string]: unknown;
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

  const parsed = useMemo(() => {
    try {
      const { data, body } = parseFrontmatter(content);
      return { frontmatter: data as FrontmatterData, body };
    } catch {
      return { frontmatter: {} as FrontmatterData, body: content };
    }
  }, [content]);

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
    if (
      !confirm(
        `Are you sure you want to delete "${skillName}"?\nA backup will be created before deletion.`
      )
    )
      return;
    try {
      await deleteSkill(filePath);
      navigate("/");
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (loading) {
    return (
      <div className="detail-loading">
        <div className="loading-spinner" />
        <span>Loading skill...</span>
      </div>
    );
  }
  if (error) return <div className="detail-error">Error: {error}</div>;

  const metaEntries = Object.entries(parsed.frontmatter).filter(
    ([key]) => key !== "name" && key !== "description"
  );

  return (
    <div className="skill-detail">
      <div className="detail-topbar">
        <button className="btn-ghost back-btn" onClick={() => navigate("/")}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M7.78 12.53a.75.75 0 01-1.06 0L3.22 9.03a.75.75 0 010-1.06l3.5-3.5a.75.75 0 111.06 1.06L5.56 7.75h6.69a.75.75 0 010 1.5H5.56l2.22 2.22a.75.75 0 010 1.06z"/>
          </svg>
          Back to list
        </button>
        <div className="detail-actions">
          {editing ? (
            <>
              <button
                className="btn-outline"
                onClick={() => {
                  setEditContent(content);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <>
              <button className="btn-outline" onClick={() => setEditing(true)}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M11.013 1.427a1.75 1.75 0 012.474 0l1.086 1.086a1.75 1.75 0 010 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 01-.927-.928l.929-3.25a1.75 1.75 0 01.445-.758l8.61-8.61zm1.414 1.06a.25.25 0 00-.354 0L3.463 11.098a.25.25 0 00-.064.108l-.631 2.208 2.208-.63a.25.25 0 00.108-.064l8.61-8.61a.25.25 0 000-.354l-1.086-1.086z"/>
                </svg>
                Edit
              </button>
              <button className="btn-danger" onClick={handleDelete}>
                <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M6.5 1.75a.25.25 0 01.25-.25h2.5a.25.25 0 01.25.25V3h-3V1.75zm4.5 0V3h2.25a.75.75 0 010 1.5H2.75a.75.75 0 010-1.5H5V1.75C5 .784 5.784 0 6.75 0h2.5C10.216 0 11 .784 11 1.75zM4.496 6.675a.75.75 0 10-1.492.15l.66 6.6A1.75 1.75 0 005.405 15h5.19a1.75 1.75 0 001.741-1.575l.66-6.6a.75.75 0 00-1.492-.15l-.66 6.6a.25.25 0 01-.249.225h-5.19a.25.25 0 01-.249-.225l-.66-6.6z"/>
                </svg>
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Skill metadata hero */}
      <div className="skill-hero">
        <div className="hero-main">
          <h1 className="hero-title">{parsed.frontmatter.name || skillName}</h1>
          {parsed.frontmatter.description && (
            <p className="hero-description">{parsed.frontmatter.description}</p>
          )}
        </div>
        <div className="hero-meta">
          <div className="meta-item">
            <span className="meta-label">File</span>
            <span className="meta-value mono">{filePath.split("/").slice(-2).join("/")}</span>
          </div>
          {metaEntries.map(([key, value]) => (
            <div className="meta-item" key={key}>
              <span className="meta-label">{key.replace(/[-_]/g, " ")}</span>
              <span className="meta-value">
                {typeof value === "string"
                  ? value.length > 80
                    ? value.slice(0, 80) + "..."
                    : value
                  : JSON.stringify(value)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Content area */}
      {editing ? (
        <div className="editor-wrapper">
          <div className="editor-toolbar">
            <span className="editor-label">Editing raw markdown</span>
            <span className="editor-hint">Changes will be backed up before saving</span>
          </div>
          <textarea
            className="skill-editor"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="skill-content-wrapper">
          <div className="markdown-body">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {parsed.body}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
