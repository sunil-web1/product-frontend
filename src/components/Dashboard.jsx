import Header from '../components/Header';
import Footer from '../components/Footer';
import ProductDashboard from './ProductDashboard';


export default function Dashboard({ user, onLogout }) {
  return (
    <div className="d-flex flex-column" style={{ minHeight: '100vh' }}>
      <Header user={user} onLogout={onLogout} />
      <div className="container mt-4">
        <h2>
          {user.role === 'Maker' && <p>{user.role} dashboard </p>}
          {user.role === 'Checker' && <p>{user.role} dashboard </p>}
          {user.role === 'Admin' && <p>{user.role} dashboard </p>}
        </h2>
      </div>
      <ProductDashboard user={user}/>
      <Footer />
    </div>
  );
}