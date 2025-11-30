import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Parent } from '../types';
import { storage, generateId } from '../lib/storage';
import { toast } from 'sonner';
import { GraduationCap } from 'lucide-react';

interface AuthPageProps {
  onLogin: (parent: Parent) => void;
}

export function AuthPage({ onLogin }: AuthPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    // Check if email already exists
    const parents = storage.getParents();
    const existingParent = parents.find(p => p.email === email);

    if (existingParent) {
      // Login existing user
      storage.setCurrentParent(existingParent);
      onLogin(existingParent);
      toast.success('Welcome back!');
    } else {
      // Register new parent
      const newParent: Parent = {
        id: generateId(),
        name,
        email,
        balance: 0,
        dateOfBirth: "30-04-2002",
        phone: "123456789",
        createdAt: new Date().toISOString(),
        isAdmin: (name == "Admin")
      };

      storage.addParent(newParent);
      onLogin(newParent);
      toast.success('Account created successfully!');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md bg-white">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <GraduationCap className="w-16 h-16 text-primary-foreground bg-black text-white p-4 rounded-full" />
            </div>
          </div>
          <CardTitle>Welcome to SchoolMoney</CardTitle>
          <CardDescription className="text-gray-500">
            Register or login as a parent to manage your children's class finances
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                placeholder="Enter your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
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
            <Button type="submit" className="w-full bg-black text-white">
              Continue as Parent
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
