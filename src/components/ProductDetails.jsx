import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);

  const getDetails = async () => {
    const res = await axios.get(`http://localhost:5000/product-details/${id}`);
    setProduct(res.data);
  };

  useEffect(() => {
    getDetails();
  }, []);

  if (!product) return <div className="container mt-4">Loading...</div>;

  return (
    <div className="container mt-4">
      <h3>Product Details</h3>
      <div className="card mt-3 p-3">
        <p><strong>ID:</strong> {product.productID}</p>
        <p><strong>Name:</strong> {product.productName}</p>
        <p><strong>Status:</strong> {product.productStatus}</p>
        <p><strong>Category:</strong> {product.productCategory}</p>
        <p><strong>Price:</strong> ${product.productPrice}</p>
      </div>
    </div>
  );
}
