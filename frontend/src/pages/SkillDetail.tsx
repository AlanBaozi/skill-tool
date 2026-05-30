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

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="skill-detail">
      <div className="detail-header">
        <button className="btn-outline" onClick={() => navigate("/")}>
          ← Back
        </button>
        <h1>{skillName}</h1>
        <div className="detail-actions">
          {editing ? (
            <>
              <button className="btn-outline" onClick={() => setEditing(false)}>
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </>
          ) : (
            <>
              <button className="btn-outline" onClick={() => setEditing(true)}>
                Edit
              </button>
              <button className="btn-danger" onClick={handleDelete}>
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      <div className="file-path">{filePath}</div>

      {editing ? (
        <div className="editor-container">
          <textarea
            className="skill-editor"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            spellCheck={false}
          />
        </div>
      ) : (
        <div className="markdown-body skill-content">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
