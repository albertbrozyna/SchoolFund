import axios from 'axios';
import {REPORT_API} from "../../../../constans/config.js"

const reportApi = axios.create({
        baseURL: REPORT_API,
        timeout: 5000
    }
)


export const getClientReports = async (clientId) => {
    try {
        console.log(REPORT_API)
        console.log(clientId)
        const response = await reportApi.get(`${REPORT_API}`, {
                params: {clientId: clientId}
            }
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching reports:', error);
        throw error;
    }
};


export const getClientReport = async (reportId) => {
    try {
        const response = await reportApi.get(`/${reportId}`,
        );
        return response.data;
    } catch (error) {
        console.error('Error fetching client report:', error);
        throw error;
    }
};


export const deleteReport = async (reportId) => {
    try {
        const response = await reportApi.delete(`/${reportId}`);
        return response.data;
    } catch (error) {
        console.error('Error deleting report:', error);
        throw error;
    }
};