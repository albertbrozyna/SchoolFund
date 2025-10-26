import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../../constans/config.js";
import axios from "axios";
import 'bootstrap/dist/css/bootstrap.min.css';
import TopLoginRegisterBar from '../TopLoginRegisterBar.jsx';
import { Container, Button } from 'react-bootstrap';
import colors from "../../../constans/colors.js";
import theme from "../../../constans/theme.js";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API_BASE_URL}/login`,
                {
                    email: email,
                    password: password,
                },
                {
                    withCredentials: true, // ważne, żeby wysyłać ciasteczka!
                }
            );

            if (response.status === 200) {
                // Jeśli backend nie zwraca usera w body, to zapiszemy komunikat
                console.log(response.data)
                setMessage("User logged successfully.");
                localStorage.setItem("user", JSON.stringify(response.data));

                // Navigate to client or dietitian
                if (response.data.role.toLowerCase() === "client") {
                    setTimeout(() => {
                        navigate("/client/my-info");
                    }, 2000);
                }else{
                    setTimeout(() => {
                        navigate("/changeClient");
                    }, 2000);
                }


            } else {
                setMessage("Email or password is incorrect.");
            }
        } catch (error) {
            if (error.response && error.response.status === 400) {
                setMessage("Email or password is incorrect.");
            } else {
                setMessage("Email or password is incorrect.");
            }
        }
    };


    const handleRegister = () => {
        navigate("/register");
    };

    return (
        <>
            <TopLoginRegisterBar activeButton={""}/>

            <Container
                fluid
                className="d-flex justify-content-center align-items-center"
                style={{
                    minHeight: "100vh",
                    backgroundImage: 'url("/images/login_bg.png")',
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                }}
            >
                <div
                    style={{
                        backgroundColor: "white",
                        width: "35%",
                        borderRadius: theme.borderRadius.regular,
                        padding: "30px",
                    }}
                >
                    <h1
                        style={{
                            textAlign: "center",
                            color: colors.primary_green,
                            fontWeight: "bold",
                            marginBottom: "20px",
                        }}
                    >
                        Logowanie
                    </h1>

                    <form onSubmit={handleSubmit}>
                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                marginBottom: "20px",
                            }}
                        >
                            <label>Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                style={{
                                    padding: "10px",
                                    borderRadius: theme.borderRadius.medium,
                                    border: `1px solid black`,
                                    backgroundColor:theme.colors.primary_lightgray,
                                    color: "black"
                                }}
                            />
                        </div>

                        <div
                            style={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                marginBottom: "20px",
                            }}
                        >
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                style={{
                                    padding: "10px",
                                    borderRadius: theme.borderRadius.medium,
                                    border: `1px solid black`,
                                    backgroundColor:theme.colors.primary_lightgray,
                                    color: "black"
                                }}
                            />
                        </div>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "center",
                                marginBottom: "20px",
                            }}
                        >
                            <Button
                                onClick={handleSubmit}
                                type="submit"
                                style={{
                                    backgroundColor: colors.primary_green,
                                    color: "white",
                                    width: "100%",
                                    padding: "12px",
                                    borderRadius: theme.borderRadius.medium,
                                    fontWeight: "bold",
                                }}
                            >
                                Login
                            </Button>
                        </div>
                    </form>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            marginTop: "20px",
                        }}
                    >
                        <p style={{ color: "blue" }}>{message}</p>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            marginTop: "20px",
                        }}
                    >


                        <span style={{ marginRight: "8px" }}>Not registered? </span>
                        <span>
                            <button
                            onClick={handleRegister}
                            style={{
                                background: "None",
                                color: theme.colors.primary_green,
                                border: "None",
                                cursor: "pointer",
                                margin:"0",
                                padding:"0"
                            }}
                        >
                             Create account
                        </button>
                        </span>



                    </div>
                </div>
            </Container>
        </>
    );
}

export default Login;
