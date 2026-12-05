import styles from "./Loading.module.css";

interface Props {
  size?: "sm" | "md" | "lg";
  fullScreen?: boolean;
}

export function Loading({ size = "md", fullScreen = false }: Props) {
  return (
    <div
      className={`${styles.container} ${fullScreen ? styles.fullScreen : ""} ${styles[size]}`}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div className={styles.spinner} />
      <span className={styles.text}>Loading...</span>
    </div>
  );
}
