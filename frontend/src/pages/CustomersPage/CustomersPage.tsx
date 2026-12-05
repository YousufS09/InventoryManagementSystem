import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdAdd, MdOutlineKeyboardVoice } from "react-icons/md";

import styles from "../../styles/listPage.module.css";
import CustomerModal, { type Customer } from "../../components/organisms/CustomerModal/CustomerModal";
import CrudActions from "../../components/molecules/CrudActions/CrudActions";
import {
  Pagination,
  SortableHeader,
  TableToolbar,
} from "../../components/molecules/TableControls/TableControls";
import MainLayout from "../../layouts/MainLayout";
import { usePagedList } from "../../hooks/usePagedList";

const COLUMNS: { key: string; label: string }[] = [
  { key: "id", label: "ID" },
  { key: "customer_name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
  { key: "location", label: "Location" },
  { key: "dob", label: "Date of birth" },
];

const CustomersPage = () => {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const list = usePagedList<Customer>("/api/customers");

  const renderBody = () => {
    if (list.loading) {
      return <p className={styles.emptyMessage}>Loading customers...</p>;
    }
    if (list.error) {
      return <p className={styles.errorMessage}>{list.error}</p>;
    }
    if (list.items.length === 0) {
      return (
        <p className={styles.emptyMessage}>
          {list.activeSearch
            ? `No customers match "${list.activeSearch}".`
            : "No customers yet. Add one before adding their products."}
        </p>
      );
    }

    return (
      <div className={styles.tableScroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              {COLUMNS.map((column) => (
                <SortableHeader
                  key={column.key}
                  column={column.key}
                  sort={list.sort}
                  order={list.order}
                  onSort={list.toggleSort}
                >
                  {column.label}
                </SortableHeader>
              ))}
              <th className={styles.actionsCell}>
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {list.items.map((customer) => (
              <tr key={customer.id}>
                <td className={styles.idCell}>{customer.id}</td>
                <td className={styles.primaryCell}>{customer.customer_name}</td>
                <td className={styles.mutedCell}>{customer.email}</td>
                <td className={styles.mutedCell}>{customer.phone}</td>
                <td>{customer.location}</td>
                <td className={styles.mutedCell}>{customer.dob}</td>
                <td className={styles.actionsCell}>
                  <CrudActions
                    id={customer.id}
                    endpoint="customers"
                    itemLabel={customer.customer_name}
                    refreshData={list.reload}
                    deleteMessage={`Delete "${customer.customer_name}"? All products linked to this customer will also be deleted. This cannot be undone.`}
                    onEdit={() => {
                      setSelectedCustomer(customer);
                      setShowModal(true);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <MainLayout>
      <div className={styles.container}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.title}>Customers</h1>
            <p className={styles.subtitle}>Contact details for everyone you hold stock for.</p>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={() => {
              setSelectedCustomer(null);
              setShowModal(true);
            }}
          >
            <MdAdd aria-hidden="true" />
            Add customer
          </button>
        </header>

        <div className={styles.voiceHint}>
          <MdOutlineKeyboardVoice className={styles.voiceHintIcon} aria-hidden="true" />
          <p className={styles.voiceHintText}>
            <strong>Manage customers by voice.</strong> Try "Update customer Raj location to Chennai".
          </p>
          <button type="button" className={styles.voiceHintButton} onClick={() => navigate("/assistant")}>
            Open assistant
          </button>
        </div>

        <div className={styles.tableContainer}>
          <TableToolbar
            search={list.search}
            onSearchChange={list.setSearch}
            placeholder="Search name, email, phone or location"
            pageSize={list.pageSize}
            onPageSizeChange={list.setPageSize}
          />
          {renderBody()}
          {!list.loading && !list.error && list.items.length > 0 && (
            <Pagination
              page={list.page}
              pageSize={list.pageSize}
              total={list.total}
              onPageChange={list.setPage}
            />
          )}
        </div>

        {showModal && (
          <CustomerModal
            customer={selectedCustomer}
            onSaved={list.reload}
            onClose={() => {
              setShowModal(false);
              setSelectedCustomer(null);
            }}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default CustomersPage;
