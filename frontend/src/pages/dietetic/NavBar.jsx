import React from 'react';
import {Navbar, Nav, Dropdown} from 'react-bootstrap';
import { PersonCircle } from 'react-bootstrap-icons';
import { useNavigate, useLocation } from 'react-router-dom';
import colors from '../../constans/colors.js';
import theme from "../../constans/theme.js";

const TopNavbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { label: 'Meals plan', route: '/mealsPlan' },
        { label: 'Client info', route: '/clientInfo' },
        { label: 'Diets', route: '/diets' },
        { label: 'Recipes', route: '/recipes' },
        { label: 'Change client', route: '/changeClient' },
    ];

    const handleLogoClick = () => {
        const user = localStorage.getItem("user");
        if (user) {
            navigate("/changeClient");
        } else {
            navigate("/");
        }
    };

    return (
        <Navbar
            bg="white"
            fixed="top"
            className="border-bottom w-100 m-0 px-4 d-flex align-items-center justify-content-between"
        >
            <Navbar.Brand
                style={{
                    fontSize: '3rem',
                    fontWeight: 'bold',
                    fontStyle: 'italic',
                    cursor: 'pointer',
                }}
                onClick={handleLogoClick}
            >
                <span style={{ color: '#DA1B1B' }}>Dietitian</span>
                <span style={{ color: '#32B032' }}>+</span>
            </Navbar.Brand>

            <Nav className="d-flex ms-auto me-5" style={{ gap: '3rem' }}>
                {navItems.map(({ label, route }) => (
                    <Nav.Link
                        key={label}
                        onClick={() => navigate(route)}
                        className={`nav-item-custom ${location.pathname === route ? 'active-nav' : ''}`}
                        style={{
                            color: colors.primary_green,
                            fontWeight: 500,
                            fontSize: theme.fontSizes.large,
                            fontFamily: theme.fonts.heading,
                            padding: '0.5rem 0.75rem',
                        }}
                    >
                        {label}
                    </Nav.Link>
                ))}
            </Nav>

            <Dropdown className="me-4">
                <Dropdown.Toggle variant="link" bsPrefix="p-0 border-0 bg-transparent">
                    <PersonCircle size={60} color={colors.lightGray} />
                </Dropdown.Toggle>

                <Dropdown.Menu align="end">
                    <Dropdown.Item onClick={() => {
                        localStorage.removeItem('user');
                        localStorage.removeItem('selectedClient');
                        localStorage.removeItem('token');
                        navigate('/');
                    }}>
                        Logout
                    </Dropdown.Item>
                </Dropdown.Menu>
            </Dropdown>


            <style>{`
        .nav-item-custom {
          position: relative;
          transition: color 0.2s ease;
        }

        .nav-item-custom.active-nav::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -6px;
          width: 100%;
          height: 4px;
          background-color: #DA1B1B;
          border-radius: 2px;
        }

        .nav-item-custom:hover {
          color: #228B22;
        }
      `}</style>
        </Navbar>
    );
};

export default TopNavbar;
