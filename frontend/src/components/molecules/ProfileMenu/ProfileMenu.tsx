import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MdKeyboardArrowDown,
  MdOutlinePerson,
  MdOutlineDarkMode,
  MdOutlineLightMode,
  MdLogout,
} from "react-icons/md";

import styles from "./ProfileMenu.module.css";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { getInitials } from "../../../utils/format";

const ProfileMenu = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const username = user?.username || "User";

  useEffect(() => {
    if (!open) return;

    const handlePointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const goToProfile = () => {
    setOpen(false);
    navigate("/profile");
  };

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate("/signin", { replace: true });
  };

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} ${open ? styles.triggerOpen : ""}`}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${username}`}
      >
        <span className={styles.avatar} aria-hidden="true">
          {getInitials(username)}
        </span>
        <span className={styles.triggerName}>{username}</span>
        <MdKeyboardArrowDown className={styles.chevron} aria-hidden="true" />
      </button>

      {open && (
        <div className={styles.menu} role="menu" aria-label="Account">
          <div className={styles.header}>
            <span className={`${styles.avatar} ${styles.avatarLarge}`} aria-hidden="true">
              {getInitials(username)}
            </span>
            <div className={styles.identity}>
              <div className={styles.name}>{username}</div>
              <div className={styles.email}>{user?.email}</div>
            </div>
          </div>

          <div className={styles.group}>
            <button type="button" role="menuitem" className={styles.item} onClick={goToProfile} autoFocus>
              <MdOutlinePerson aria-hidden="true" />
              Profile and security
            </button>
            <button type="button" role="menuitem" className={styles.item} onClick={toggleTheme}>
              {theme === "light" ? <MdOutlineDarkMode aria-hidden="true" /> : <MdOutlineLightMode aria-hidden="true" />}
              {theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
            </button>
          </div>

          <div className={styles.group}>
            <button type="button" role="menuitem" className={`${styles.item} ${styles.danger}`} onClick={handleLogout}>
              <MdLogout aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;
