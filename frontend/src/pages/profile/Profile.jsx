import { useState } from "react";
import {
  User,
  Shield,
  CheckCircle2,
  Clock,
  FileText,
  Award,
  Camera,
  Key,
} from "lucide-react";
import ProfileForm from "../../components/profile/ProfileForm";
import "./Profile.css";

export default function Profile() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isEditing, setIsEditing] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const [profile, setProfile] = useState({
    fullName: "Vince Cyrus Roma",
    email: "vince.roma@example.edu.ph",
    role: "Evaluator / Instructor",
    department: "College of Computer Studies",
    institutionId: "CCS-2026-8941",
    bio: "Focusing on database systems, full-stack application development, and web technology evaluations.",
    joinedDate: "September 2026",
    avatarUrl: null,
  });

  const [formData, setFormData] = useState({ ...profile });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    setProfile({ ...formData });
    setIsEditing(false);
    setSaveStatus("Profile updated successfully.");
    setTimeout(() => setSaveStatus(""), 3000);
  };

  return (
    <div className="profile-container">
      <div className="profile-wrapper">
        {/* Header */}
        <div className="profile-page-header">
          <div>
            <h1 className="page-title">Account Settings</h1>
            <p className="page-subtitle">
              Manage your identity, academic credentials, and system
              preferences.
            </p>
          </div>
          {saveStatus && (
            <div className="status-banner">
              <CheckCircle2 className="icon-sm" />
              <span>{saveStatus}</span>
            </div>
          )}
        </div>

        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-card-left">
            <div className="avatar-wrapper">
              <div className="avatar-circle">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="Avatar"
                    className="avatar-img"
                  />
                ) : (
                  profile.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                )}
              </div>
              <button
                type="button"
                className="avatar-edit-btn"
                title="Change Photo"
              >
                <Camera className="icon-xs" />
              </button>
            </div>
            <div className="profile-info">
              <div className="profile-name-row">
                <h2>{profile.fullName}</h2>
                <span className="role-badge">{profile.role}</span>
              </div>
              <p className="dept-text">{profile.department}</p>
              <div className="meta-row">
                <span>
                  ID: <strong>{profile.institutionId}</strong>
                </span>
                <span>•</span>
                <span>Member since {profile.joinedDate}</span>
              </div>
            </div>
          </div>

          <div className="profile-card-right">
            {!isEditing ? (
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
                onClick={() => {
                  setIsEditing(false);
                  setFormData({ ...profile });
                }}
                className="cancel-button"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="tab-nav-container">
          <nav className="tab-nav">
            {[
              { id: "overview", label: "Overview & Details", icon: User },
              { id: "activity", label: "Activity & History", icon: Clock },
              { id: "security", label: "Security & Access", icon: Key },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab-item ${active ? "active" : ""}`}
                >
                  <Icon className="icon-sm" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        {activeTab === "overview" && (
          <div className="content-grid">
            <div className="grid-main">
              <ProfileForm
                formData={formData}
                isEditing={isEditing}
                handleInputChange={handleInputChange}
                handleSave={handleSave}
              />
            </div>

            <div className="grid-sidebar">
              <div className="sidebar-card">
                <h3 className="section-title">Evaluation Overview</h3>
                <div className="stats-list">
                  <div className="stat-row">
                    <span className="stat-label">
                      <FileText className="icon-sm" /> Rubrics Created
                    </span>
                    <span className="stat-val">14</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">
                      <Award className="icon-sm" /> Submissions Graded
                    </span>
                    <span className="stat-val">128</span>
                  </div>
                  <div className="stat-row">
                    <span className="stat-label">
                      <Shield className="icon-sm" /> Assigned Role
                    </span>
                    <span className="role-badge">Evaluator</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="sidebar-card">
            <h3 className="section-title">Recent Activity</h3>
            <ul className="activity-list">
              <li className="activity-item">
                <div>
                  <p className="activity-title">
                    Graded CSIT321 Project 1 Submissions
                  </p>
                  <p className="activity-meta">24 student items evaluated</p>
                </div>
                <span className="activity-date">2 hours ago</span>
              </li>
              <li className="activity-item">
                <div>
                  <p className="activity-title">
                    Created Rubric: Web Development Lab 4
                  </p>
                  <p className="activity-meta">4 criteria defined</p>
                </div>
                <span className="activity-date">Yesterday at 3:15 PM</span>
              </li>
            </ul>
          </div>
        )}

        {activeTab === "security" && (
          <div className="sidebar-card">
            <h3 className="section-title">Security & Credentials</h3>
            <div className="security-row">
              <div>
                <p className="security-title">Password</p>
                <p className="security-desc">Last changed 30 days ago</p>
              </div>
              <button className="cancel-button">Update Password</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
