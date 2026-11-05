import { useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { findNavItem } from "../../config/navigation";
import { PageHeader, Panel } from "../../components/dashboard/parts";

// Placeholder for sidebar pages that haven't been built yet.
export default function ComingSoon() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const title = findNavItem(user.role, pathname)?.label ?? "Page";

  return (
    <>
      <PageHeader title={title} />
      <Panel title="Coming soon">
        <p className="dl-muted">This page hasn't been built yet.</p>
      </Panel>
    </>
  );
}
