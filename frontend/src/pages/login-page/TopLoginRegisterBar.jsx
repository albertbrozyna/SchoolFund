import React from 'react';
import { Navbar, Container, Nav, Button } from 'react-bootstrap';
import { Link, Navigate } from 'react-router-dom';
import theme from "../../constans/theme.js";
import { useNavigate } from "react-router-dom";


const TopBar = ({ activeButton }) => {
    const navigate = useNavigate();

    const handleRegister = () => {
        navigate("/register");
    };
    
    const handleLogin = () => {
        navigate("/")
    };
    
    return (
        <Navbar expand="lg" className="bg-white border-bottom w-100 m-0 p-0" fixed="top">
            <Navbar.Brand className='ms-4 ' style={{ fontSize: "3rem", fontWeight: "bold", fontStyle: "italic" }} as={Link} to="/">
                <span style={{ color: "#DA1B1B" }}>Dietetician</span>
                <span style={{ color: "#32B032" }}>+</span>
            </Navbar.Brand>

            <Nav className="ms-auto w-100" style={{ marginRight: "50px" }}>
                <Container fluid className="d-flex justify-content-end align-items-center w-100" style={{ height: '100px' }}>
                    <div className="w-25 d-flex justify-content-between">
                        <div className="d-flex gap-2 w-100">
                            <Button

                                onClick={handleLogin}
                                variant="outline-primary"
                                style={{
                                    width: "100%",
                                    backgroundColor: activeButton === "register" ? theme.colors.primary_green : theme.colors.primary_lightgray,
                                    color: activeButton === "register" ? "white" : theme.colors.primary_green,
                                    fontSize: "1rem",
                                    fontWeight: "bold",
                                    padding: "7px 0",
                                    borderColor: "black"
                                }}
                            >
                                Login
                            </Button>
                            <Button
                                onClick={handleRegister}
                                variant="outline-primary"
                                style={{
                                    width: "100%",
                                    backgroundColor: activeButton === "register" ? theme.colors.primary_lightgray : theme.colors.primary_green,
                                    color: activeButton === "register" ? theme.colors.primary_green : "white",
                                    fontSize: "1rem",
                                    fontWeight: "bold",
                                    padding: "7px 0",
                                    borderColor: "black"
                                }}
                            >
                                Register
                            </Button>
                        </div>

                    </div>
                </Container>
            </Nav>
        </Navbar>
    );
};

export default TopBar;
