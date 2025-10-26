import React, { useEffect, useState } from 'react';
import { Card, Spinner } from 'react-bootstrap';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getClientReports } from '../../../client/features/client-info/clientReportService.js';
import { format } from 'date-fns';
import colors from "../../../../constans/colors.js";

const WeightProgressChart = () => {
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchWeightData = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('selectedClient'));
                const reports = await getClientReports(user);

                const weightData = reports
                    .filter(report => report.weightKg) // Only include reports with weight data
                    .sort((a, b) => new Date(a.date) - new Date(b.date)) // Sort by date ascending
                    .map(report => ({
                        date: format(new Date(report.date), 'MMM dd HH:mm'),
                        fullDate: format(new Date(report.date), 'yyyy-MM-dd HH:mm'),
                        weight: parseFloat(report.weightKg),
                        reportId: report.id
                    }));

                setChartData(weightData);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchWeightData();
    }, []);

    // Custom tooltip component
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white p-2 border rounded shadow">
                    <p className="mb-1"><strong>Date:</strong> {data.fullDate}</p>
                    <p className="mb-0"><strong>Weight:</strong> {data.weight} kg</p>
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <Card className="p-4 shadow-sm">
                <div className="text-center">
                    <Spinner animation="border" variant="primary" />
                    <p className="mt-2">Loading weight progress...</p>
                </div>
            </Card>
        );
    }

    if (error) {
        return (
            <Card className="p-4 shadow-sm">
                <div className="text-danger text-center">
                    <h6>Error loading weight data</h6>
                    <p>{error}</p>
                </div>
            </Card>
        );
    }

    if (chartData.length === 0) {
        return (
            <Card className="p-4 shadow-sm mb-3" style={{height: "min-content"}}>
                <h5 className="text-center mb-3" style={{ color: colors?.primary_red || '#531ECE'}}>
                    Weight Progress
                </h5>
                <div className="text-center text-muted">
                    <p>No weight data available yet.</p>
                    <p>Add some reports to see your progress!</p>
                </div>
            </Card>
        );
    }

    // Calculate weight change
    const firstWeight = chartData[0]?.weight;
    const lastWeight = chartData[chartData.length - 1]?.weight;
    const weightChange = lastWeight - firstWeight;
    const weightChangeText = weightChange > 0 ? `+${weightChange.toFixed(1)}` : weightChange.toFixed(1);

    return (
        <Card className="p-4 shadow-sm mb-3" style={{height: "min-content"}}>
            <h5 className="text-center mb-3" style={{ color: colors?.primary_red || '#531ECE' }}>
                Weight Progress
            </h5>

            {/* Summary stats */}
            <div className="row mb-3">
                <div className="col-4 text-center">
                    <div className="small text-muted">Current</div>
                    <div className="fw-bold">{lastWeight} kg</div>
                </div>
                <div className="col-4 text-center">
                    <div className="small text-muted">Change</div>
                    <div className={`fw-bold ${weightChange >= 0 ? 'text-danger' : 'text-success'}`}>
                        {weightChangeText} kg
                    </div>
                </div>
                <div className="col-4 text-center">
                    <div className="small text-muted">Reports</div>
                    <div className="fw-bold">{chartData.length}</div>
                </div>
            </div>

            {/* Chart */}
            <div style={{ width: '100%', height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={chartData}
                        margin={{
                            top: 5,
                            right: 30,
                            left: 20,
                            bottom: 15,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                            dataKey="date"
                            fontSize={12}
                            tick={{ fontSize: 12 }}
                            label={{ value: 'Weight (kg)', position: 'insideBottom', offset: "-10"}}
                        />

                        <YAxis
                            domain={['dataMin - 2', 'dataMax + 2']}
                            fontSize={12}
                            tick={{ fontSize: 12 }}
                            label={{ value: 'Weight (kg)', angle: -90, position: 'insideLeft' }}
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Line
                            type="monotone"
                            dataKey="weight"
                            stroke={colors?.primary_green || '#28a745'}
                            strokeWidth={3}
                            dot={{
                                fill: colors?.primary_green || '#28a745',
                                strokeWidth: 2,
                                r: 4
                            }}
                            activeDot={{
                                r: 6,
                                fill: colors?.primary_red || '#dc3545'
                            }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};

export default WeightProgressChart;