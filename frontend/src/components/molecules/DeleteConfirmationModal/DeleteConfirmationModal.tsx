import { useState } from "react";

import Modal from "../Modal/Modal";
import styles from "../Modal/Modal.module.css";

type Props = {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void | Promise<void>;
  onClose: () => void;
};

const DeleteConfirmationModal = ({ isOpen, title, message, onConfirm, onClose }: Props) => {
  const [deleting, setDeleting] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose} size="sm">
      <div className={styles.body}>
        <p className={styles.text}>{message}</p>
      </div>

      <div className={styles.footer}>
        <button type="button" className={`${styles.button} ${styles.secondary}`} onClick={onClose} autoFocus>
          Cancel
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.danger}`}
          onClick={handleConfirm}
          disabled={deleting}
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </Modal>
  );
};

export default DeleteConfirmationModal;
