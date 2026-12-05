import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MdAdd, MdOutlineKeyboardVoice } from "react-icons/md";

import styles from "../../styles/listPage.module.css";
import CrudActions from "../../components/molecules/CrudActions/CrudActions";
import {
  Pagination,
  SortableHeader,
  TableToolbar,
} from "../../components/molecules/TableControls/TableControls";
import ProductModal, { type Product } from "../../components/organisms/ProductModal/ProductModal";
import MainLayout from "../../layouts/MainLayout";
import { usePagedList } from "../../hooks/usePagedList";
import { formatCurrency, formatNumber } from "../../utils/format";

// Matches LOW_STOCK_THRESHOLD in backend/services/dashboardService.js.
const LOW_STOCK_THRESHOLD = 5;

const COLUMNS: { key: string; label: string; align?: "right" }[] = [
  { key: "id", label: "ID" },
  { key: "product_name", label: "Product" },
  { key: "customer_name", label: "Customer" },
  { key: "product_price", label: "Price", align: "right" },
  { key: "product_quantity", label: "In stock", align: "right" },
];

const ProductsPage = () => {
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const list = usePagedList<Product>("/api/products");

  const renderBody = () => {
    if (list.loading) {
      return <p className={styles.emptyMessage}>Loading products...</p>;
    }
    if (list.error) {
      return <p className={styles.errorMessage}>{list.error}</p>;
    }
    if (list.items.length === 0) {
      return (
        <p className={styles.emptyMessage}>
          {list.activeSearch
            ? `No products match "${list.activeSearch}".`
            : "No products yet. Add one to start tracking stock."}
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
                  align={column.align}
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
            {list.items.map((product) => (
              <tr key={product.id}>
                <td className={styles.idCell}>{`PRD${product.id.toString().padStart(4, "0")}`}</td>
                <td className={styles.primaryCell}>{product.product_name}</td>
                <td className={styles.mutedCell}>{product.customer_name}</td>
                <td className={styles.numeric}>{formatCurrency(product.product_price)}</td>
                <td className={styles.numeric}>
                  <span className={product.product_quantity <= LOW_STOCK_THRESHOLD ? styles.lowQty : undefined}>
                    {formatNumber(product.product_quantity)}
                  </span>
                </td>
                <td className={styles.actionsCell}>
                  <CrudActions
                    id={product.id}
                    endpoint="products"
                    itemLabel={product.product_name}
                    refreshData={list.reload}
                    onEdit={() => {
                      setSelectedProduct(product);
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
            <h1 className={styles.title}>Products</h1>
            <p className={styles.subtitle}>Prices, stock levels and who each product belongs to.</p>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={() => {
              setSelectedProduct(null);
              setShowModal(true);
            }}
          >
            <MdAdd aria-hidden="true" />
            Add product
          </button>
        </header>

        <div className={styles.voiceHint}>
          <MdOutlineKeyboardVoice className={styles.voiceHintIcon} aria-hidden="true" />
          <p className={styles.voiceHintText}>
            <strong>Manage products by voice.</strong> Try "Create product Laptop price 50000 quantity 5 for Raj".
          </p>
          <button type="button" className={styles.voiceHintButton} onClick={() => navigate("/assistant")}>
            Open assistant
          </button>
        </div>

        <div className={styles.tableContainer}>
          <TableToolbar
            search={list.search}
            onSearchChange={list.setSearch}
            placeholder="Search product or customer"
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
          <ProductModal
            product={selectedProduct}
            onSaved={list.reload}
            onClose={() => {
              setShowModal(false);
              setSelectedProduct(null);
            }}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default ProductsPage;
