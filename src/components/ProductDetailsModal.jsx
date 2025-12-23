import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";

const ProductDetailsModal = ({ show, onClose, product, onSave, user }) => {
    const [formData, setFormData] = useState({
        productName: "",
        productCategory: "",
        productPrice: ""
    });

    useEffect(() => {
        if (product) {
            setFormData({
                productName: product.productName || "",
                productCategory: product.productCategory || "",
                productPrice: product.productPrice || ""
            });
        }
    }, [product]);

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSave = async () => {
        if (!onSave) return;

        const updatedProduct = {
            ...product,
            productName: formData.productName,
            productCategory: formData.productCategory,
            productPrice: formData.productPrice
        };

        await onSave(updatedProduct);
    };

    const STATUS_LABEL_MAP = {
        "1": "Accepted",
        "2": "Pending",
        "3": "Rejected"
    };

    const isOwnerMaker =
        user?.role?.startsWith("Maker") &&
        product?.makerRoleID === user?.userID;

    const isChecker = user?.role === "Checker";
    const isApproved = product?.productStatus === "1";

    return (
        <Modal show={show} onHide={onClose} centered size="md">
            <Modal.Header closeButton>
                <Modal.Title>View / Edit Product</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                {/* Approved Info */}
                {isApproved && (
                    <div className="alert alert-info py-2">
                        Approved products are read-only.
                    </div>
                )}
                {user?.role?.startsWith("Maker") && !isOwnerMaker && (
                    <div className="alert alert-warning py-2">
                        You can only view this product. Only the creator can edit it.
                    </div>
                )}
                
                {/* Product ID */}
                <div className="row mb-2">
                    <label className="col-sm-4 col-form-label">
                        <strong>Product ID:</strong>
                    </label>
                    <div className="col-sm-8 pt-2">{product?.productID}</div>
                </div>

                {/* Product Status */}
                <div className="row mb-2">
                    <label className="col-sm-4 col-form-label">
                        <strong>Product Status:</strong>
                    </label>
                    <div className="col-sm-8 pt-2">
                        {STATUS_LABEL_MAP[product?.productStatus] || "—"}
                    </div>
                </div>
                <Form>
                    {/* Product Name */}
                    <div className="row mb-2">
                        <Form.Label className="col-sm-4 col-form-label">
                            <strong>Product Name:</strong>
                        </Form.Label>
                        <div className="col-sm-8">
                            <Form.Control
                                type="text"
                                name="productName"
                                value={formData.productName}
                                onChange={handleChange}
                                disabled={!isOwnerMaker || isChecker || isApproved}
                            />
                        </div>
                    </div>

                    {/* Product Category */}
                    <div className="row mb-2">
                        <Form.Label className="col-sm-4 col-form-label">
                            <strong>Product Category:</strong>
                        </Form.Label>
                        <div className="col-sm-8">
                            <Form.Control
                                type="text"
                                name="productCategory"
                                value={formData.productCategory}
                                onChange={handleChange}
                                disabled={!isOwnerMaker || isChecker || isApproved}
                            />
                        </div>
                    </div>

                    {/* Product Price */}
                    <div className="row mb-2">
                        <Form.Label className="col-sm-4 col-form-label">
                            <strong>Product Price:</strong>
                        </Form.Label>
                        <div className="col-sm-8">
                            <Form.Control
                                type="number"
                                name="productPrice"
                                value={formData.productPrice}
                                onChange={handleChange}
                                disabled={(!isOwnerMaker && !isChecker) || isApproved}
                            />
                        </div>
                    </div>
                </Form>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onClose}>
                    Close
                </Button>

                <Button
                    variant="primary"
                    onClick={handleSave}
                    disabled={
                        isApproved ||
                        (user?.role?.startsWith("Maker") && !isOwnerMaker)
                    }
                >
                    Save Changes
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ProductDetailsModal;
