import React, { useState, useEffect, useRef } from "react";

import { Link, useNavigate } from "react-router-dom";
import { Container, Nav, Form, Button, Dropdown } from "react-bootstrap";
import "./header.css";
import { logoutUser, rechercherProduit } from "../../api/api";

const Header = () => {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const checkAuth = () => {
      const userData = localStorage.getItem('currentUser');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);

    // New effect to update cart count on localStorage change
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem('cart') || '[]');
      const count = cart.reduce((total, item) => total + (item.quantity || 1), 0);
      setCartCount(count);
    };

    updateCartCount();
    window.addEventListener('storage', updateCartCount);

    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('storage', updateCartCount);
    };
  }, []);

  useEffect(() => {
    // Close dropdown if clicked outside
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      localStorage.removeItem('currentUser');
      window.location.href = '/login';
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Debounce function to limit API calls
  const debounce = (func, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        func(...args);
      }, delay);
    };
  };

  const fetchSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }
    const result = await rechercherProduit(query.trim());
    if (result.error) {
      setSuggestions([]);
      setShowDropdown(false);
    } else {
      setSuggestions(result);
      setShowDropdown(true);
    }
  };

  // Debounced version of fetchSuggestions
  const debouncedFetchSuggestions = useRef(debounce(fetchSuggestions, 300)).current;

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    debouncedFetchSuggestions(value);
  };

  const handleSuggestionClick = (product) => {
    setSearchTerm(product.nom);
    setShowDropdown(false);
    navigate(`/produit/${product._id}`);
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      return;
    }
    const result = await rechercherProduit(searchTerm.trim());
    if (result.error) {
      alert(result.error);
    } else {
      // Navigate to products page with search results in state
      navigate({
        pathname: "/products",
        search: `?search=${encodeURIComponent(searchTerm.trim())}`,
        state: { searchResults: result },
      });
      setShowDropdown(false);
    }
  };

  return (
    <div className="header">
      <Container fluid className="d-flex align-items-center justify-content-between flex-wrap">
        <Link to="/" className="brand-name">
          <img
            src="/Music-note-2-01.jpg"
            alt="Logo"
            style={{ height: "40px", marginRight: "10px" }}
          />
          MusicShop
        </Link>

        <Nav className="d-flex align-items-center">
          <Nav.Link as={Link} to="/products" className="nav-link">
            Products
          </Nav.Link>
          <Nav.Link as={Link} to="/about" className="nav-link">
            About
          </Nav.Link>
          {user?.role === 'admin' && (
            <Nav.Link as={Link} to="/admin" className="nav-link">
              Dashboard
            </Nav.Link>
          )}
        </Nav>

        <div className="d-flex align-items-center flex-wrap" ref={dropdownRef} style={{ position: "relative" }}>
          <Form className="d-flex me-2" onSubmit={handleSearchSubmit} autoComplete="off">
            <Form.Control
              type="search"
              placeholder="Search products..."
              className="search-input"
              aria-label="Search"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => { if (suggestions.length > 0) setShowDropdown(true); }}
            />
            <Button variant="outline-secondary" className="search-btn" type="submit">
              Search
            </Button>
          </Form>
          {showDropdown && suggestions.length > 0 && (
            <ul className="search-dropdown list-group position-absolute" style={{ zIndex: 1000, width: "100%", maxHeight: "300px", overflowY: "auto" }}>
              {suggestions.map((product) => (
                <li
                  key={product._id}
                  className="list-group-item list-group-item-action d-flex align-items-center"
                  onClick={() => handleSuggestionClick(product)}
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={product.image}
                    alt={product.nom}
                    style={{ width: "40px", height: "40px", objectFit: "cover", marginRight: "10px", borderRadius: "4px" }}
                  />
                  <span>{product.nom}</span>
                </li>
              ))}
            </ul>
          )}

          <Nav className="d-flex align-items-center">
            <Nav.Link as={Link} to="/panier" className="cart-link">
              <img src="/CartLogo.png" alt="Shopping Cart" />
            </Nav.Link>
            {user ? (
              <Dropdown align="end">
                <Dropdown.Toggle variant="link" id="dropdown-user">
                  {user.Nom} {user.Prenom}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to="/profile">Profile</Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <Nav.Link as={Link} to="/login" className="login-link">
                Login
              </Nav.Link>
            )}
          </Nav>
        </div>
      </Container>
    </div>
  );
};

export default Header;
