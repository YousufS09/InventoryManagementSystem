import styles from "./Skeleton.module.css";

type SkeletonType = "text" | "card" | "circle" | "rect";

interface Props {
  type?: SkeletonType;
  width?: string;
  height?: string;
  count?: number;
}

export function Skeleton({
  type = "text",
  width = "100%",
  height = "16px",
  count = 1,
}: Props) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${styles.skeleton} ${styles[type]}`}
          style={{ width, height }}
          role="status"
          aria-label="Loading"
        />
      ))}
    </>
  );
}
