import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchPlugins } from "../api/client";
import type { PluginInfo, SkillInfo } from "../api/client";
import "./PluginList.css";

type ViewMode = "table" | "card";

const TYPE_ICONS: Record<string, string> = {
  skill: "S",
  command: "C",
  agent: "A",
};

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
      <div className="loading-state">
        <div className="loading-spinner" />
        <span>Scanning installed skills...</span>
      </div>
    );
  }
  if (error) return <div className="error-state">Error: {error}</div>;

  return (
    <div className="plugin-list">
      <div className="list-toolbar">
        <div className="toolbar-left">
          <div className="stat-chips">
            <span className="stat-chip">
              <span className="stat-num">{plugins.length}</span> plugins
            </span>
            <span className="stat-chip">
              <span className="stat-num">{allSkills.length}</span> skills
            </span>
          </div>
        </div>
        <div className="toolbar-right">
          <div className="search-box">
            <svg className="search-icon" width="14" height="14" viewBox="0 0 16 16" fill="none">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, description or plugin..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            {filter && (
              <button className="search-clear" onClick={() => setFilter("")}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4L12 12M4 12L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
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
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                <rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/>
              </svg>
            </button>
            <button
              className={viewMode === "table" ? "active" : ""}
              onClick={() => setViewMode("table")}
              title="Table view"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M2 4H14M2 8H14M2 12H14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {plugins.map((plugin) => {
        const pluginSkills = filtered.filter((s) => s.plugin.id === plugin.id);
        if (pluginSkills.length === 0) return null;

        return (
          <div key={plugin.id} className="plugin-section">
            <div className="plugin-header">
              <div className="plugin-info">
                <div className="plugin-name-row">
                  <h2>{plugin.name}</h2>
                  <span className="version-tag">v{plugin.version}</span>
                </div>
                <p className="plugin-desc">{plugin.description}</p>
              </div>
              <div className="plugin-badges">
                <span className={`badge badge-scope scope-${plugin.scope}`}>
                  {plugin.scope}
                </span>
                <span className="badge badge-market">{plugin.marketplace}</span>
                {plugin.author?.name && (
                  <span className="badge badge-author">{plugin.author.name}</span>
                )}
              </div>
            </div>

            {viewMode === "card" ? (
              <div className="skills-grid">
                {pluginSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="skill-card"
                    onClick={() => openSkill(skill)}
                  >
                    <div className="card-accent" />
                    <div className="card-top">
                      <div className={`card-type-icon type-${skill.type}`}>
                        {TYPE_ICONS[skill.type]}
                      </div>
                      <span className={`card-type-label type-${skill.type}`}>
                        {skill.type}
                      </span>
                    </div>
                    <h3 className="card-name">{skill.name}</h3>
                    <p className="card-desc">
                      {skill.description || "No description available"}
                    </p>
                    <div className="card-footer">
                      <span className="card-action">View details</span>
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                        <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="skills-table">
                  <thead>
                    <tr>
                      <th className="th-type">Type</th>
                      <th className="th-name">Name</th>
                      <th className="th-desc">Description</th>
                      <th className="th-action"></th>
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
                          <span className={`table-type type-${skill.type}`}>
                            {skill.type}
                          </span>
                        </td>
                        <td className="td-name">{skill.name}</td>
                        <td className="td-desc">
                          {skill.description || "—"}
                        </td>
                        <td className="td-action">
                          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <path d="M6 4L10 8L6 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div className="empty-state">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" opacity="0.3">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M16 16L20 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <p>No skills found matching "<strong>{filter}</strong>"</p>
          <button className="btn-outline" onClick={() => setFilter("")}>Clear search</button>
        </div>
      )}
    </div>
  );
}
