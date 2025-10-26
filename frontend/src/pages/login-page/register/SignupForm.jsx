import React, { useState, useEffect } from 'react';
import { Form, Button, Row, Col, Card } from 'react-bootstrap';
import theme from "../../../constans/theme.js";

const SignupForm = ({
                      name, setName,
                      lastName, setLastName,
                      email, setEmail,
                      dateOfBirth, setDateOfBirth,
                      gender, setGender,
                      role, setRole,
                      password, setPassword,
                      confirmPassword, setConfirmPassword,
                      handleSubmit
                    }) => {
  // oddzielne stany dla dnia, miesiąca, roku (tak jak masz)
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  // nowy stan na błędy walidacji
  const [errors, setErrors] = useState({});

  const daysInMonth = (month, year) => {
    return new Date(year, month, 0).getDate();
  };

  const handleDateChange = (d, m, y) => {
    let dayNum = d ? parseInt(d, 10) : null;
    const monthNum = m ? parseInt(m, 10) : null;
    const yearNum = y ? parseInt(y, 10) : null;

    if (monthNum && yearNum && dayNum) {
      const maxDays = daysInMonth(monthNum, yearNum);
      if (dayNum > maxDays) {
        dayNum = maxDays;
      }
    }

    setDay(dayNum ? String(dayNum) : "");
    setMonth(m || "");
    setYear(y || "");
  };

  useEffect(() => {
    if (day && month && year) {
      const fullDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      setDateOfBirth(fullDate);
    } else {
      setDateOfBirth("");
    }
  }, [day, month, year]);

  // funkcja walidacji — sprawdza czy wszystkie pola mają wartości
  const validate = () => {
    const newErrors = {};

    const passwordRegex = {
      minLength: /.{8,}/,
      upperCase: /[A-Z]/,
      lowerCase: /[a-z]/,
      digit: /[0-9]/,
      specialChar: /[!@#$%^&*(),.?":{}|<>]/,
    };

    if (!name.trim()) newErrors.name = "First name is required";
    if (!lastName.trim()) newErrors.lastName = "Last name is required";
    if (!email.trim()) newErrors.email = "Email is required";
    if (!dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
    if (!gender) newErrors.gender = "Gender is required";
    if (!role) newErrors.role = "Role is required";

    if (!password) {
      newErrors.password = "Password is required";
    } else {
      if (!passwordRegex.minLength.test(password)) {
        newErrors.password = "Password must be at least 8 characters long";
      } else if (!passwordRegex.upperCase.test(password)) {
        newErrors.password = "Password must contain at least one uppercase letter";
      } else if (!passwordRegex.lowerCase.test(password)) {
        newErrors.password = "Password must contain at least one lowercase letter";
      } else if (!passwordRegex.digit.test(password)) {
        newErrors.password = "Password must contain at least one number";
      } else if (!passwordRegex.specialChar.test(password)) {
        newErrors.password = "Password must contain at least one special character";
      }
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm your password";
    } else if (password && password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };


  // nowy handler submit, który najpierw waliduje, a potem wywołuje oryginalny handleSubmit
  const onSubmit = (e) => {
    e.preventDefault();

    if (validate()) {
      handleSubmit(e);
    }
  };

  return (
      <Card className="p-4 shadow-sm">
        <h2 className="text-center text-success mb-4">Sign up</h2>
        <Form onSubmit={onSubmit}>
          <Row>
            <Col>
              <Form.Group controlId="firstName">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ backgroundColor: theme.colors.primary_lightgray }}
                    isInvalid={!!errors.name}
                />
                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
              </Form.Group>
            </Col>
            <Col>
              <Form.Group controlId="lastName">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    style={{ backgroundColor: theme.colors.primary_lightgray }}
                    isInvalid={!!errors.lastName}
                />
                <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row className="mt-3">
            <Form.Label>Date of Birth</Form.Label>
            <Col>
              <Form.Select
                  value={day}
                  onChange={(e) => handleDateChange(e.target.value, month, year)}
                  style={{ backgroundColor: theme.colors.primary_lightgray }}
                  isInvalid={!!errors.dateOfBirth}
                  defaultValue=""
              >
                <option value="" disabled hidden>Day</option>
                {[...Array(31)].map((_, i) => (
                    <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
                ))}
              </Form.Select>
              <Form.Control.Feedback type="invalid" style={{ display: errors.dateOfBirth ? 'block' : 'none' }}>
                {errors.dateOfBirth}
              </Form.Control.Feedback>
            </Col>

            <Col>
              <Form.Select
                  value={month}
                  onChange={(e) => handleDateChange(day, e.target.value, year)}
                  style={{ backgroundColor: theme.colors.primary_lightgray }}
                  isInvalid={!!errors.dateOfBirth}
                  defaultValue=""
              >
                <option value="" disabled hidden>Month</option>
                {[
                  '01', '02', '03', '04', '05', '06',
                  '07', '08', '09', '10', '11', '12'
                ].map((val, idx) => (
                    <option key={val} value={val}>
                      {new Date(0, idx).toLocaleString('en-US', { month: 'long' })}
                    </option>
                ))}
              </Form.Select>
            </Col>

            <Col>
              <Form.Select
                  value={year}
                  onChange={(e) => handleDateChange(day, month, e.target.value)}
                  style={{ backgroundColor: theme.colors.primary_lightgray }}
                  isInvalid={!!errors.dateOfBirth}
                  defaultValue=""
              >
                <option value="" disabled hidden>Year</option>
                {[...Array(100)].map((_, i) => {
                  const y = 2024 - i;
                  return <option key={y} value={y}>{y}</option>;
                })}
              </Form.Select>
            </Col>
          </Row>

          <Form.Group className="mt-3">
            <Form.Label>Gender</Form.Label>
            <div>
              <Form.Check
                  inline label="Female" name="gender" type="radio" value="Female"
                  checked={gender === "Female"}
                  onChange={() => setGender("Female")}
                  style={{ accentColor: theme.colors.primary_lightgray }}
                  isInvalid={!!errors.gender}
              />
              <Form.Check
                  inline label="Male" name="gender" type="radio" value="Male"
                  checked={gender === "Male"}
                  onChange={() => setGender("Male")}
                  style={{ accentColor: theme.colors.primary_lightgray }}
                  isInvalid={!!errors.gender}
              />
            </div>
            <Form.Control.Feedback type="invalid" style={{ display: errors.gender ? 'block' : 'none' }}>
              {errors.gender}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ backgroundColor: theme.colors.primary_lightgray }}
                isInvalid={!!errors.email}
            />
            <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>Role</Form.Label>
            <div>
              <Form.Check
                  inline label="Client" name="role" type="radio" value="Client"
                  checked={role === "Client"}
                  onChange={() => setRole("Client")}
                  isInvalid={!!errors.role}
              />
              <Form.Check
                  inline label="Dietetic" name="role" type="radio" value="Dietetic"
                  checked={role === "Dietetic"}
                  onChange={() => setRole("Dietetic")}
                  isInvalid={!!errors.role}
              />
            </div>
            <Form.Control.Feedback type="invalid" style={{ display: errors.role ? 'block' : 'none' }}>
              {errors.role}
            </Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>Password</Form.Label>
            <Form.Control
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ backgroundColor: theme.colors.primary_lightgray }}
                isInvalid={!!errors.password}
            />
            <Form.Control.Feedback type="invalid">{errors.password}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mt-3">
            <Form.Label>Retype password</Form.Label>
            <Form.Control
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{ backgroundColor: theme.colors.primary_lightgray }}
                isInvalid={!!errors.confirmPassword}
            />
            <Form.Control.Feedback type="invalid">{errors.confirmPassword}</Form.Control.Feedback>
          </Form.Group>

          <div className="d-grid mt-4">
            <Button
                variant="success"
                type="submit"
                style={{ backgroundColor: theme.colors.primary_green }}
            >
              Create account
            </Button>
          </div>
        </Form>
      </Card>
  );
};

export default SignupForm;
