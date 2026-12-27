
import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Camera,
  Lock,
  Save,
  ShieldCheck,
  CalendarDays
} from "lucide-react";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import "../styles/profile.css";

export default function Profile() {

  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    profileImage: "",
    createdAt: ""
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const response = await api.get("/profile");

      setProfile({
        fullName: response.data.fullName || "",
        email: response.data.email || "",
        profileImage: response.data.profileImage || "",
        createdAt: response.data.createdAt || ""
      });

      updateUser(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await api.put("/profile", {
        fullName: profile.fullName,
        email: profile.email,
        profileImage: profile.profileImage || null
      });

      updateUser(response.data);

      setMessage("Profile updated successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setChangingPassword(true);
    setMessage("");
    setError("");

    try {
      await api.put("/profile/password", passwords);

      setPasswords({
        currentPassword: "",
        newPassword: ""
      });

      setMessage("Password changed successfully!");

    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        <div className="profile-heading-icon">
          <User size={28} />
        </div>
      </div>

      {message && (
        <div className="profile-message success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="profile-message error-message">
          {error}
        </div>
      )}

      <div className="profile-layout">

        <div className="profile-main-card">

          <div className="profile-card-heading">
            <div className="profile-avatar">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt="Profile"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <User size={36} />
              )}
            </div>

            <div>
              <h2>{profile.fullName}</h2>
              <p>{profile.email}</p>
              <span className="verified-label">
                <ShieldCheck size={14} />
                Registered account
              </span>
            </div>
          </div>

          <form onSubmit={handleSaveProfile}>

            <h3>Personal Information</h3>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Full Name</label>

                <div className="profile-input-wrapper">
                  <User size={18} />

                  <input
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleProfileChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Email Address</label>

                <div className="profile-input-wrapper">
                  <Mail size={18} />

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div className="profile-field profile-full-width">
                <label>Profile Image URL</label>

                <div className="profile-input-wrapper">
                  <Camera size={18} />

                  <input
                    type="url"
                    name="profileImage"
                    value={profile.profileImage}
                    onChange={handleProfileChange}
                    placeholder="https://example.com/profile.jpg"
                  />
                </div>

                <small>
                  Enter a publicly accessible image URL.
                </small>
              </div>

            </div>

            <button
              type="submit"
              className="profile-save-button"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>

          </form>

        </div>

        <div className="profile-side-card">

          <div className="profile-section-icon">
            <Lock size={22} />
          </div>

          <h3>Change Password</h3>

          <p className="profile-description">
            Keep your account secure by updating your password.
          </p>

          <form onSubmit={handlePasswordChange}>

            <div className="profile-field">
              <label>Current Password</label>

              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    currentPassword: e.target.value
                  })
                }
                placeholder="Enter current password"
                required
              />
            </div>

            <div className="profile-field">
              <label>New Password</label>

              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords({
                    ...passwords,
                    newPassword: e.target.value
                  })
                }
                placeholder="Enter new password"
                minLength={8}
                required
              />
            </div>

            <button
              type="submit"
              className="profile-password-button"
              disabled={changingPassword}
            >
              <Lock size={16} />
              {changingPassword
                ? "Updating..."
                : "Update Password"}
            </button>

          </form>

          <div className="profile-account-info">
            <CalendarDays size={19} />

            <div>
              <span>Account Created</span>

              <strong>
                {profile.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString(
                      "en-IN",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      }
                    )
                  : "Not available"}
              </strong>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
