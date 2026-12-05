import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { MdLinkOff } from "react-icons/md";

import styles from "../../styles/authForm.module.css";
import AuthLayout from "../../layouts/AuthLayout";
import { apiRequest, getErrorMessage } from "../../services/api";
import Button from "../../components/atoms/Button/Button";
import InputField from "../../components/molecules/InputField/InputField";
import { Loading } from "../../components/atoms/Loading/Loading";

const passwordProblem = (password: string) => {
  if (password.length < 8) return "Use at least 8 characters.";
  if (!/[A-Za-z]/.test(password)) return "Include at least one letter.";
  if (!/[0-9]/.test(password)) return "Include at least one number.";
  return null;
};

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string; server?: string }>({});
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest("/api/auth/verify-reset-token", { method: "POST", body: { token } })
      .catch(() => setInvalid(true))
      .finally(() => setVerifying(false));
  }, [token]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    const nextErrors: typeof errors = {};
    const problem = passwordProblem(password);
    if (problem) nextErrors.password = problem;
    if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords don't match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      await apiRequest("/api/auth/reset-password", { method: "POST", body: { token, password } });
      toast.success("Password reset. Sign in with your new password.");
      navigate("/signin", { replace: true });
    } catch (err) {
      setErrors({ server: getErrorMessage(err, "Could not reset your password. Try again.") });
    } finally {
      setLoading(false);
    }
  };

  const footer = (
    <>
      Remembered it? <Link to="/signin">Back to sign in</Link>
    </>
  );

  if (verifying) {
    return (
      <AuthLayout title="Checking your link">
        <div className={styles.loading}>
          <Loading fullScreen={false} />
        </div>
      </AuthLayout>
    );
  }

  if (invalid) {
    return (
      <AuthLayout title="This link has expired" footer={footer}>
        <div className={styles.status}>
          <span className={`${styles.statusIcon} ${styles.statusError}`} aria-hidden="true">
            <MdLinkOff />
          </span>
          <p className={styles.statusText}>
            Reset links work once and expire after 1 hour. Request a new one to continue.
          </p>
          <Button text="Request a new link" onClick={() => navigate("/forgot-password")} />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" subtitle="Use at least 8 characters with a letter and a number." footer={footer}>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <InputField
          label="New password"
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          autoFocus
          error={errors.password}
        />
        <InputField
          label="Confirm new password"
          id="confirmPassword"
          type="password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          autoComplete="new-password"
          error={errors.confirmPassword}
        />

        {errors.server && (
          <p className={styles.errorMessage} role="alert">
            {errors.server}
          </p>
        )}

        <div className={styles.submit}>
          <Button text={loading ? "Saving..." : "Save new password"} type="submit" disabled={loading} />
        </div>
      </form>
    </AuthLayout>
  );
}
