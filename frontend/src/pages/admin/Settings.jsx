import { useEffect, useState } from "react";
import { fetchAdminSettings, updateAdminSettings } from "../../api/admin";
import { PageHeader, Panel } from "../../components/common/DashboardUI";
import "../teacher/Students.css";

export default function AdminSettings() {
  const [form, setForm] = useState({
    institutionName: "",
    academicTerm: "",
    passingGradePct: "75",
    maxUploadMb: "10",
    allowSelfRegistration: "true",
    maintenanceMode: "false",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetchAdminSettings()
      .then((data) => setForm((prev) => ({ ...prev, ...data })))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await updateAdminSettings(form);
      setForm((prev) => ({ ...prev, ...updated }));
      setNotice("Platform settings saved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="System Settings"
        subtitle="Configure institution defaults, grading thresholds, and platform access"
      />

      {error && (
        <div className="nt-error" role="alert">
          {error}
        </div>
      )}
      {notice && (
        <div
          className="dl-pill st-pill-ok"
          style={{ marginBottom: 14, display: "inline-block" }}
        >
          {notice}
        </div>
      )}

      <Panel title="General & Grading Configuration">
        {loading ? (
          <p className="dl-sub">Loading configuration…</p>
        ) : (
          <form
            onSubmit={handleSave}
            style={{
              display: "grid",
              gap: 16,
              maxWidth: 620,
            }}
          >
            <div>
              <label
                className="dl-sub"
                style={{ display: "block", marginBottom: 6, fontWeight: 600 }}
              >
                Institution / Platform Name
              </label>
              <input
                type="text"
                value={form.institutionName}
                onChange={(e) =>
                  setForm({ ...form, institutionName: e.target.value })
                }
                className="st-search"
                style={{ maxWidth: "100%", width: "100%" }}
              />
            </div>

            <div>
              <label
                className="dl-sub"
                style={{ display: "block", marginBottom: 6, fontWeight: 600 }}
              >
                Active Academic Term
              </label>
              <input
                type="text"
                value={form.academicTerm}
                onChange={(e) =>
                  setForm({ ...form, academicTerm: e.target.value })
                }
                className="st-search"
                style={{ maxWidth: "100%", width: "100%" }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 12,
              }}
            >
              <div>
                <label
                  className="dl-sub"
                  style={{ display: "block", marginBottom: 6, fontWeight: 600 }}
                >
                  Passing Grade Threshold (%)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={form.passingGradePct}
                  onChange={(e) =>
                    setForm({ ...form, passingGradePct: e.target.value })
                  }
                  className="st-search"
                  style={{ maxWidth: "100%", width: "100%" }}
                />
              </div>

              <div>
                <label
                  className="dl-sub"
                  style={{ display: "block", marginBottom: 6, fontWeight: 600 }}
                >
                  Max Submission File Size (MB)
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={form.maxUploadMb}
                  onChange={(e) =>
                    setForm({ ...form, maxUploadMb: e.target.value })
                  }
                  className="st-search"
                  style={{ maxWidth: "100%", width: "100%" }}
                />
              </div>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 14px",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
              }}
            >
              <div>
                <strong>Allow Public Self-Registration</strong>
                <div className="dl-sub">
                  Let new students and instructors create accounts on /register
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.allowSelfRegistration === "true"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    allowSelfRegistration: e.target.checked ? "true" : "false",
                  })
                }
                style={{ width: 18, height: 18 }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "12px 14px",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
              }}
            >
              <div>
                <strong>Maintenance Mode Banner</strong>
                <div className="dl-sub">
                  Flag the platform as undergoing scheduled maintenance
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.maintenanceMode === "true"}
                onChange={(e) =>
                  setForm({
                    ...form,
                    maintenanceMode: e.target.checked ? "true" : "false",
                  })
                }
                style={{ width: 18, height: 18 }}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="st-filter-btn is-active"
                style={{ padding: "10px 18px", borderRadius: 8 }}
              >
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        )}
      </Panel>
    </>
  );
}