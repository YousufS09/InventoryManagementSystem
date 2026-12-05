import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "react-toastify";

import styles from "./ProfilePage.module.css";
import MainLayout from "../../layouts/MainLayout";
import InputField from "../../components/molecules/InputField/InputField";
import Button from "../../components/atoms/Button/Button";
import { useAuth } from "../../context/AuthContext";
import type { User } from "../../context/AuthContext";
import { apiRequest, getErrorMessage } from "../../services/api";
import { getInitials } from "../../utils/format";

const memberSince = (createdAt?: string) =>
  createdAt
    ? new Date(createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : null;

const passwordProblem = (password: string) => {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(password)) return "Include at least one letter.";
  if (!/[0-9]/.test(password)) return "Include at least one number.";
  return null;
};

const AccountSection = () => {
  const { user, setUser } = useAuth();
  const [username, setUsername] = useState(user?.username ?? "");
  const [saving, setSaving] = useState(false);

  const trimmed = username.trim();
  const unchanged = trimmed === user?.username;
  const since = memberSince(user?.createdAt);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) {
      toast.error("Enter a username.");
      return;
    }

    setSaving(true);
    try {
      const data = await apiRequest<{ user: User }>("/api/auth/profile", {
        method: "PATCH",
        body: { username: trimmed },
      });
      setUser(data.user);
      setUsername(data.user.username);
      toast.success("Profile saved");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save your profile. Try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.section} aria-labelledby="account-title">
      <div className={styles.sectionIntro}>
        <h2 id="account-title" className={styles.sectionTitle}>
          Account
        </h2>
        <p className={styles.sectionText}>Your name appears in the top bar and on the dashboard.</p>
      </div>

      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={styles.cardBody}>
          <div className={styles.identity}>
            <span className={styles.avatar} aria-hidden="true">
              {getInitials(user?.username || "User")}
            </span>
            <div>
              <div className={styles.identityName}>{user?.username}</div>
              {since && <div className={styles.identityMeta}>Member since {since}</div>}
            </div>
          </div>

          <InputField
            id="profile-username"
            label="Username"
            value={username}
            maxLength={100}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
          />

          <div>
            <InputField id="profile-email" label="Email" value={user?.email ?? ""} readOnly />
            <p className={styles.hint}>Email is used to sign in and can't be changed.</p>
          </div>
        </div>

        <div className={styles.cardFooter}>
          <Button
            type="submit"
            text={saving ? "Saving..." : "Save changes"}
            disabled={saving || unchanged || !trimmed}
            fullWidth={false}
          />
        </div>
      </form>
    </section>
  );
};

const PasswordSection = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({});

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: typeof errors = {};
    const problem = passwordProblem(newPassword);
    if (problem) nextErrors.newPassword = problem;
    if (newPassword !== confirmPassword) nextErrors.confirmPassword = "Passwords don't match.";
    setErrors(nextErrors);
    if (!currentPassword) {
      toast.error("Enter your current password.");
      return;
    }
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await apiRequest("/api/auth/change-password", {
        method: "POST",
        body: { currentPassword, newPassword },
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not change your password. Try again."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className={styles.section} aria-labelledby="password-title">
      <div className={styles.sectionIntro}>
        <h2 id="password-title" className={styles.sectionTitle}>
          Password
        </h2>
        <p className={styles.sectionText}>
          Use at least 8 characters with a letter and a number. You stay signed in on this device.
        </p>
      </div>

      <form className={styles.card} onSubmit={handleSubmit} noValidate>
        <div className={styles.cardBody}>
          <InputField
            id="current-password"
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
          />
          <InputField
            id="new-password"
            label="New password"
            type="password"
            value={newPassword}
            error={errors.newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            autoComplete="new-password"
          />
          <InputField
            id="confirm-password"
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            error={errors.confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
          />
        </div>

        <div className={styles.cardFooter}>
          <Button
            type="submit"
            text={saving ? "Changing..." : "Change password"}
            disabled={saving || !currentPassword || !newPassword || !confirmPassword}
            fullWidth={false}
          />
        </div>
      </form>
    </section>
  );
};

const ProfilePage = () => {
  return (
    <MainLayout>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>Profile and security</h1>
          <p className={styles.subtitle}>Manage your name and password.</p>
        </header>

        <AccountSection />
        <PasswordSection />
      </div>
    </MainLayout>
  );
};

export default ProfilePage;
