import React, { useEffect, useState } from 'react';
import { Navbar, Nav, Dropdown, Image } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import colors from '../../../constans/colors.js';
import theme from '../../../constans/theme.js';
import { CLIENT_API } from "../../../constans/config.js";
import { PersonFill } from 'react-bootstrap-icons';

const ClientTopNavbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [avatarUrl, setAvatarUrl] = useState(null);
    const [avatarError, setAvatarError] = useState(false);

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            setAvatarUrl(`${CLIENT_API}/avatar/${user.id}`);
            setAvatarError(false); // reset error on new avatar URL
        }
    }, []);

    const navItems = [
        { label: 'Meals plan', route: '/clientMealPlan' },
        { label: 'My info', route: '/client/my-info' },
        { label: 'Shopping list', route: '/shoppingList' },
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
                <span style={{ color: '#DA1B1B' }}>Dietetician</span>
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
                    {avatarUrl && !avatarError ? (
                        <Image
                            src={`${avatarUrl}?t=${Date.now()}`}
                            roundedCircle
                            style={{
                                width: 50,
                                height: 50,
                                objectFit: 'cover',
                                border: '2px solid #ccc',
                                cursor: 'pointer'
                            }}
                            onError={() => setAvatarError(true)}
                            alt="avatar"
                        />
                    ) : (
                        <PersonFill size={50} color="gray" style={{ cursor: 'pointer', border: '2px solid #ccc', borderRadius: '50%', padding: 2 }} />
                    )}
                </Dropdown.Toggle>

                <Dropdown.Menu align="end">
                    <Dropdown.Item onClick={() => {
                        localStorage.removeItem('user');
                        navigate('/');
                    }}>
                        Wyloguj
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

export default ClientTopNavbar;
