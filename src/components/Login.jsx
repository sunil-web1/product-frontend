import { useState } from 'react';
import axios from 'axios';

export default function Login({ onLogin }) {
  const [userID, setUserID] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!userID || !password) {
      setError("Please fill all fields");
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/login", { userID, password });
      onLogin(res.data);
      localStorage.setItem("user", JSON.stringify(res.data));
    } catch {
      setError("Invalid credentials");
    }
    setLoading(false);
  };

  const handleReset = () => {
    setUserID('');
    setPassword('');
    setError('');
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
      <div className="card shadow p-4" style={{ width: "350px" }}>

        <h3 className="text-center mb-3">Login</h3>

        <form onSubmit={handleLogin}>
          <div className="form-floating mb-3">
            <input
              type="text"
              className="form-control"
              placeholder="User ID"
              value={userID}
              onChange={(e) => setUserID(e.target.value)}
            />
            <label>User ID</label>
          </div>

          <div className="form-floating mb-3">
            <input
              type="password"
              className="form-control"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label>Password</label>
          </div>
          {error && <p className="text-danger text-center">{error}</p>}

          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-primary w-50"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Loading...
                </>
              ) : (
                "Login"
              )}
            </button>

            <button
              type="button"
              className="btn btn-secondary w-50"
              onClick={handleReset}
            >
              Reset
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
