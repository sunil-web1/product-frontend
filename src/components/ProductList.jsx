import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useLocation } from "react-router-dom";
import * as XLSX from "xlsx";
import ProductDetailsModal from "./ProductDetailsModal";
import RejectCommentModal from "./RejectCommentModal";
import ApproveActionModal from "./modals/ApproveActionModal"
import RejectActionModal from "./modals/RejectActionModal";
import SubmitConfirmModal from "./modals/SubmitConfirmModal";

export default function ProductList({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const validStatuses = ["1", "2", "3"];
  const urlStatus = validStatuses.includes(params.get("status"))
    ? params.get("status")
    : "All";

  const [productStatus, setProductStatus] = useState(urlStatus)
  const [productCategory, setProductCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeRejectComment, setActiveRejectComment] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectCommentModal, setShowRejectCommentModal] = useState(false);
  const [showRejectActionModal, setShowRejectActionModal] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const pageSize = 5;
  const totalPages = Math.ceil(products.length / pageSize);
  const paginatedProducts = products.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getProducts = async () => {
    const res = await axios.get("http://localhost:5000/product-list", {
      params: { productStatus, productCategory, search }
    });
    setProducts(res.data);
  };

  const handleViewDetails = (id) => {
    const product = products.find(p => p.productID === id);
    setSelectedProduct(product || null);
    setShowModal(true);
  };

  useEffect(() => {
    getProducts();
  }, [productStatus, productCategory, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [productStatus, productCategory, search]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const status = params.get("status");

    if (status && status !== productStatus) {
      setProductStatus(status);
    }
  }, [location.search]);


  const handleCheckboxChange = (id) => {
    setSelectedProducts((prev) =>
      prev.includes(id)
        ? prev.filter((pid) => pid !== id)
        : [...prev, id]
    );
  };

  const handleShowRejectComment = (comment) => {
    setActiveRejectComment(comment);
    setShowRejectCommentModal(true);
  };

  const isRowSelectable = (p) => {
    if (user?.role === "Checker") {
      return p.productStatus === "2";
    }

    if (user?.role?.startsWith("Maker")) {
      return (
        p.makerRoleID === user.userID &&
        (p.productStatus === "2" || p.productStatus === "3")
      );
    }
    return false;
  };


  const getDisableReason = (p) => {
    if (user?.role === "Checker") {
      return p.productStatus !== "2"
        ? "Only Pending products can be selected"
        : "";
    }

    if (user?.role?.startsWith("Maker")) {
      if (p.makerRoleID !== user.userID) return "Not your product";
      if (p.productStatus === "1") return "Approved products cannot be submitted";
    }
    return "";
  };

  const makerValidSelected = products.filter(
    p =>
      selectedProducts.includes(p.productID) &&
      p.makerRoleID === user.userID &&
      (p.productStatus === "2" || p.productStatus === "3")
  );

  const pendingSelected = products.filter(
    p => selectedProducts.includes(p.productID) && p.productStatus === "2"
  );

  const exportSelectedToExcel = () => {
    if (selectedProducts.length === 0) {
      alert("No products selected");
      return;
    }
    const data = products
      .filter(p =>
        user.role === "Checker"
          ? pendingSelected.some(x => x.productID === p.productID)
          : makerValidSelected.some(x => x.productID === p.productID)
      )
      .map(p => ({
        "Product ID": p.productID,
        "Product Name": p.productName,
        "Category": p.productCategory,
        "Price": p.productPrice,
        "Status":
          p.productStatus === "1"
            ? "Approved"
            : p.productStatus === "2"
              ? "Pending"
              : "Rejected"
      }));
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
    XLSX.writeFile(workbook, "Selected_Products.xlsx");
  };

  const selectableProducts = paginatedProducts.filter(isRowSelectable);

  useEffect(() => {
    setSelectedProducts(prev =>
      prev.filter(id =>
        products.some(p => p.productID === id && isRowSelectable(p))
      )
    );
  }, [products]);

  const handleSaveProduct = async (updatedProduct) => {
    const id = updatedProduct.productID;
    const payload = {
      productName: updatedProduct.productName,
      productCategory: updatedProduct.productCategory,
      productPrice: updatedProduct.productPrice,
      userRole: user.role
    };
    await axios.put(`http://localhost:5000/product/${id}`, payload);
    await getProducts();
    setShowModal(false);
  };

  const confirmSubmitProducts = async (comment) => {
    await axios.post("http://localhost:5000/product-submit", {
      productID: makerValidSelected.map(p => p.productID),
      userID: user.userID,
      makerComment: comment
    });
    setSelectedProducts([]);
    setShowSubmitConfirm(false);
    getProducts();
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mt-3">
        <h5 className="mb-0">Product List {user.role}</h5>
        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="card mt-3 shadow-sm">
        <div className="card-body">
          <form className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Product Status</label>
              <select
                className="form-select"
                value={productStatus}
                onChange={(e) => setProductStatus(e.target.value)}
              >
                <option value="All">All</option>
                <option value="1">Approved</option>
                <option value="2">Pending</option>
                <option value="3">Rejected</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Product Category</label>
              <select
                className="form-select"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
              >
                <option value="All">All</option>
                <option value="Electronics">Electronics</option>
                <option value="Fashion">Fashion</option>
                <option value="Hardware">Hardware</option>
                <option value="Home and Kitchen">Home and Kitchen</option>
              </select>
            </div>
            <div className="col-md-4">
              <label className="form-label">Search By Product</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn btn-primary w-100">Submit</button>
            </div>
          </form>
        </div>
      </div>

      <table className="table table-bordered table-hover mt-4">
        <thead className="table-dark">
          <tr>
            <th width="50">
              <input
                type="checkbox"
                className="form-check-input"
                checked={
                  selectableProducts.length > 0 &&
                  selectableProducts.every(p =>
                    selectedProducts.includes(p.productID)
                  )
                }
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedProducts(selectableProducts.map(p => p.productID));
                  } else {
                    setSelectedProducts([]);
                  }
                }}
              />
            </th>
            <th>Product ID</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Comment Status</th>
            <th>Status</th>
            <th width="120">View</th>
          </tr>
        </thead>
        <tbody>
          {products.length > 0 ? (
            paginatedProducts.map((p) => {
              return (
                <tr key={p.productID} className={
                  selectedProducts.includes(p.productID)
                    ? "table-warning"
                    : ""
                }>
                  <td>
                    <input
                      type="checkbox"
                      className="form-check-input"
                      disabled={!isRowSelectable(p)}
                      checked={selectedProducts.includes(p.productID)}
                      title={!isRowSelectable(p) ? getDisableReason(p) : ""}
                      onChange={() => handleCheckboxChange(p.productID)}
                    />
                  </td>
                  <td>{p.productID}</td>
                  <td>{p.productName}</td>
                  <td>{p.productCategory}</td>
                  <td>₹ {p.productPrice}</td>
                  <td>
                    {(() => {
                      const comment =
                        p.productStatus === "2"
                          ? p.makerComment
                          : p.checkerComment || p.makerComment;
                      if (!comment) return "—";

                      return (
                        <>
                          {comment.length > 10
                            ? comment.substring(0, 15) + "..."
                            : comment}
                          {comment.length > 10 && (
                            <span
                              style={{
                                marginLeft: "6px",
                                color: "#0d6efd",
                                cursor: "pointer",
                                textDecoration: "underline"
                              }}
                              onClick={() => handleShowRejectComment(comment)}
                            >
                              View more
                            </span>
                          )}
                        </>
                      );
                    })()}
                  </td>
                  <td>
                    {p.productStatus === "1" && (
                      <span className="badge bg-success">Approved</span>
                    )}
                    {p.productStatus === "2" && (
                      <span className="badge bg-warning text-dark">Pending</span>
                    )}
                    {p.productStatus === "3" && (
                      <span className="badge bg-danger">Rejected</span>
                    )}
                  </td>
                  <td>
                    {user?.role !== "Admin" && (
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => handleViewDetails(p.productID)}
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="8" className="text-center text-muted">
                No Records Found
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <RejectCommentModal
        show={showRejectCommentModal}
        onClose={() => setShowRejectCommentModal(false)}
        comment={activeRejectComment}
      />
      <ProductDetailsModal
        show={showModal}
        onClose={() => setShowModal(false)}
        product={selectedProduct}
        onSave={handleSaveProduct}
        user={user}
      />
      <div className="mt-3 text-end">
        <SubmitConfirmModal
          show={showSubmitConfirm}
          onClose={() => setShowSubmitConfirm(false)}
          count={makerValidSelected.length}
          onConfirm={confirmSubmitProducts}
        />
        {user?.role?.startsWith("Maker") && (
          <div className="alert alert-light d-flex justify-content-between align-items-center mb-3">
            <span>
              {makerValidSelected.length > 0 ? (
                <>
                  <strong>{makerValidSelected.length}</strong> product(s) selected
                </>
              ) : (
                "Select only your pending or rejected products"
              )}
            </span>
            <button
              className="btn btn-primary"
              disabled={makerValidSelected.length === 0}
              onClick={() => setShowSubmitConfirm(true)}
            >
              Submit to Checker
            </button>
          </div>
        )}
        <ApproveActionModal
          show={showApproveModal}
          onClose={() => setShowApproveModal(false)}
          productIDs={pendingSelected.map(p => p.productID)}
          checkerID={user.userID}
          onSuccess={() => {
            setSelectedProducts([]);
            getProducts();
          }}
        />
        <RejectActionModal
          show={showRejectActionModal}
          onClose={() => setShowRejectActionModal(false)}
          productIDs={pendingSelected.map(p => p.productID)}
          checkerID={user.userID}
          onSuccess={() => {
            setSelectedProducts([]);
            getProducts();
          }}
        />
        {user?.role === "Checker" && (
          <div className="alert alert-light d-flex justify-content-between align-items-center mb-3">
            <span>
              {pendingSelected.length > 0 ? (
                <>
                  <strong>{pendingSelected.length}</strong> product(s) selected
                </>
              ) : (
                "Select pending products to take action"
              )}
            </span>
            <div>
              <button
                className="btn btn-success me-2"
                disabled={pendingSelected.length === 0}
                onClick={() => setShowApproveModal(true)}
              >
                Approve
              </button>
              <button
                className="btn btn-danger"
                disabled={pendingSelected.length === 0}
                onClick={() => setShowRejectActionModal(true)}
              >
                Reject
              </button>
            </div>
          </div>
        )}
        <button
          className="btn btn-outline-success me-2"
          disabled={selectedProducts.length === 0}
          onClick={exportSelectedToExcel}
        >
          Export to Excel
        </button>
        <nav className="mt-3">
          <ul className="pagination justify-content-end">
            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(prev => prev - 1)}
              >
                Previous
              </button>
            </li>
            {[...Array(totalPages)].map((_, i) => (
              <li
                key={i}
                className={`page-item ${currentPage === i + 1 ? "active" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              </li>
            ))}
            <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(prev => prev + 1)}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  );
}