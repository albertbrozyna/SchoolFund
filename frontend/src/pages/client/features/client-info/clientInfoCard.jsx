import React, {useState, useEffect, useRef} from 'react';
import {Card, Row, Col, Form, Button, Image, ListGroup, Spinner} from 'react-bootstrap';
import axios from 'axios';
import {CLIENT_API, PRODUCT_API} from "../../../../constans/config";
import {PersonFill} from "react-bootstrap-icons";

// Card on User
const ClientInfoCard = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [imgError, setImgError] = useState(false);

    const [allergies, setAllergies] = useState([]);
    const [productSearchTerm, setProductSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const [editingInfo, setEditingInfo] = useState(false);
    const [additionalInfoValue, setAdditionalInfoValue] = useState('');

    const [editingHeight, setEditingHeight] = useState(false);
    const [heightValue, setHeightValue] = useState('');
    const fileInputRef = useRef();

    const cleanUserForUpdate = (user) => {
        const {
            accountNonExpired,
            accountNonLocked,
            authorities,
            credentialsNonExpired,
            enabled,
            age,
            ...allowedFields
        } = user;

        return allowedFields;
    };

    const productApi = axios.create({
        baseURL: PRODUCT_API,
        timeout: 5000
    });


    const saveData = async (override = {}) => {
        const cleanedUser = cleanUserForUpdate(user);
        const payload = {
            ...cleanedUser,
            height: heightValue,
            additionalInfo: additionalInfoValue,
            allergies: override.allergies || allergies
        };

        console.log("payload", payload);

        await axios.put(`${CLIENT_API}/update`, payload, {withCredentials: true});
    }


    const removeProductFromAllergies = async (productID) => {
        const updatedAllergies = allergies.filter(p => p.productID !== productID);

        setAllergies(updatedAllergies);
        try {
            await saveData({allergies: updatedAllergies});
            setUser(prev => ({...prev, allergies: updatedAllergies}));
        } catch (err) {
            console.error("Failed to save after removing allergy", err);
            setError({message: "Failed to save allergy removal", isInfo: false});
        }
    };


    const calculateAge = (dateString) => {
        const birthDate = new Date(dateString);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    useEffect(() => {
        const fetchClientInfo = async () => {
            try {
                const userLS = JSON.parse(localStorage.getItem('user'));
                if (!userLS) new Error("Missing user info");

                const response = await axios.get(CLIENT_API, {
                    withCredentials: true,
                    params: {clientId: userLS.id}
                });

                console.log(response.data)

                const age = response.data.dateOfBirth ? calculateAge(response.data.dateOfBirth) : '';
                const avatarUrl = `${CLIENT_API}/avatar/${response.data.id}`;

                setUser({...response.data, age: age, avatarUrl: avatarUrl});
                setHeightValue(response.data.height || '');
                setAdditionalInfoValue(response.data.additionalInfo || '');
                console.log(user)

                setAllergies(response.data.allergies || []);
                console.log(response.data.allergies)
            } catch (err) {
                setError(err.message || 'Failed to fetch client info');
            } finally {
                setLoading(false);
            }
        };

        fetchClientInfo();
    }, []);

    // Obsługa wyszukiwania produktów
    const handleSearchChange = async (e) => {
        const term = e.target.value;
        setProductSearchTerm(term);
        setError(null);

        if (term.length < 3) {
            setSearchResults([]);
            return;
        }

        try {
            setIsSearching(true);
            const response = await productApi.get("/search", {
                params: {query: term}
            });

            if (response.data.length === 0) {
                setError({message: `No products found for "${term}"`, isInfo: true});
                setSearchResults([]);
            } else {
                setError(null);
                setSearchResults(response.data);
            }
        } catch (err) {
            setError({
                message: err.response?.data?.message || 'Failed to search products',
                status: err.response?.status
            });
            setSearchResults([]);
        } finally {
            setIsSearching(false);
        }
    };

    const addProductToAllergies = async (product) => {
        const updatedAllergies = [
            ...allergies.filter(p => p.productID !== product.productID),
            product
        ];

        setAllergies(updatedAllergies);
        setProductSearchTerm('');
        setSearchResults([]);
        setError({message: 'Product added to allergies list', isInfo: true});

        try {
            await saveData({allergies: updatedAllergies});
            setUser(prev => ({...prev, allergies: updatedAllergies}));
        } catch (err) {
            console.error("Failed to save after adding allergy", err);
            setError({message: "Failed to save allergy update", isInfo: false});
        }
    };


    const handleHeightSave = async () => {
        try {
            await saveData();
            setUser(prev => ({
                ...prev,
                height: heightValue,
                allergies: allergies,
                additionalInfo: additionalInfoValue
            }));
            setEditingHeight(false);
        } catch (err) {
            alert("Failed to update height");
            console.error(err);
        }
    };

    const handleAdditionalInfoSave = async () => {
        try {
            await saveData();
            setUser(prev => ({...prev, additionalInfo: additionalInfoValue, allergies: allergies}));
            setEditingInfo(false);
        } catch (err) {
            alert("Failed to update additional info");
            console.error(err);
        }
    };

    const handleAvatarClick = () => {
        fileInputRef.current.click();
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append("avatar", file);
        formData.append("clientId", user.id);

        try {
            await axios.post(`${CLIENT_API}/upload-avatar`, formData, {
                headers: {'Content-Type': 'multipart/form-data'},
                withCredentials: true,
            });

            setUser(prev => ({
                ...prev,
                avatarUrl: `${CLIENT_API}/avatar/${prev.id}?t=${Date.now()}`
            }));
            setImgError(false);
        } catch (err) {
            alert("Failed to upload avatar");
            console.error(err);
        }
    };

    if (loading) return <p>Loading client info...</p>;
    if (error && !error.isInfo) return <p>Error: {error.message || error}</p>;

    return (
        <Card className="p-4 shadow-sm mb-4" style={{height: "auto"}}>
            <div className="d-flex align-items-center flex-column text-center mb-3">
                <div style={{position: 'relative', width: 100, height: 100}} onClick={handleAvatarClick}>
                    {!imgError && user.avatarUrl ? (
                        <Image
                            src={user.avatarUrl}
                            roundedCircle
                            style={{
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                border: '2px solid #ccc',
                                cursor: 'pointer'
                            }}
                            alt="avatar"
                            onError={() => setImgError(true)}
                        />
                    ) : (
                        <PersonFill size={110} color="gray"/>
                    )}

                    <img
                        src="../src/icons/edit-avatar.png"
                        alt="Edit avatar"
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            right: 0,
                            width: 24,
                            height: 24,
                            backgroundColor: 'white',
                            borderRadius: '50%',
                            border: '1px solid #ccc',
                            padding: 2
                        }}
                    />

                    <Form.Control
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        style={{display: 'none'}}
                        onChange={handleAvatarChange}
                    />
                </div>

                <h3 className="mt-2">{user.firstName} {user.lastName}</h3>
            </div>

            <hr className="border-success"/>

            <Row className="mb-3">
                <Col>
                    <Form.Label>Date of Birth</Form.Label>
                    <Form.Control value={user.dateOfBirth || ''} disabled/>
                </Col>
            </Row>

            <Row className="mb-3">
                <Col>
                    <Form.Label>Gender</Form.Label>
                    <Form.Control value={user.gender || ''} disabled/>
                </Col>
                <Col>
                    <Form.Label>Age</Form.Label>
                    <Form.Control value={user.age || ''} disabled/>
                </Col>
            </Row>

            <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control value={user.email || ''} disabled/>
            </Form.Group>

            <Row className="mb-4 align-items-end">
                <Col>
                    <Form.Label>Weight</Form.Label>
                    <Form.Control value={user.weight != null ? `${user.weight} kg` : 'N/A'} disabled/>
                </Col>
                <Col>
                    <Form.Label>Height</Form.Label>
                    {editingHeight ? (
                        <div className="d-flex">
                            <Form.Control
                                type="number"
                                value={heightValue}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (val === '0') {
                                        setHeightValue('');
                                    } else {
                                        setHeightValue(val === '' ? '' : String(Number(val)));
                                    }
                                }}
                                placeholder="N/A"
                            />
                            <Button
                                variant="success"
                                className="ms-2"
                                onClick={handleHeightSave}
                            >
                                Save
                            </Button>
                        </div>
                    ) : (
                        <div className="d-flex">
                            <Form.Control
                                value={user.height ? `${user.height} cm` : 'N/A'}
                                disabled
                            />
                            <Button
                                variant="outline-primary"
                                className="ms-2"
                                onClick={() => {
                                    setEditingHeight(true);
                                    setHeightValue(user.height && user.height !== 0 ? String(user.height) : '');
                                }}
                            >
                                Edit
                            </Button>

                        </div>
                    )}

                </Col>
            </Row>

            <h5 className="border-bottom border-danger pb-2 text-center">Allergies:</h5>
            {/* Pole wyszukiwania produktów */}
            <Form.Group className="mb-3">
                <Form.Label>Search Products to Add Allergy</Form.Label>
                <Form.Control
                    type="text"
                    value={productSearchTerm}
                    onChange={handleSearchChange}
                    placeholder="Start typing product name..."
                />
            </Form.Group>

            {/* Wyniki wyszukiwania */}
            {isSearching && <Spinner animation="border" size="sm"/>}
            {searchResults.length > 0 && (
                <ListGroup className="mb-1" style={{maxHeight: '150px', overflowY: 'auto'}}>
                    {searchResults.map(product => (
                        <ListGroup.Item
                            className="m-0 ps-3 py-2"
                            action
                            key={product.productID}
                            onClick={() => addProductToAllergies(product)}
                        >
                            {product.name || product.productName || 'Unnamed product'}
                        </ListGroup.Item>
                    ))}
                </ListGroup>
            )}

            <hr className="mb-4"
                style={{border: 'none', borderTop: '1px dashed gray', height: 0, opacity: 1}}/>

            {
                allergies.length === 0 ? (
                    <></>
                ) : (
                    <ListGroup className="mb-3">
                        {allergies.map(product => (
                            <ListGroup.Item
                                key={product.productID}
                                className="d-flex justify-content-between align-items-center ps-3 mb-0"
                            >
                                {product.name || product.productName || `Product ID: ${product.productID}`}
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => removeProductFromAllergies(product.productID)}
                                >
                                    Delete
                                </Button>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>


                )
            }

            <h5 className="border-bottom border-primary pb-1 text-center">Additional info:</h5>

            {
                editingInfo ? (
                    <div className="d-flex mb-3">
                        <Form.Control
                            as="textarea"
                            className="me-2"
                            rows={3}
                            value={additionalInfoValue}
                            onChange={(e) => setAdditionalInfoValue(e.target.value)}
                        />
                        <Button
                            variant="success"
                            style={{height: "min-content"}}
                            className="m-0 ps-2 pe-2"
                            onClick={handleAdditionalInfoSave}
                        >
                            Save
                        </Button>
                    </div>
                ) : (
                    <div className="d-flex">
                        <Card
                            className="px-3 py-2 mb-3 me-2 bg-light flex-grow-1">{user.additionalInfo || "No additional info"}</Card>
                        <Button
                            variant="outline-primary"
                            style={{height: "min-content"}}
                            className="m-0 ps-2 pe-2"
                            onClick={() => {
                                setEditingInfo(true);
                                setAdditionalInfoValue(user.additionalInfo || "");
                            }}
                        >
                            Edit
                        </Button>
                    </div>
                )
            }

        </Card>
    )
        ;
};

export default ClientInfoCard;
