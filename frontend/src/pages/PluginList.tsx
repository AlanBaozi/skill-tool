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
    navigate(`/skill?path=${encodeURIComponent(skill.filePath)}&name=${encodeURIComponent(skill.name)}`);
  };

  if (loading) return <div className="loading">Loading skills...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="plugin-list">
      <div className="list-header">
        <div className="stats">
          <span className="stat">{plugins.length} plugins</span>
          <span className="stat">{allSkills.length} skills</span>
        </div>
        <div className="controls">
          <input
            type="text"
            className="search-input"
            placeholder="Search skills..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
          <div className="view-toggle">
            <button
              className={viewMode === "card" ? "active" : ""}
              onClick={() => setViewMode("card")}
            >
              Cards
            </button>
            <button
              className={viewMode === "table" ? "active" : ""}
              onClick={() => setViewMode("table")}
            >
              Table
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
              <div className="plugin-title">
                <h2>{plugin.name}</h2>
                <span className="version">v{plugin.version}</span>
                <span className={`scope-badge scope-${plugin.scope}`}>
                  {plugin.scope}
                </span>
                <span className="marketplace-badge">{plugin.marketplace}</span>
              </div>
              <p className="plugin-desc">{plugin.description}</p>
              {plugin.author?.name && (
                <span className="author">by {plugin.author.name}</span>
              )}
            </div>

            {viewMode === "card" ? (
              <div className="skills-grid">
                {pluginSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="skill-card"
                    onClick={() => openSkill(skill)}
                  >
                    <div className="skill-card-header">
                      <span className={`type-badge type-${skill.type}`}>
                        {skill.type}
                      </span>
                      <h3>{skill.name}</h3>
                    </div>
                    <p className="skill-desc">
                      {skill.description || "No description"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <table className="skills-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Name</th>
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
                        <span className={`type-badge type-${skill.type}`}>
                          {skill.type}
                        </span>
                      </td>
                      <td className="skill-name">{skill.name}</td>
                      <td className="skill-desc-cell">
                        {skill.description || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}

      {filtered.length === 0 && (
        <div className="empty">No skills found matching "{filter}"</div>
      )}
    </div>
  );
}
