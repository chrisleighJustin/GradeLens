import { useState } from "react";
import { User, Shield, CheckCircle2, Key } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { changePasswordRequest } from "../../api/auth";
import { displayName } from "../../utils/user";
import ProfileForm from "./ProfileForm";
import "./Profile.css";

function initialsOf(user) {
  return `${user.firstName?.[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase();
}

function formatMonthYear(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [formData, setFormData] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
  });

  const [pw, setPw] = useState({
    currentPassword: "",
    newPassword: "",
    confirm: "",
  });
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [showPwModal, setShowPwModal] = useState(false);

  function flash(message) {
    setSaveStatus(message);
    setTimeout(() => setSaveStatus(""), 3000);
  }

  function handleInputChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function cancelEdit() {
    setIsEditing(false);
    setError("");
    setFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
    });
  }

  async function handleSave(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await updateProfile({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
      });
      setIsEditing(false);
      flash("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handlePassword(e) {
    e.preventDefault();
    setPwError("");
    if (pw.newPassword.length < 8) {
      return setPwError("New password must be at least 8 characters.");
    }
    if (pw.newPassword !== pw.confirm) {
      return setPwError("New passwords do not match.");
    }
    setPwSaving(true);
    try {
      await changePasswordRequest({
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setShowPwModal(true);
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        <div className="profile-page-header">
          <div>
            <h1 className="page-title">Account Settings</h1>
            <p className="page-subtitle">
              Manage your personal information and password.
            </p>
          </div>
          {saveStatus && (
            <div className="status-banner">
              <CheckCircle2 className="icon-sm" />
              <span>{saveStatus}</span>
            </div>
          )}
        </div>

        <div className="profile-card">
          <div className="profile-card-left">
            <div className="avatar-wrapper">
              <div className="avatar-circle">{initialsOf(user)}</div>
            </div>
            <div className="profile-info">
              <div className="profile-name-row">
                <h2>{displayName(user)}</h2>
                <span className="role-badge">{user.role}</span>
              </div>
              <p className="dept-text">{user.email}</p>
              <div className="meta-row">
                <span>Member since {formatMonthYear(user.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="profile-card-right">
            {activeTab === "overview" &&
              (!isEditing ? (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="edit-button"
                >
                  Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="cancel-button"
                >
                  Cancel
                </button>
              ))}
          </div>
        </div>

        <div className="tab-nav-container">
          <nav className="tab-nav">
            {[
              { id: "overview", label: "Overview & Details", icon: User },
              { id: "security", label: "Security & Access", icon: Key },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-item ${activeTab === tab.id ? "active" : ""}`}
                >
                  <Icon className="icon-sm" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {activeTab === "overview" && (
          <div className="content-grid">
            <div className="grid-main">
              <ProfileForm
                formData={{ ...formData, role: user.role }}
                isEditing={isEditing}
                saving={saving}
                error={error}
                handleInputChange={handleInputChange}
                handleSave={handleSave}
              />
            </div>
            <div className="grid-sidebar">
              <div className="sidebar-card">
                <h3 className="section-title">Access</h3>
                <div className="stat-row">
                  <span className="stat-label">
                    <Shield className="icon-sm" /> Assigned Role
                  </span>
                  <span className="role-badge">{user.role}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div className="sidebar-card">
            <h3 className="section-title">Change password</h3>
            <form onSubmit={handlePassword} className="profile-form">
              <div className="form-group full-width">
                <label htmlFor="currentPassword">Current password</label>
                <input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  value={pw.currentPassword}
                  onChange={(e) =>
                    setPw({ ...pw, currentPassword: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword">New password</label>
                <input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  value={pw.newPassword}
                  onChange={(e) =>
                    setPw({ ...pw, newPassword: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="confirm">Confirm new password</label>
                <input
                  id="confirm"
                  type="password"
                  autoComplete="new-password"
                  value={pw.confirm}
                  onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                  required
                />
              </div>
              {pwError && (
                <div
                  className="form-group full-width"
                  role="alert"
                  style={{ color: "#b42318" }}
                >
                  {pwError}
                </div>
              )}
              <div className="form-actions">
                <button
                  type="submit"
                  className="save-button"
                  disabled={pwSaving}
                >
                  {pwSaving ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {showPwModal && (
        <div
          className="pw-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pw-modal-title"
          onClick={() => setShowPwModal(false)}
        >
          <div
            className="pw-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="pw-modal-icon">
              <CheckCircle2 size={28} />
            </div>
            <h3 id="pw-modal-title" className="pw-modal-title">
              Password Changed
            </h3>
            <p className="pw-modal-text">
              Your password has been updated successfully. Use your new
              password the next time you sign in.
            </p>
            <button
              type="button"
              className="save-button pw-modal-btn"
              onClick={() => setShowPwModal(false)}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}