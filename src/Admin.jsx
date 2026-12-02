import React from "react";
import "./admin.css";
import useAdmin from "./admin/useAdmin.js";
import AuthScreen from "./admin/AuthScreen.jsx";
import AdminLayout from "./admin/AdminLayout.jsx";
import OverviewPanel from "./admin/OverviewPanel.jsx";
import ProfilePanel from "./admin/ProfilePanel.jsx";
import StoryPanel from "./admin/StoryPanel.jsx";
import ProjectsPanel from "./admin/ProjectsPanel.jsx";
import SkillsPanel from "./admin/SkillsPanel.jsx";
import SocialsPanel from "./admin/SocialsPanel.jsx";
import SettingsPanel from "./admin/SettingsPanel.jsx";

const panels = {
  overview: OverviewPanel,
  profile: ProfilePanel,
  story: StoryPanel,
  projects: ProjectsPanel,
  skills: SkillsPanel,
  socials: SocialsPanel,
  settings: SettingsPanel,
};

export default function Admin() {
  const admin = useAdmin();
  if (!admin.session?.admin) return <AuthScreen {...admin} />;

  const Panel = panels[admin.tab] || OverviewPanel;
  return (
    <AdminLayout {...admin}>
      {admin.data && <Panel {...admin} />}
    </AdminLayout>
  );
}
