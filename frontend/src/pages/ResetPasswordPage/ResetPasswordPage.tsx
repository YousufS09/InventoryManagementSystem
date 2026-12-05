import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import styles from "./ResetPasswordPage.module.css";
import { apiRequest } from "../../services/api";
import Button from "../../components/atoms/Button/Button";
import Input from "../../components/atoms/Input/Input";
import Label from "../../components/atoms/Label/Label";
import { Loading } from "../../components/atoms/Loading/Loading";

export default function ResetPasswordPage() {
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyToken = async () => {
      try {
        await apiRequest("/api/auth/verify-reset-token", {
          method: "POST",
          body: { token },
        });
        setVerifying(false);
      } catch {
        setInvalid(true);
        setVerifying(false);
      }
    };

    verifyToken();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!password || !confirmPassword) {
      toast.error("Please fill in all fields");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/api/auth/reset-password", {
        method: "POST",
        body: { token, password },
      });
      toast.success("Password reset successfully");
      navigate("/signin");
    } catch (err) {
      toast.error("Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className={styles.page}>
        <Loading fullScreen={false} />
      </div>
    );
  }

  if (invalid) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.header}>
            <h1 className={styles.title}>Link expired</h1>
            <p className={styles.subtitle}>This password reset link has expired or is invalid.</p>
          </div>
          <div className={styles.errorContent}>
            <div className={styles.errorIcon}>!</div>
            <p className={styles.message}>Please request a new password reset link.</p>
            <button className={styles.actionLink} onClick={() => navigate("/forgot-password")}>
              Request new link
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Reset password</h1>
          <p className={styles.subtitle}>Enter your new password below.</p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div>
            <Label text="New password" htmlFor="password" />
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              required
            />
          </div>
          <div>
            <Label text="Confirm password" htmlFor="confirmPassword" />
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              required
            />
          </div>
          <Button text={loading ? "Resetting..." : "Reset password"} type="submit" disabled={loading} />
          <p className={styles.switchText}>
            Remember your password?{" "}
            <a href="/signin" className={styles.switchLink}>
              Sign in
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
