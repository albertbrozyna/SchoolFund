import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Parent, Transaction } from '../types';
import { storage, generateId } from '../lib/storage';
import { toast } from 'sonner';
import { Wallet, ArrowDownToLine, ArrowUpFromLine, DollarSign } from 'lucide-react';

interface SettingsPanelProps {
  currentParent: Parent;
  onBalanceUpdate: () => void;
}

export function SettingsPanel({ currentParent, onBalanceUpdate }: SettingsPanelProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isDepositDialogOpen, setIsDepositDialogOpen] = useState(false);
  const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  useEffect(() => {
    loadTransactions();
  }, [currentParent]);

  const loadTransactions = () => {
    const allTransactions = storage.getTransactions();
    const myTransactions = allTransactions
      .filter(t => t.parentId === currentParent.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setTransactions(myTransactions);
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(depositAmount);
    if (amount <= 0 || isNaN(amount)) {
      toast.error('Please enter a valid amount');
      return;
    }

    // Update balance
    const newBalance = currentParent.balance + amount;
    storage.updateParent(currentParent.id, { balance: newBalance });

    // Add transaction
    const transaction: Transaction = {
      id: generateId(),
      parentId: currentParent.id,
      type: 'deposit',
      amount,
      description: 'Balance deposit',
      createdAt: new Date().toISOString(),
    };
    storage.addTransaction(transaction);

    loadTransactions();
    onBalanceUpdate();
    setDepositAmount('');
    setIsDepositDialogOpen(false);
    toast.success(`Successfully deposited $${amount.toFixed(2)}`);
  };

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();

    const amount = parseFloat(withdrawAmount);
    if (amount <= 0 || isNaN(amount)) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (amount > currentParent.balance) {
      toast.error('Insufficient balance');
      return;
    }

    // Update balance
    const newBalance = currentParent.balance - amount;
    storage.updateParent(currentParent.id, { balance: newBalance });

    // Add transaction
    const transaction: Transaction = {
      id: generateId(),
      parentId: currentParent.id,
      type: 'withdraw',
      amount,
      description: 'Balance withdrawal',
      createdAt: new Date().toISOString(),
    };
    storage.addTransaction(transaction);

    loadTransactions();
    onBalanceUpdate();
    setWithdrawAmount('');
    setIsWithdrawDialogOpen(false);
    toast.success(`Successfully withdrew $${amount.toFixed(2)}`);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit':
        return <ArrowDownToLine className="w-4 h-4 text-green-600" />;
      case 'withdraw':
      case 'payment':
        return <ArrowUpFromLine className="w-4 h-4 text-red-600" />;
      case 'refund':
        return <ArrowDownToLine className="w-4 h-4 text-blue-600" />;
      default:
        return <DollarSign className="w-4 h-4" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'refund':
        return 'text-green-600';
      case 'withdraw':
      case 'payment':
        return 'text-red-600';
      default:
        return '';
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h2>Account Settings</h2>
        <p className="text-muted-foreground">Manage your balance and transactions</p>
      </div>

      {/* Balance Card */}
      <Card>
        <CardHeader>
          <CardTitle>Current Balance</CardTitle>
          <CardDescription>Your available balance for payments</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Wallet className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Balance</p>
                <p className="text-3xl">${currentParent.balance.toFixed(2)}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Dialog open={isDepositDialogOpen} onOpenChange={setIsDepositDialogOpen}>
              <DialogTrigger asChild>
                <Button className="flex-1">
                  <ArrowDownToLine className="w-4 h-4 mr-2" />
                  Deposit
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Deposit Money</DialogTitle>
                  <DialogDescription>
                    Add money to your SchoolMoney balance
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleDeposit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="depositAmount">Amount ($)</Label>
                    <Input
                      id="depositAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">Confirm Deposit</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1">
                  <ArrowUpFromLine className="w-4 h-4 mr-2" />
                  Withdraw
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Withdraw Money</DialogTitle>
                  <DialogDescription>
                    Withdraw money from your SchoolMoney balance
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleWithdraw} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="withdrawAmount">Amount ($)</Label>
                    <Input
                      id="withdrawAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      max={currentParent.balance}
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      required
                    />
                    <p className="text-sm text-muted-foreground">
                      Available: ${currentParent.balance.toFixed(2)}
                    </p>
                  </div>
                  <Button type="submit" className="w-full">Confirm Withdrawal</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
          <CardDescription>All your account transactions</CardDescription>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No transactions yet
            </p>
          ) : (
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getTransactionIcon(transaction.type)}
                          <Badge variant="outline" className="capitalize">
                            {transaction.type}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell className={`text-right ${getTransactionColor(transaction.type)}`}>
                        {transaction.type === 'deposit' || transaction.type === 'refund' ? '+' : '-'}
                        ${transaction.amount.toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
