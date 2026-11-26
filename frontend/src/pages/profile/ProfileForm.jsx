import { Save } from "lucide-react";

export default function ProfileForm({
  formData,
  isEditing,
  saving,
  error,
  handleInputChange,
  handleSave,
}) {
  return (
    <div className="sidebar-card">
      <h3 className="section-title">Personal Information</h3>

      <form onSubmit={handleSave} className="profile-form">
        <div className="form-group">
          <label htmlFor="firstName">First name</label>
          <input
            id="firstName"
            name="firstName"
            disabled={!isEditing}
            value={formData.firstName}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="lastName">Last name</label>
          <input
            id="lastName"
            name="lastName"
            disabled={!isEditing}
            value={formData.lastName}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group full-width">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            disabled={!isEditing}
            value={formData.email}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="form-group full-width">
          <label htmlFor="role">Assigned role</label>
          <input id="role" disabled value={formData.role} readOnly />
        </div>

        {error && (
          <div
            className="form-group full-width"
            role="alert"
            style={{ color: "#b42318" }}
          >
            {error}
          </div>
        )}

        {isEditing && (
          <div className="form-actions">
            <button
              type="submit"
              className="save-button"
              disabled={saving}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <Save className="icon-xs" />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
