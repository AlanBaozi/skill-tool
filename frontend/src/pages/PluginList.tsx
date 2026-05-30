import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchPlugins } from "../api/client";
import type { PluginInfo, SkillInfo } from "../api/client";
import "./PluginList.css";

type ViewMode = "table" | "card";

export default function PluginList() {
  const [plugins, setPlugins] = useState<PluginInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [filter, setFilter] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetchPlugins()
      .then(setPlugins)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const allSkills = plugins.flatMap((p) =>
    p.skills.map((s) => ({ ...s, plugin: p }))
  );

  const filtered = allSkills.filter(
    (s) =>
      s.name.toLowerCase().includes(filter.toLowerCase()) ||
      s.description.toLowerCase().includes(filter.toLowerCase()) ||
      s.plugin.name.toLowerCase().includes(filter.toLowerCase())
  );

  const openSkill = (skill: SkillInfo) => {
    navigate(
      `/skill?path=${encodeURIComponent(skill.filePath)}&name=${encodeURIComponent(skill.name)}`
    );
  };

  if (loading) {
    return (
      <div className="list-loading">
        <div className="loading-pulse" />
        <span>Scanning installed skills...</span>
      </div>
    );
  }
  if (error) return <div className="list-error">Error: {error}</div>;

  return (
    <div className="plugin-list">
      {/* Stats & Controls */}
      <div className="list-header">
        <div className="stats-row">
          <div className="stat-chip">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" opacity="0.5">
              <path d="M1.75 0A1.75 1.75 0 000 1.75v12.5C0 15.216.784 16 1.75 16h12.5A1.75 1.75 0 0016 14.25V1.75A1.75 1.75 0 0014.25 0H1.75z"/>
            </svg>
            <span className="stat-number">{plugins.length}</span>
            <span className="stat-label">plugins</span>
          </div>
          <div className="stat-chip">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" opacity="0.5">
              <path d="M8.878.392a1.75 1.75 0 00-1.756 0l-5.25 3.045A1.75 1.75 0 001 5.07v5.86a1.75 1.75 0 00.872 1.515l5.25 3.045a1.75 1.75 0 001.756 0l5.25-3.045A1.75 1.75 0 0015 10.93V5.07a1.75 1.75 0 00-.872-1.515L8.878.392z"/>
            </svg>
            <span className="stat-number">{allSkills.length}</span>
            <span className="stat-label">skills</span>
          </div>
        </div>
        <div className="controls">
          <div className="search-wrapper">
            <svg className="search-icon" width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
              <path d="M10.68 11.74a6 6 0 01-7.922-8.982 6 6 0 018.982 7.922l3.04 3.04a.749.749 0 01-.326 1.275.749.749 0 01-.734-.215l-3.04-3.04zM11.5 7a4.499 4.499 0 10-8.997 0A4.499 4.499 0 0011.5 7z"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search skills by name or description..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            {filter && (
              <button className="search-clear" onClick={() => setFilter("")}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"/>
                </svg>
              </button>
            )}
          </div>
          <div className="view-toggle">
            <button
              className={viewMode === "card" ? "active" : ""}
              onClick={() => setViewMode("card")}
              title="Card view"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M1.75 2h4.5C6.664 2 7 2.336 7 2.75v4.5A.75.75 0 016.25 8h-4.5A.75.75 0 011 7.25v-4.5C1 2.336 1.336 2 1.75 2zm6 0h4.5c.414 0 .75.336.75.75v4.5a.75.75 0 01-.75.75h-4.5A.75.75 0 017 7.25v-4.5C7 2.336 7.336 2 7.75 2zm-6 6h4.5c.414 0 .75.336.75.75v4.5a.75.75 0 01-.75.75h-4.5a.75.75 0 01-.75-.75v-4.5c0-.414.336-.75.75-.75zm6 0h4.5c.414 0 .75.336.75.75v4.5a.75.75 0 01-.75.75h-4.5A.75.75 0 017 13.25v-4.5c0-.414.336-.75.75-.75z"/>
              </svg>
            </button>
            <button
              className={viewMode === "table" ? "active" : ""}
              onClick={() => setViewMode("table")}
              title="Table view"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M2 3.75C2 2.784 2.784 2 3.75 2h8.5c.966 0 1.75.784 1.75 1.75v8.5A1.75 1.75 0 0112.25 14h-8.5A1.75 1.75 0 012 12.25v-8.5zM3.5 7v2.5h3.5V7h-3.5zm0 4v1.25c0 .138.112.25.25.25H7v-1.5H3.5zM7 5.5V3.5H3.75a.25.25 0 00-.25.25V5.5H7zm1.5 0h4V3.75a.25.25 0 00-.25-.25H8.5V5.5zm0 1.5v2.5h4V7h-4zm0 4v1.5h3.75a.25.25 0 00.25-.25V11h-4z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Plugin sections */}
      {plugins.map((plugin) => {
        const pluginSkills = filtered.filter((s) => s.plugin.id === plugin.id);
        if (pluginSkills.length === 0) return null;

        return (
          <section key={plugin.id} className="plugin-section">
            <div className="plugin-header">
              <div className="plugin-title-row">
                <div className="plugin-icon">
                  {plugin.name.charAt(0).toUpperCase()}
                </div>
                <div className="plugin-title-text">
                  <div className="plugin-name-line">
                    <h2>{plugin.name}</h2>
                    <span className="version-tag">v{plugin.version}</span>
                    <span className={`scope-tag scope-${plugin.scope}`}>
                      {plugin.scope}
                    </span>
                    <span className="marketplace-tag">{plugin.marketplace}</span>
                  </div>
                  <p className="plugin-desc">{plugin.description}</p>
                </div>
              </div>
              {plugin.author?.name && (
                <span className="plugin-author">by {plugin.author.name}</span>
              )}
            </div>

            {viewMode === "card" ? (
              <div className="skills-grid">
                {pluginSkills.map((skill) => (
                  <article
                    key={skill.id}
                    className="skill-card"
                    onClick={() => openSkill(skill)}
                  >
                    <div className="card-top">
                      <span className={`type-tag type-${skill.type}`}>
                        {skill.type}
                      </span>
                    </div>
                    <h3 className="card-name">{skill.name}</h3>
                    <p className="card-desc">
                      {skill.description || "No description available"}
                    </p>
                    <div className="card-footer">
                      <span className="card-arrow">View details →</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="skills-table">
                  <thead>
                    <tr>
                      <th style={{ width: "70px" }}>Type</th>
                      <th style={{ width: "180px" }}>Name</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pluginSkills.map((skill) => (
                      <tr
                        key={skill.id}
                        className="skill-row"
                        onClick={() => openSkill(skill)}
                      >
                        <td>
                          <span className={`type-tag type-${skill.type}`}>
                            {skill.type}
                          </span>
                        </td>
                        <td className="cell-name">{skill.name}</td>
                        <td className="cell-desc">
                          {skill.description || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="empty-state">
          <svg width="40" height="40" viewBox="0 0 16 16" fill="currentColor" opacity="0.2">
            <path d="M10.68 11.74a6 6 0 01-7.922-8.982 6 6 0 018.982 7.922l3.04 3.04a.749.749 0 01-.326 1.275.749.749 0 01-.734-.215l-3.04-3.04zM11.5 7a4.499 4.499 0 10-8.997 0A4.499 4.499 0 0011.5 7z"/>
          </svg>
          <p>No skills found matching "<strong>{filter}</strong>"</p>
          <button className="btn-ghost" onClick={() => setFilter("")}>
            Clear search
          </button>
        </div>
      )}
    </div>
  );
}
