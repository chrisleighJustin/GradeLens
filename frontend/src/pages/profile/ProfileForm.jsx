import { Save } from "lucide-react";

export default function ProfileForm({
  formData,
  isEditing,
  handleInputChange,
  handleSave,
}) {
  return (
    <div className="sidebar-card">
      <h3 className="section-title">Personal Information</h3>

      <form onSubmit={handleSave} className="profile-form">
        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            name="fullName"
            disabled={!isEditing}
            value={formData.fullName}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Institutional Email</label>
          <input
            id="email"
            type="email"
            name="email"
            disabled={!isEditing}
            value={formData.email}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="department">Department / College</label>
          <input
            id="department"
            type="text"
            name="department"
            disabled={!isEditing}
            value={formData.department}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="institutionId">ID Number</label>
          <input
            id="institutionId"
            type="text"
            name="institutionId"
            disabled={true}
            value={formData.institutionId}
          />
        </div>

        <div className="form-group full-width">
          <label htmlFor="bio">Bio / Focus Area</label>
          <textarea
            id="bio"
            name="bio"
            rows="3"
            disabled={!isEditing}
            value={formData.bio}
            onChange={handleInputChange}
          ></textarea>
        </div>

        {isEditing && (
          <div className="form-actions">
            <button
              type="submit"
              className="save-button"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <Save className="icon-xs" />
              Save Changes
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
