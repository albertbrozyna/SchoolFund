import React, {useEffect} from 'react';
import './addClient.css';
import AddClientForm from './AddClientForm.jsx';
import TopNavbar from "../../NavBar.jsx";

function AddClient() {
    useEffect(() => {
        document.body.classList.add('add-client-bg');

        return () => {
            document.body.classList.remove('add-client-bg');
        };
    }, []);

    return (
        <div className="d-flex align-items-center justify-content-center vh-100">
            <TopNavbar />
            <AddClientForm />
        </div>
    );
}

export default AddClient;