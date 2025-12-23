import React from "react";
import { Modal, Button } from "react-bootstrap";

const RejectCommentModal = ({ show, onClose, comment }) => {
    return (
        <Modal show={show} onHide={onClose} centered size="md">
            <Modal.Header closeButton>
                <Modal.Title>Comment Status</Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <p style={{ whiteSpace: "pre-wrap" }}>{comment}</p>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onClose}>
                    Close
                </Button>
            </Modal.Footer>
        </Modal>
    );
};

export default RejectCommentModal;
