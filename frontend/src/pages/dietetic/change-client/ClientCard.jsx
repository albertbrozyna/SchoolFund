import React, { useState } from 'react';
import { Card, Button, Modal, Image } from 'react-bootstrap';
import { Trash, PersonFill } from 'react-bootstrap-icons';
import colors from '../../../constans/colors.js';
import theme from "../../../constans/theme.js";
import axios from 'axios';
import { CLIENT_API, DIETETIC_API } from '../../../constans/config.js';

const ClientCard = ({ dietitianId, clientid, name, age, weight, height, selected, refreshClients, imageUrl }) => {
    const [showConfirm, setShowConfirm] = useState(false);
    const [imgError, setImgError] = useState(false);

    const onDelete = async () => {
        try {
            await axios.delete(`${DIETETIC_API}/delete`, {
                withCredentials: true,
                params: {
                    dietitianId: dietitianId,
                    clientId: clientid
                }
            });
            refreshClients();
        } catch (error) {
            console.error("Error deleting client:", error);
        }
    };

    const handleDeleteClick = () => setShowConfirm(true);
    const handleConfirmDelete = async () => {
        await onDelete();
        setShowConfirm(false);
    };
    const handleCancel = () => setShowConfirm(false);

    const avatarSrc = imageUrl ? `${imageUrl}?t=${Date.now()}` : null;

    return (
        <>
            <Card
                className="client-card px-4 py-3 shadow-sm"
                style={{
                    backgroundColor: colors.lightGray,
                    borderRadius: '16px',
                    border: selected ? '2px solid #32B032' : '1px solid black',
                    maxWidth: '900px',
                    margin: '0 auto',
                    width: '100%',
                    transition: 'border 0.2s ease-in-out',
                }}
            >
                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3" style={{ minWidth: '600px', width: '100%' }}>
                    <div className="user-icon d-flex align-items-center justify-content-center flex-shrink-0 bg-white">
                        {!imgError && avatarSrc ? (
                            <Image
                                src={avatarSrc}
                                roundedCircle
                                onError={() => setImgError(true)}
                                style={{
                                    width: 50,
                                    height: 50,
                                    objectFit: 'cover',
                                    border: '1px solid #ccc',
                                    cursor: 'pointer'
                                }}
                            />
                        ) : (
                            <PersonFill size={40} color="gray" />
                        )}
                    </div>

                    <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center w-100">
                        <div className="client-name mb-2 mb-md-0 me-md-5" style={{ fontSize: theme.fontSizes.large, fontFamily: theme.fonts.body }}>
                            <strong>{name}</strong>
                        </div>
                        <div className="client-data text-start" style={{ fontSize: theme.fontSizes.base, fontFamily: theme.fonts.body, fontWeight: 500, color: 'black' }}>
                            <div>Age: <span style={{ fontWeight: 600 }}>{age}</span></div>
                            <div>Weight: <span style={{ fontWeight: 600 }}>{weight ? `${weight} kg` : 'N/A'}</span></div>
                            <div>Height: <span style={{ fontWeight: 600 }}>{height ? `${height} cm` : 'N/A'}</span></div>
                        </div>
                    </div>

                    <div className="flex-shrink-0">
                        <Button variant="link" className="p-0" onClick={handleDeleteClick}>
                            <Trash size={30} color="#DA1B1B" />
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Confirmation Modal */}
            <Modal show={showConfirm} onHide={handleCancel} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body>Are you sure you want to delete this client?</Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
                    <Button variant="danger" onClick={handleConfirmDelete}>Yes, Delete</Button>
                </Modal.Footer>
            </Modal>

            <style>{`
                .user-icon {
                    width: 56px;
                    height: 56px;
                    border-radius: 50%;
                    border: 1px solid black;
                }
            `}</style>
        </>
    );
};

export default ClientCard;
