import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROLE_HOME } from "../../config/roles";
import Icon from "../../components/Icon";

export default function Unauthorized() {
  const { user } = useAuth();
  return (
    <div className="dl-empty">
      <span className="dl-empty-icon">
        <Icon name="lock" size={28} />
      </span>
      <h1>You don't have access to this page</h1>
      <p className="dl-muted">Your account doesn't have permission to view it.</p>
      <Link className="dl-link-btn" to={ROLE_HOME[user.role]}>
        Back to my dashboard
      </Link>
    </div>
  );
}
