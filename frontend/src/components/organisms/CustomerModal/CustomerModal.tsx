import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";

import Modal from "../../molecules/Modal/Modal";
import styles from "../../molecules/Modal/Modal.module.css";
import { apiRequest, getErrorMessage } from "../../../services/api";
import { customerFormSchema, type CustomerFormValues } from "../../../validation/schemas";

export type Customer = {
  id: number;
  customer_name: string;
  dob: string;
  email: string;
  phone: string;
  location: string;
};

type CustomerModalProps = {
  customer?: Customer | null;
  onClose: () => void;
  onSaved: () => void;
};

const CustomerModal = ({ customer, onClose, onSaved }: CustomerModalProps) => {
  const isEditMode = Boolean(customer);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      customerName: customer?.customer_name ?? "",
      dob: customer?.dob?.split("T")[0] ?? "",
      email: customer?.email ?? "",
      phone: customer?.phone ?? "",
      location: customer?.location ?? "",
    },
  });

  const onSubmit = async (values: CustomerFormValues) => {
    try {
      await apiRequest(isEditMode ? `/api/customers/${customer!.id}` : "/api/customers", {
        method: isEditMode ? "PUT" : "POST",
        body: values,
      });

      toast.success(isEditMode ? "Customer saved" : "Customer added");
      onSaved();
      onClose();
    } catch (error) {
      toast.error(
        getErrorMessage(error, isEditMode ? "Could not save the customer." : "Could not add the customer.")
      );
    }
  };

  const field = (
    name: keyof CustomerFormValues,
    label: string,
    type: string,
    placeholder?: string,
    autoFocus?: boolean
  ) => (
    <div className={styles.field}>
      <label htmlFor={`customer-${name}`} className={styles.label}>
        {label}
      </label>
      <input
        id={`customer-${name}`}
        type={type}
        placeholder={placeholder}
        className={styles.control}
        aria-invalid={Boolean(errors[name])}
        autoFocus={autoFocus}
        {...register(name)}
      />
      {errors[name] && <p className={styles.error}>{errors[name]?.message}</p>}
    </div>
  );

  return (
    <Modal
      title={isEditMode ? "Edit customer" : "Add customer"}
      description={isEditMode ? "Update this customer's details." : "Add someone you hold stock for."}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.body}>
          {field("customerName", "Full name", "text", "e.g. Ravi Kumar", true)}
          <div className={styles.row}>
            {field("email", "Email", "email", "name@example.com")}
            {field("phone", "Phone", "tel", "+91 98765 43210")}
          </div>
          <div className={styles.row}>
            {field("location", "Location", "text", "e.g. Chennai")}
            {field("dob", "Date of birth", "date")}
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={`${styles.button} ${styles.secondary}`} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`${styles.button} ${styles.primary}`} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : isEditMode ? "Save changes" : "Add customer"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CustomerModal;
