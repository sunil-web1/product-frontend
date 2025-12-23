import React, { useState } from "react";
import axios from "axios";

export default function ApproveActionModal({
  show,
  onClose,
  productIDs,
  checkerID,
  onSuccess
}) {
  const [comment, setComment] = useState("");

  if (!show) return null;

  const handleApprove = async () => {
    if (!comment.trim()) return;

    await axios.post("http://localhost:5000/bulk-action", {
      productIDs,
      action: "approve",
      checkerID,
      comment
    });

    setComment("");
    onSuccess();
    onClose();
  };

  return (
    <div className="modal fade show d-block" style={{ background: "rgba(0,0,0,.5)" }}>
      <div className="modal-dialog">
        <div className="modal-content">

          <div className="modal-header">
            <h5 className="modal-title text-success">Approve Products</h5>
            <button className="btn-close" onClick={onClose} />
          </div>

          <div className="modal-body">
            <label className="form-label">Approval Comment <span className="text-danger">*</span></label>
            <textarea
              className="form-control"
              rows="3"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn btn-success"
              disabled={!comment.trim()}
              onClick={handleApprove}
            >
              Confirm Approve
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
