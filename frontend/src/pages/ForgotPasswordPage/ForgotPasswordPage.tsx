import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import styles from "./ForgotPasswordPage.module.css";
import { apiRequest } from "../../services/api";
import Button from "../../components/atoms/Button/Button";
import Input from "../../components/atoms/Input/Input";
import Label from "../../components/atoms/Label/Label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/api/auth/forgot-password", {
        method: "POST",
        body: { email },
      });
      setSubmitted(true);
      toast.success("Reset link sent to your email");
    } catch (err) {
      toast.error("Failed to send reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.header}>
            <h1 className={styles.title}>Check your email</h1>
            <p className={styles.subtitle}>We sent a password reset link to your email address.</p>
          </div>
          <div className={styles.successContent}>
            <div className={styles.successIcon}>✓</div>
            <p className={styles.message}>If {email} is registered with us, you'll receive a password reset link shortly.</p>
            <p className={styles.hint}>The link will expire in 1 hour.</p>
            <button className={styles.backLink} onClick={() => navigate("/signin")}>
              Back to Sign In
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
          <h1 className={styles.title}>Forgot password?</h1>
          <p className={styles.subtitle}>Enter your email and we'll send you a link to reset your password.</p>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div>
            <Label text="Email address" htmlFor="email" />
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>
          <Button text={loading ? "Sending..." : "Send reset link"} type="submit" disabled={loading} />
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
