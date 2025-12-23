import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ProductDashboard({ user }) {
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [statusCards, setStatusCards] = useState([]);
    const [productCounts, setProductCounts] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const savedStatus = localStorage.getItem("selectedStatus");

        if (savedStatus) {
            setSelectedStatus(savedStatus);
        } else {
            setSelectedStatus("Approved");
        }

        loadStats();
    }, []);


    const loadStats = async () => {
        const res = await axios.get("http://localhost:5000/product-stats");
        const { statusCounts, categoryCounts } = res.data;

        const cards = [
            { title: "Approved Products", count: statusCounts.approved, bg: "success" },
            { title: "Rejected Products", count: statusCounts.rejected, bg: "danger" },
            { title: "Pending Products", count: statusCounts.pending, bg: "warning" }
        ];
        setStatusCards(cards);

        const summaryArr = [];

        Object.keys(categoryCounts).forEach(status => {
            Object.keys(categoryCounts[status]).forEach(category => {
                summaryArr.push({
                    title: `${status} ${category} Products`,
                    count: categoryCounts[status][category]
                });
            });
        });

        setProductCounts(summaryArr);
    };

    const handleMoreDetails = (title) => {
        const status = title.split(" ")[0];
        setSelectedStatus(status);
        localStorage.setItem("selectedStatus", status);
    };

    const firstCategory = productCounts.slice(0, 4);

    const filteredSummary = selectedStatus
        ? productCounts.filter(p =>
            p.title.toLowerCase().includes(selectedStatus.toLowerCase())
        )
        : firstCategory;

    const statusMap = {
        Approved: "1",
        Pending: "2",
        Rejected: "3"
    };

    const handleViewDetails = (title) => {
        const statusText = title.split(" ")[0];
        const statusCode = statusMap[statusText];
        navigate(`/product-list?status=${statusCode}`);
    };

    const summaryTitle = selectedStatus
        ? `${selectedStatus} Product Summary`
        : "Product Summary";

    return (
        <div className="container mt-4">
            <div className="row">
                {statusCards.map((item, index) => (
                    <div className="col-md-4 mb-3" key={index}>
                        <div className={`card text-white bg-${item.bg} shadow`}>
                            <div className="card-body">
                                <div className="d-flex justify-content-between align-items-center mb-5">
                                    <h5 className="card-title m-0">{item.title}</h5>
                                    <h2 className="fw-bold m-0">{item.count}</h2>
                                </div>

                                <div className="d-flex justify-content-between">
                                    <button
                                        className="btn btn-light btn-sm"
                                        onClick={() => handleMoreDetails(item.title)}
                                    >
                                        More Details
                                    </button>

                                    {user.role !== "Admin" && (
                                        <button
                                            className="btn btn-outline-light btn-sm"
                                            onClick={() => handleViewDetails(item.title)}
                                        >
                                            View Details
                                        </button>
                                    )}


                                </div>

                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* PRODUCT SUMMARY */}
            <h4 className="mt-4 mb-3">{summaryTitle}</h4>
            <div className="row">
                {filteredSummary.map((product, index) => (
                    <div className="col-md-3 mb-3" key={index}>
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <div className="d-flex align-items-center mb-3">
                                    <div className="flex-fill">
                                        <h6 className="card-title m-0">{product.title}</h6>
                                    </div>
                                    <div
                                        className="d-flex justify-content-center align-items-center rounded-circle bg-primary text-white fw-bold"
                                        style={{ width: "50px", height: "50px" }}
                                    >
                                        {product.count}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

        </div>
    );
}
