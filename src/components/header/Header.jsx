import React from "react";
import { Link } from "react-router-dom"; // assuming you use react-router for navigation
import "./header.css";
import { useState } from "react";
import { useEffect } from "react";

const Header = () => {
  const [company, setCompany] = useState(null);

  useEffect(() => {
    const fetchCompany = () => {
      fetch("http://localhost:3001/company")
        .then((res) => res.json())
        .then(setCompany);
    };

    fetchCompany();

    window.addEventListener("companyUpdated", fetchCompany);

    return () => {
      window.removeEventListener("companyUpdated", fetchCompany);
    };
  }, []);

  return (
    <header className="header-bar">
      <div className="header-left">
        {company?.logo && (
          <img
            style={{
              height: "50px",
              width: "50px",
              borderRadius: "50%", // for circular shape
              margin: "5px",
            }}
            src={`http://localhost:3001/${company.logo}`}
            alt="Company Logo"
            className="company-logo"
          />
        )}
        <h1>{company?.name || "RashId"}</h1>
      </div>
      <nav className="header-right">
        <Link to="/" className="nav-link">
          Order
        </Link>
        <Link to="/items" className="nav-link">
          Items
        </Link>
        <Link to="/purchases" className="nav-link">
          Purchases
        </Link>
        <Link to="/sales" className="nav-link">
          Sales
        </Link>
        <Link to="/purchase-records" className="nav-link">
          Purchase Records
        </Link>
        <Link to="/settings" className="nav-link">
          Settings
        </Link>
      </nav>
    </header>
  );
};

export default Header;
