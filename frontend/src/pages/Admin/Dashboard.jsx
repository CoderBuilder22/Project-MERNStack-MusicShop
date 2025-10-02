import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { FiBox, FiUsers, FiDollarSign } from 'react-icons/fi';
import './admin.css';
import { getProductCount, nombreUtilisateurs } from '../../api/api';


class DashboardErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Dashboard Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Container className="admin-dashboard">
          <div className="dashboard-header">
            <h1>Admin Dashboard</h1>
          </div>
          <div className="alert alert-danger">
            <h3>Something went wrong</h3>
            <p>{this.state.error.message}</p>
            <button 
              className="btn btn-primary"
              onClick={() => this.setState({ hasError: false })}
            >
              Try Again
            </button>
          </div>
        </Container>
      );
    }

    return this.props.children;
  }
}

const DashboardContent = () => {
  const [productCount, setProductCount] = useState(0);
  const [userCount, setUserCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
     
        const [productsResponse, usersResponse] = await Promise.all([
          getProductCount(),
          nombreUtilisateurs()
        ]);

        const productCountValue = productsResponse.data?.count ?? 0;
        const userCountValue = usersResponse.data?.count ?? 0;

        setProductCount(productCountValue);
        setUserCount(userCountValue);
      } catch (err) {
        console.error('Fetch error:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger">
        <h4>Error loading dashboard</h4>
        <p>{error}</p>
        <button 
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          Reload Dashboard
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
      </div>
      
      <p className="dashboard-welcome">
        Welcome to your administration panel
      </p>
      
      {/* Stats Overview */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-value">{productCount}</div>
          <div className="stat-label">Total Products</div>
        </div>
        
        <div className="stat-card">
          <div className="stat-value">{userCount}</div>
          <div className="stat-label">Active Clients</div>
        </div>
      </div>
      
      {/* Main Cards */}
      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-body">
            <div className="card-icon">
              <FiBox />
            </div>
            <h3 className="card-title">Product Management</h3>
            <p className="card-text">
              Manage your product catalog and inventory
            </p>
            <Link to="/admin/gestion-articles" className="card-link">
              Manage Products
            </Link>
          </div>
        </div>
        
        <div className="dashboard-card">
          <div className="card-body">
            <div className="card-icon">
              <FiUsers />
            </div>
            <h3 className="card-title">Client Management</h3>
            <p className="card-text">
              View and manage customer accounts
            </p>
            <Link to="/admin/gestion-clients" className="card-link">
              Manage Clients
            </Link>
          </div>
        </div>
        
        <div className="dashboard-card">
          <div className="card-body">
            <div className="card-icon">
              <FiDollarSign />
            </div>
            <h3 className="card-title">Sales Management</h3>
            <p className="card-text">
              Analyze and manage sales transactions
            </p>
            <Link to="/admin/gestion-ventes" className="card-link">
              View Sales
            </Link>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-body">
            <div className="card-icon">
              {/* Using FiBox icon for categories as well, can be changed */}
              <FiBox />
            </div>
            <h3 className="card-title">Category Management</h3>
            <p className="card-text">
              Manage your product categories
            </p>
            <Link to="/admin/gestion-category" className="card-link">
              Manage Categories
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

const Dashboard = () => {
  return (
    <Container className="admin-dashboard">
      <DashboardErrorBoundary>
        <DashboardContent />
      </DashboardErrorBoundary>
    </Container>
  );
};

export default Dashboard;