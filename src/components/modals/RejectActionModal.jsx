import React, { useState } from "react";
import axios from "axios";

export default function RejectActionModal({
  show,
  onClose,
  productIDs,
  checkerID,
  onSuccess
}) {
  const [comment, setComment] = useState("");

  if (!show) return null;

  const handleReject = async () => {
    if (!comment.trim()) return;

    await axios.post("http://localhost:5000/bulk-action", {
      productIDs,
      action: "reject",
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
            <h5 className="modal-title text-danger">Reject Products</h5>
            <button className="btn-close" onClick={onClose} />
          </div>

          <div className="modal-body">
            <label className="form-label">Reject Reason <span className="text-danger">*</span></label>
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
              className="btn btn-danger"
              disabled={!comment.trim()}
              onClick={handleReject}
            >
              Confirm Reject
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
