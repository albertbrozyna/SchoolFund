import React from 'react';
import {Card, ListGroup} from 'react-bootstrap';

const CreateAccountInfo = () => {
    const items = [
        "👨‍🍳 Personalized Meal Plans - Get customized diet plans tailored to your goals and dietary preferences",
        "👨‍🍳 Progress Tracking – Monitor your weight, calories, and nutritional intake to stay on track.",
        "👨‍🍳 Expert Guidance – Connect with professional dietitians for advice and support.",
        "👨‍🍳 Exclusive Resources – Access healthy recipes, meal prep tips, and educational content."
    ];

    return (
        <Card className="p-4 shadow-sm" style={{height: "auto", margin: "auto"}}>
            <h2 className="text-center mb-4">Create Account</h2>
            <p className="text-center">What will you get?</p>
            <ListGroup variant="flush">
                {items.map((text, idx) => (
                    <ListGroup.Item key={idx} className="p-3">
                        {text}
                    </ListGroup.Item>
                ))}
            </ListGroup>
        </Card>
    );
};

export default CreateAccountInfo;
