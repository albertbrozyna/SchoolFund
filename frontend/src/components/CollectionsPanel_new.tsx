import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from './ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Collection, Parent, Class, Child, Payment, Transaction, Withdrawal } from '../types';
import { storage, generateId, generateIBAN } from '../lib/storage';
import { toast } from 'sonner';
import { Plus, Wallet, Copy, Check, DollarSign, Users, Upload, ArrowDownToLine, FileText, XCircle, RefreshCcw, ImageIcon } from 'lucide-react';
import { generateCollectionPDF, generateChildPDF, generateClassPDF } from '../lib/pdf-generator';

interface CollectionsPanelProps {
  currentParent: Parent;
  onBalanceUpdate: () => void;
}

export function CollectionsPanel({ currentParent, onBalanceUpdate }: CollectionsPanelProps) {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [myClasses, setMyClasses] = useState<Class[]>([]);
  const [allClasses, setAllClasses] = useState<Class[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
  const [collectionToClose, setCollectionToClose] = useState<Collection | null>(null);
  const [copiedIban, setCopiedIban] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Create collection form
  const [collectionName, setCollectionName] = useState('');
  const [collectionDescription, setCollectionDescription] = useState('');
  const [selectedClassId, setSelectedClassId] = useState('');
  const [amountPerChild, setAmountPerChild] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);

  // Payment form
  const [selectedChildId, setSelectedChildId] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

  // Withdrawal form
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [withdrawalDescription, setWithdrawalDescription] = useState('');
  const [isWithdrawalDialogOpen, setIsWithdrawalDialogOpen] = useState(false);

  // Refund form
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false);
  const [refundChildId, setRefundChildId] = useState('');

  useEffect(() => {
    loadData();
  }, [currentParent]);

  const loadData = () => {
    const allCollections = storage.getCollections();
    const allClassesData = storage.getClasses();
    const allChildren = storage.getChildren();
    const allPayments = storage.getPayments();
    const allWithdrawals = storage.getWithdrawals();

    const treasurerClasses = allClassesData.filter(c => c.treasurerId === currentParent.id);
    setMyClasses(treasurerClasses);

    const myChildren = allChildren.filter(c => c.parentId === currentParent.id);
    const myChildrenClassIds = myChildren
      .filter(c => c.classId && c.approved)
      .map(c => c.classId);
    const participatingClasses = allClassesData.filter(c => 
      myChildrenClassIds.includes(c.id)
    );

    setAllClasses([...new Set([...treasurerClasses, ...participatingClasses])]);
    setChildren(allChildren);
    setPayments(allPayments);
    setWithdrawals(allWithdrawals);

    const relevantClassIds = [...treasurerClasses.map(c => c.id), ...myChildrenClassIds];
    const relevantCollections = allCollections.filter(c => 
      relevantClassIds.includes(c.classId) && !c.isBlocked
    );
    setCollections(relevantCollections);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();

    if (!collectionName.trim() || !selectedClassId || !amountPerChild) {
      toast.error('Please fill in all required fields');
      return;
    }

    const newCollection: Collection = {
      id: generateId(),
      classId: selectedClassId,
      name: collectionName,
      description: collectionDescription,
      amountPerChild: parseFloat(amountPerChild),
      iban: generateIBAN(),
      image: uploadedImage || undefined,
      dueDate: dueDate || undefined,
      createdAt: new Date().toISOString(),
      active: true,
    };

    storage.addCollection(newCollection);
    loadData();
    
    setCollectionName('');
    setCollectionDescription('');
    setSelectedClassId('');
    setAmountPerChild('');
    setDueDate('');
    setUploadedImage(null);
    setIsCreateDialogOpen(false);
    
    toast.success('Collection created successfully!');
  };

  const handleMakePayment = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCollection || !selectedChildId || !paymentAmount) {
      toast.error('Please fill in all fields');
      return;
    }

    const amount = parseFloat(paymentAmount);
    if (amount <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    if (amount > currentParent.balance) {
      toast.error('Insufficient balance');
      return;
    }

    // Deduct from parent balance
    storage.updateParent(currentParent.id, { balance: currentParent.balance - amount });

    const newPayment: Payment = {
      id: generateId(),
      collectionId: selectedCollection.id,
      childId: selectedChildId,
      paidByParentId: currentParent.id,
      amount,
      createdAt: new Date().toISOString(),
    };

    storage.addPayment(newPayment);

    // Add transaction
    const transaction: Transaction = {
      id: generateId(),
      parentId: currentParent.id,
      type: 'payment',
      amount,
      description: `Payment for ${selectedCollection.name}`,
      collectionId: selectedCollection.id,
      createdAt: new Date().toISOString(),
    };
    storage.addTransaction(transaction);

    loadData();
    onBalanceUpdate();
    
    setSelectedChildId('');
    setPaymentAmount('');
    setIsPaymentDialogOpen(false);
    
    toast.success('Payment made successfully!');
  };

  const handleWithdrawal = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCollection || !withdrawalAmount || !withdrawalDescription) {
      toast.error('Please fill in all fields');
      return;
    }

    const amount = parseFloat(withdrawalAmount);
    if (amount <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    const collectionStats = getCollectionStats(selectedCollection);
    const availableAmount = collectionStats.totalPaid - getCollectionWithdrawals(selectedCollection.id);
    
    if (amount > availableAmount) {
      toast.error('Insufficient funds in collection');
      return;
    }

    const newWithdrawal: Withdrawal = {
      id: generateId(),
      collectionId: selectedCollection.id,
      treasurerId: currentParent.id,
      amount,
      description: withdrawalDescription,
      createdAt: new Date().toISOString(),
    };

    storage.addWithdrawal(newWithdrawal);
    loadData();
    
    setWithdrawalAmount('');
    setWithdrawalDescription('');
    setIsWithdrawalDialogOpen(false);
    
    toast.success(`Withdrawn $${amount.toFixed(2)} from collection`);
  };

  const handleCloseCollection = () => {
    if (!collectionToClose) return;

    // Get all payments for this collection
    const collectionPayments = payments.filter(p => p.collectionId === collectionToClose.id);
    
    // Group payments by parent
    const paymentsByParent: { [key: string]: number } = {};
    collectionPayments.forEach(payment => {
      if (!paymentsByParent[payment.paidByParentId]) {
        paymentsByParent[payment.paidByParentId] = 0;
      }
      paymentsByParent[payment.paidByParentId] += payment.amount;
    });

    // Refund all parents
    Object.entries(paymentsByParent).forEach(([parentId, amount]) => {
      const parent = storage.getParents().find(p => p.id === parentId);
      if (parent) {
        storage.updateParent(parentId, { balance: parent.balance + amount });
        
        const transaction: Transaction = {
          id: generateId(),
          parentId,
          type: 'refund',
          amount,
          description: `Refund from closed collection: ${collectionToClose.name}`,
          collectionId: collectionToClose.id,
          createdAt: new Date().toISOString(),
        };
        storage.addTransaction(transaction);
      }
    });

    // Close the collection
    storage.updateCollection(collectionToClose.id, { active: false });
    
    loadData();
    onBalanceUpdate();
    setCollectionToClose(null);
    
    toast.success('Collection closed and all payments refunded');
  };

  const handleRequestRefund = () => {
    if (!selectedCollection || !refundChildId) {
      toast.error('Please select a child');
      return;
    }

    const childPayments = payments.filter(
      p => p.collectionId === selectedCollection.id && 
      p.childId === refundChildId && 
      p.paidByParentId === currentParent.id
    );

    if (childPayments.length === 0) {
      toast.error('No payments found for this child');
      return;
    }

    const totalPaid = childPayments.reduce((sum, p) => sum + p.amount, 0);

    // Refund to parent balance
    storage.updateParent(currentParent.id, { balance: currentParent.balance + totalPaid });

    // Add transaction
    const transaction: Transaction = {
      id: generateId(),
      parentId: currentParent.id,
      type: 'refund',
      amount: totalPaid,
      description: `Refund from collection: ${selectedCollection.name}`,
      collectionId: selectedCollection.id,
      createdAt: new Date().toISOString(),
    };
    storage.addTransaction(transaction);

    // Note: In a real app, you'd remove or mark the payments as refunded
    // For simplicity, we're just refunding the money
    
    loadData();
    onBalanceUpdate();
    setRefundChildId('');
    setIsRefundDialogOpen(false);
    
    toast.success(`Refunded $${totalPaid.toFixed(2)} to your balance`);
  };

  const copyIban = (iban: string) => {
    navigator.clipboard.writeText(iban);
    setCopiedIban(iban);
    toast.success('IBAN copied!');
    setTimeout(() => setCopiedIban(null), 2000);
  };

  const getClassName = (classId: string) => {
    return allClasses.find(c => c.id === classId)?.name || 'Unknown Class';
  };

  const getChildName = (childId: string) => {
    return children.find(c => c.id === childId)?.name || 'Unknown';
  };

  const getParentName = (parentId: string) => {
    const parents = storage.getParents();
    return parents.find(p => p.id === parentId)?.name || 'Unknown';
  };

  const getCollectionStats = (collection: Collection) => {
    const classChildren = children.filter(c => 
      c.classId === collection.classId && c.approved
    );
    const totalExpected = classChildren.length * collection.amountPerChild;
    
    const collectionPayments = payments.filter(p => p.collectionId === collection.id);
    const totalPaid = collectionPayments.reduce((sum, p) => sum + p.amount, 0);
    
    const childrenPaid = new Set(collectionPayments.map(p => p.childId)).size;
    
    return {
      totalChildren: classChildren.length,
      totalExpected,
      totalPaid,
      childrenPaid,
      progress: totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0,
    };
  };

  const getCollectionWithdrawals = (collectionId: string) => {
    return withdrawals
      .filter(w => w.collectionId === collectionId)
      .reduce((sum, w) => sum + w.amount, 0);
  };

  const getChildrenForCollection = (collection: Collection) => {
    return children.filter(c => c.classId === collection.classId && c.approved);
  };

  const getPaymentHistory = (collectionId: string) => {
    return payments
      .filter(p => p.collectionId === collectionId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  const isTreasurer = (classId: string) => {
    return myClasses.some(c => c.id === classId);
  };

  const isDueDatePassed = (dueDate?: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2>Collections</h2>
          <p className="text-muted-foreground">Create and manage class collections</p>
        </div>
        {myClasses.length > 0 && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Collection
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Collection</DialogTitle>
                <DialogDescription>
                  Create a collection for one of your classes
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreateCollection} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="collectionName">Collection Name *</Label>
                  <Input
                    id="collectionName"
                    placeholder="e.g., School Trip, Class Party"
                    value={collectionName}
                    onChange={(e) => setCollectionName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="What is this collection for?"
                    value={collectionDescription}
                    onChange={(e) => setCollectionDescription(e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="class">Select Class *</Label>
                  <Select value={selectedClassId} onValueChange={setSelectedClassId} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a class" />
                    </SelectTrigger>
                    <SelectContent>
                      {myClasses.map((classData) => (
                        <SelectItem key={classData.id} value={classData.id}>
                          {classData.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="amount">Amount Per Child ($) *</Label>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={amountPerChild}
                    onChange={(e) => setAmountPerChild(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDate">Due Date (Optional)</Label>
                  <Input
                    id="dueDate"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Collection Image (Optional)</Label>
                  {uploadedImage && (
                    <div className="flex justify-center mb-2">
                      <img src={uploadedImage} alt="Collection" className="max-h-32 rounded-lg" />
                    </div>
                  )}
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => imageInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    {uploadedImage ? 'Change Image' : 'Upload Image'}
                  </Button>
                </div>
                <Button type="submit" className="w-full">Create Collection</Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {collections.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Wallet className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              {myClasses.length === 0 
                ? 'Create a class first to start collections'
                : 'No collections yet. Create your first collection.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {collections.map((collection) => {
            const stats = getCollectionStats(collection);
            const childrenInClass = getChildrenForCollection(collection);
            const paymentHistory = getPaymentHistory(collection.id);
            const totalWithdrawals = getCollectionWithdrawals(collection.id);
            const availableFunds = stats.totalPaid - totalWithdrawals;
            const dueDatePassed = isDueDatePassed(collection.dueDate);
            
            return (
              <Card key={collection.id} className={!collection.active ? 'opacity-60' : ''}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <CardTitle>{collection.name}</CardTitle>
                        {isTreasurer(collection.classId) && (
                          <Badge variant="secondary">Treasurer</Badge>
                        )}
                        {!collection.active && (
                          <Badge variant="outline">Closed</Badge>
                        )}
                        {dueDatePassed && collection.active && (
                          <Badge variant="destructive">Past Due</Badge>
                        )}
                      </div>
                      <CardDescription className="mt-1">
                        {getClassName(collection.classId)}
                      </CardDescription>
                      {collection.description && (
                        <p className="text-sm mt-2">{collection.description}</p>
                      )}
                      {collection.dueDate && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Due: {new Date(collection.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    {collection.image && (
                      <img 
                        src={collection.image} 
                        alt={collection.name} 
                        className="w-24 h-24 object-cover rounded-lg"
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* IBAN */}
                  <div className="space-y-2">
                    <Label>IBAN for Withdrawals</Label>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-muted px-3 py-2 rounded text-sm">
                        {collection.iban}
                      </code>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => copyIban(collection.iban)}
                      >
                        {copiedIban === collection.iban ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Total Expected</p>
                      <p className="text-xl">${stats.totalExpected.toFixed(2)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Total Collected</p>
                      <p className="text-xl text-green-600">${stats.totalPaid.toFixed(2)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Withdrawn</p>
                      <p className="text-xl text-orange-600">${totalWithdrawals.toFixed(2)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Available</p>
                      <p className="text-xl text-blue-600">${availableFunds.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Collection Progress</span>
                      <span>{stats.childrenPaid} / {stats.totalChildren} children paid ({Math.round(stats.progress)}%)</span>
                    </div>
                    <Progress value={stats.progress} />
                  </div>

                  {/* Action Buttons */}
                  {collection.active && (
                    <div className="flex flex-wrap gap-2">
                      {!isTreasurer(collection.classId) && (
                        <>
                          <Button 
                            onClick={() => {
                              setSelectedCollection(collection);
                              setPaymentAmount(collection.amountPerChild.toString());
                              setIsPaymentDialogOpen(true);
                            }}
                          >
                            <DollarSign className="w-4 h-4 mr-2" />
                            Make Payment
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setSelectedCollection(collection);
                              setIsRefundDialogOpen(true);
                            }}
                          >
                            <RefreshCcw className="w-4 h-4 mr-2" />
                            Request Refund
                          </Button>
                        </>
                      )}
                      
                      {isTreasurer(collection.classId) && (
                        <>
                          <Button 
                            variant="outline"
                            onClick={() => {
                              setSelectedCollection(collection);
                              setIsWithdrawalDialogOpen(true);
                            }}
                          >
                            <ArrowDownToLine className="w-4 h-4 mr-2" />
                            Withdraw Funds
                          </Button>
                          <Button 
                            variant="destructive"
                            onClick={() => setCollectionToClose(collection)}
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Close & Refund All
                          </Button>
                        </>
                      )}
                      
                      <Button 
                        variant="outline"
                        onClick={() => {
                          generateCollectionPDF(collection, paymentHistory, childrenInClass);
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Generate PDF
                      </Button>
                    </div>
                  )}

                  {/* Tabs */}
                  <Tabs defaultValue="payments">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="payments">Payments</TabsTrigger>
                      <TabsTrigger value="children">Children</TabsTrigger>
                      {isTreasurer(collection.classId) && (
                        <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
                      )}
                    </TabsList>

                    <TabsContent value="payments" className="space-y-4">
                      {paymentHistory.length === 0 ? (
                        <p className="text-center text-muted-foreground py-8">
                          No payments yet
                        </p>
                      ) : (
                        <div className="border rounded-lg">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Child</TableHead>
                                <TableHead>Paid By</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Date</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {paymentHistory.map((payment) => (
                                <TableRow key={payment.id}>
                                  <TableCell>{getChildName(payment.childId)}</TableCell>
                                  <TableCell>{getParentName(payment.paidByParentId)}</TableCell>
                                  <TableCell>${payment.amount.toFixed(2)}</TableCell>
                                  <TableCell>
                                    {new Date(payment.createdAt).toLocaleDateString()}
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="children" className="space-y-3">
                      {childrenInClass.map((child) => {
                        const childPayments = payments.filter(
                          p => p.collectionId === collection.id && p.childId === child.id
                        );
                        const totalPaid = childPayments.reduce((sum, p) => sum + p.amount, 0);
                        const isPaid = totalPaid >= collection.amountPerChild;
                        
                        return (
                          <div
                            key={child.id}
                            className="flex items-center justify-between p-3 border rounded-lg"
                          >
                            <div className="flex items-center gap-3">
                              <div>
                                <p className="font-medium">{child.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  Parent: {getParentName(child.parentId)}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">
                                ${totalPaid.toFixed(2)} / ${collection.amountPerChild.toFixed(2)}
                              </p>
                              <Badge variant={isPaid ? "default" : "secondary"} className="mt-1">
                                {isPaid ? 'Paid' : 'Pending'}
                              </Badge>
                            </div>
                          </div>
                        );
                      })}
                    </TabsContent>

                    {isTreasurer(collection.classId) && (
                      <TabsContent value="withdrawals" className="space-y-4">
                        {withdrawals.filter(w => w.collectionId === collection.id).length === 0 ? (
                          <p className="text-center text-muted-foreground py-8">
                            No withdrawals yet
                          </p>
                        ) : (
                          <div className="border rounded-lg">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Date</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead>Amount</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {withdrawals
                                  .filter(w => w.collectionId === collection.id)
                                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                                  .map((withdrawal) => (
                                    <TableRow key={withdrawal.id}>
                                      <TableCell>
                                        {new Date(withdrawal.createdAt).toLocaleDateString()}
                                      </TableCell>
                                      <TableCell>{withdrawal.description}</TableCell>
                                      <TableCell>${withdrawal.amount.toFixed(2)}</TableCell>
                                    </TableRow>
                                  ))}
                              </TableBody>
                            </Table>
                          </div>
                        )}
                      </TabsContent>
                    )}
                  </Tabs>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Payment Dialog */}
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Make Payment</DialogTitle>
            <DialogDescription>
              Pay for {selectedCollection?.name} using your balance
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleMakePayment} className="space-y-4">
            <div className="bg-muted p-3 rounded-lg">
              <p className="text-sm text-muted-foreground">Your Balance</p>
              <p className="text-2xl">${currentParent.balance.toFixed(2)}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="child">Select Child</Label>
              <Select value={selectedChildId} onValueChange={setSelectedChildId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a child" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCollection && getChildrenForCollection(selectedCollection).map((child) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.name}
                      {child.parentId === currentParent.id && ' (Your child)'}
                      {child.parentId !== currentParent.id && ` (${getParentName(child.parentId)})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="paymentAmount">Amount ($)</Label>
              <Input
                id="paymentAmount"
                type="number"
                step="0.01"
                min="0"
                max={currentParent.balance}
                placeholder="0.00"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                required
              />
              {selectedCollection && (
                <p className="text-sm text-muted-foreground">
                  Suggested amount: ${selectedCollection.amountPerChild.toFixed(2)}
                </p>
              )}
            </div>
            <Button type="submit" className="w-full">Confirm Payment</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Withdrawal Dialog */}
      <Dialog open={isWithdrawalDialogOpen} onOpenChange={setIsWithdrawalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw Funds</DialogTitle>
            <DialogDescription>
              Withdraw money from {selectedCollection?.name}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleWithdrawal} className="space-y-4">
            {selectedCollection && (
              <div className="bg-muted p-3 rounded-lg">
                <p className="text-sm text-muted-foreground">Available Funds</p>
                <p className="text-2xl">
                  ${(getCollectionStats(selectedCollection).totalPaid - getCollectionWithdrawals(selectedCollection.id)).toFixed(2)}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="withdrawalAmount">Amount ($)</Label>
              <Input
                id="withdrawalAmount"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={withdrawalAmount}
                onChange={(e) => setWithdrawalAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="withdrawalDescription">Description</Label>
              <Textarea
                id="withdrawalDescription"
                placeholder="What is this withdrawal for?"
                value={withdrawalDescription}
                onChange={(e) => setWithdrawalDescription(e.target.value)}
                rows={3}
                required
              />
            </div>
            <Button type="submit" className="w-full">Confirm Withdrawal</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog open={isRefundDialogOpen} onOpenChange={setIsRefundDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Refund</DialogTitle>
            <DialogDescription>
              Get your money back from {selectedCollection?.name}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleRequestRefund(); }} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="refundChild">Select Child</Label>
              <Select value={refundChildId} onValueChange={setRefundChildId} required>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a child" />
                </SelectTrigger>
                <SelectContent>
                  {selectedCollection && getChildrenForCollection(selectedCollection)
                    .filter(child => child.parentId === currentParent.id)
                    .map((child) => {
                      const childPayments = payments.filter(
                        p => p.collectionId === selectedCollection.id && 
                        p.childId === child.id && 
                        p.paidByParentId === currentParent.id
                      );
                      const totalPaid = childPayments.reduce((sum, p) => sum + p.amount, 0);
                      
                      return (
                        <SelectItem key={child.id} value={child.id}>
                          {child.name} (Paid: ${totalPaid.toFixed(2)})
                        </SelectItem>
                      );
                    })}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="w-full">Request Refund</Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Close Collection Confirmation */}
      <AlertDialog open={!!collectionToClose} onOpenChange={() => setCollectionToClose(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close Collection & Refund All</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to close "{collectionToClose?.name}"? All payments will be refunded to parents' balances and this action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCloseCollection} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Close & Refund
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
