import React, {useEffect, useState} from 'react';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {Label} from './ui/label';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Parent} from '../types';
import {storage, generateId} from '../lib/storage';
import {toast} from 'sonner';
import {GraduationCap} from 'lucide-react';

interface AuthPageProps {
    onLogin: (parent: Parent) => void;
}

export function AuthPage({onLogin}: AuthPageProps) {
    const [isRegister, setIsRegister] = useState(false);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [dateOfBirth, setDateOfBirth] = useState('');


    useEffect(() => {
        const handlePopState = () => {
            setIsRegister(false);
        };

        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!email.trim() || !password.trim()) {
            toast.error('Please fill in all required fields');
            return;
        }

        const parents = storage.getParents();
        const existingParent = parents.find(p => p.email === email);

        if (isRegister) {
            if (existingParent) {
                toast.error('Email already registered. Please login instead.');
                return;
            }

            if (!firstName.trim() || !lastName.trim()) {
                toast.error('Please enter your first and last name.');
                return;
            }

            if (password !== confirmPassword) {
                toast.error('Passwords do not match');
                return;
            }

            if (password.length < 6) {
                toast.error('Password must be at least 6 characters');
                return;
            }

            if (!phone.trim()) {
                toast.error('Please enter your phone number');
                return;
            }

            const newParent: Parent = {
                id: generateId(),
                name: firstName+" "+lastName,
                email,
                balance: 0,
                dateOfBirth: dateOfBirth || "30-04-2002",
                phone: phone || "123456789",
                createdAt: new Date().toISOString(),
            };

            storage.addParent(newParent);
            storage.setCurrentParent(newParent);
            onLogin(newParent);
            toast.success('Account created successfully!');
        } else {
            if (!existingParent) {
                toast.error('Email not found. Please register first.');
                return;
            }

            storage.setCurrentParent(existingParent);
            onLogin(existingParent);
            toast.success('Welcome back!');
        }
    };

    const toggleMode = () => {
        const newMode = !isRegister;
        setIsRegister(newMode);

        if (newMode) {
            window.history.pushState({ page: 'register' }, '', '');
        }

        setFirstName('');
        setLastName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setPhone('');
        setDateOfBirth('');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <Card className="w-full max-w-md bg-white">
                <CardHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center">
                            <GraduationCap className="w-8 h-8 text-white"/>
                        </div>
                    </div>
                    <CardTitle>{isRegister ? 'Create Account' : 'Welcome Back'}</CardTitle>
                    <CardDescription className="text-gray-500">
                        {isRegister
                            ? 'Register as a parent to manage your children\'s class finances'
                            : 'Login to manage your children\'s class finances'
                        }
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {/* Email Field */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        {/* Name Field (Register only) */}
                        {isRegister && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="name">First Name</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        placeholder="Enter your first name"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="name">Last Name</Label>
                                    <Input
                                        id="name"
                                        type="text"
                                        placeholder="Enter your last name"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        required
                                    />
                                </div>
                            </>
                        )}

                        {/* Password Field */}
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder={isRegister ? "Create a password (min. 6 characters)" : "Enter your password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        {/* Confirm Password Field (Register only) */}
                        {isRegister && (
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="Re-enter your password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        )}

                        {isRegister && (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="phone">Phone Number</Label>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        placeholder="Enter your phone number"
                                        value={phone}
                                        onChange={(e) => {
                                            const value = e.target.value.replace(/\D/g, '');
                                            setPhone(value)}}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="dob">Date of Birth</Label>
                                    <Input
                                        id="dob"
                                        type="date"
                                        value={dateOfBirth}
                                        onChange={(e) => setDateOfBirth(e.target.value)}
                                    />
                                </div>
                            </>
                        )}

                        <Button
                            onClick={handleSubmit}
                            className="w-full bg-black text-white hover:bg-gray-800"
                        >
                            {isRegister ? 'Create Account' : 'Login'}
                        </Button>

                        <div className="text-center text-sm text-gray-600">
                            {isRegister ? (
                                <>
                                    Already have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={toggleMode}
                                        className="text-blue-600 hover:underline font-medium"
                                    >
                                        Login here
                                    </button>
                                </>
                            ) : (
                                <>
                                    Don't have an account?{' '}
                                    <button
                                        type="button"
                                        onClick={toggleMode}
                                        className="text-blue-600 hover:underline font-medium"
                                    >
                                        Register here
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}