import { useState } from "react";
import { MdOutlineDelete, MdOutlineEdit } from "react-icons/md";

import styles from "./CrudActions.module.css";

import {
  deleteItem,
} from "../../../services/crudService";

import DeleteConfirmationModal from "../DeleteConfirmationModal/DeleteConfirmationModal";

type Props = {
  id: number;
  endpoint: string;
  refreshData: () => void;
  onEdit: () => void;
  deleteMessage?: string;
  itemLabel?: string;
};

const DEFAULT_DELETE_MESSAGE =
  "Are you sure you want to delete this record? This action cannot be undone.";

const CrudActions = ({
  id,
  endpoint,
  refreshData,
  onEdit,
  deleteMessage = DEFAULT_DELETE_MESSAGE,
  itemLabel = "record",
}: Props) => {
  const [
    showDeleteModal,
    setShowDeleteModal,
  ] = useState(false);

  const handleDelete =
    async () => {
      const deleted =
        await deleteItem(
          endpoint,
          id
        );

      if (deleted) {
        refreshData();
      }

      setShowDeleteModal(false);
    };

  return (
    <>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.actionBtn}
          onClick={onEdit}
          aria-label={`Edit ${itemLabel}`}
          title="Edit"
        >
          <MdOutlineEdit aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`${styles.actionBtn} ${styles.deleteBtn}`}
          onClick={() => setShowDeleteModal(true)}
          aria-label={`Delete ${itemLabel}`}
          title="Delete"
        >
          <MdOutlineDelete aria-hidden="true" />
        </button>
      </div>

      <DeleteConfirmationModal
        isOpen={
          showDeleteModal
        }
        title={itemLabel === "record" ? "Delete record?" : `Delete ${itemLabel}?`}
        message={deleteMessage}
        onConfirm={
          handleDelete
        }
        onClose={() =>
          setShowDeleteModal(false)
        }
      />
    </>
  );
};

export default CrudActions;