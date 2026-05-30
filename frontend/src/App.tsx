import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import PluginList from "./pages/PluginList";
import SkillDetail from "./pages/SkillDetail";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<PluginList />} />
        <Route path="/skill" element={<SkillDetail />} />
      </Route>
    </Routes>
  );
}
