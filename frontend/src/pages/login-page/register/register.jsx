import {useEffect, useState} from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Container, Row, Col, Alert } from "react-bootstrap";
import { API_BASE_URL } from "../../../constans/config.js";
import "bootstrap/dist/css/bootstrap.min.css";
import SignupForm from "./SignupForm.jsx";
import CreateAccountInfo from "./CreateAccountInfo.jsx";
import TopLoginRegisterBar from "../TopLoginRegisterBar.jsx"
import './register.css';

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    const userData = {
      firstName: name,
      lastName,
      dateOfBirth,
      gender,
      email,
      role,
      password,
    };

    try {
      const response = await axios.post(`${API_BASE_URL}/register`, userData);
      if (response.status === 201) {
        setMessage("Registered successfully.");
        setTimeout(() => {
          navigate("/");
        }, 2000);
      }
    } catch (error) {
      setMessage("Error: " + (error.response ? error.response.data : error.message));
    }
  };

  useEffect(() => {
    document.body.classList.add('register-bg');

    return () => {
      document.body.classList.remove('register-bg');
    };
  }, []);


  return (
    <>
      <TopLoginRegisterBar activeButton={"Register"}/>
      <Container className="register-container">
        <Row>
          <Col md={6}><SignupForm
            name={name}
            setName={setName}
            lastName={lastName}
            setLastName={setLastName}
            email={email}
            setEmail={setEmail}
            dateOfBirth={dateOfBirth}
            setDateOfBirth={setDateOfBirth}
            gender={gender}
            setGender={setGender}
            role={role}
            setRole={setRole}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            handleSubmit={handleRegister}
            /></Col>

          <Col md={6}>
            <Row>
              <CreateAccountInfo/>
            </Row>
              {message && (
                  <Row className="mt-3">
                    <Col md={12}>
                      <Alert variant={message.includes("successfully") ? "success" : "danger"} className="text-center">
                        {message}
                      </Alert>
                    </Col>
                  </Row>
              )}
          </Col>
        </Row>

      </Container>
    </>
  );

}

export default Register;
