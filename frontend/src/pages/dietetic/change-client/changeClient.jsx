import React from 'react';
import './changeClient.css';
import TopNavbar from '../NavBar.jsx';
import ClientList from './ClientList.jsx';
import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect } from 'react';

function ChangeClient() {
    useEffect(() => {
        document.body.classList.add('change-client-bg');

        return () => {
            document.body.classList.remove('change-client-bg');
        };
    }, []);

    return (
        <>
            <TopNavbar />
            <div className="change-client-wrapper mt-5">
                <ClientList />
            </div>
        </>
    );
}

export default ChangeClient;
