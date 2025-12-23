export default function Header({ user, onLogout }) {
    return (
        <nav className="navbar navbar-dark bg-dark px-3 d-flex justify-content-between">
            <span className="navbar-brand">Dashboard</span>
            <div className="text-white">
                <span className="me-3">User : {user.role}</span>
                <button className="btn btn-danger btn-sm" onClick={onLogout}>Logout</button>
            </div>
        </nav>
    );
}