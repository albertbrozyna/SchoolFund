import React, { useState } from 'react';
import { Parent } from '../api/types';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Check, Copy } from 'lucide-react';
import { parents } from "../api/client";

interface DepositPanelProps {
    currentParent: Parent;
    onBalanceUpdate: (updatedParent: Parent) => void;
}

export function DepositPanel({ currentParent, onBalanceUpdate }: DepositPanelProps) {
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [amount, setAmount] = useState("");

    const depositIBAN = "PL73 2684 2569 3193 9584 0418 0182";
    const DECIMAL_SEPARATOR = ".";

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let input = e.target.value;

        input = input.replace(/[^0-9.]/g, "");

        const separatorIndex = input.indexOf(DECIMAL_SEPARATOR);

        if (separatorIndex === -1) {
            let integerPart = input.replace(/^0+([1-9])/, '$1');
            if (integerPart === '') integerPart = '0';
            setAmount(integerPart);
        } else {
            let integerPart = input.substring(0, separatorIndex);
            let decimalPart = input.substring(separatorIndex + 1);

            decimalPart = decimalPart.substring(0, 2);

            const formattedAmount = `${integerPart}${DECIMAL_SEPARATOR}${decimalPart}`;
            setAmount(formattedAmount);
        }
    };

    const copyClassCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast.success('IBAN copied!');
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleDeposit = async () => {
        if (!amount || Number(amount) <= 0) {
            toast.error("Please enter a valid amount.");
            return;
        }

        try {
            const updatedParent = await parents.deposit(currentParent.id, Number(amount));

            onBalanceUpdate(updatedParent);

            toast.success(`Deposit request for $${amount} created successfully!`);
            setAmount("");
        } catch (e: any) {
            toast.error(`Failed to deposit: ${e.message || e}`);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Deposit money</h2>
                    <p className="text-muted-foreground">
                        Deposit money to bank account number to pay for collections.
                    </p>
                </div>
            </div>

            <Card className="pb-6">
                <CardHeader className="gap-3">
                    <CardTitle className="flex flex-col">
                        Bank Account Number

                        <div className="flex gap-3 mt-3 items-center">
                            <code className="bg-muted pl-3 pr-10 py-2 rounded">
                                {depositIBAN}
                            </code>
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => copyClassCode(depositIBAN)}
                            >
                                {copiedCode === depositIBAN ? (
                                    <Check className="w-4 h-4" />
                                ) : (
                                    <Copy className="w-4 h-4" />
                                )}
                            </Button>
                        </div>
                    </CardTitle>

                    <CardDescription>
                        Transfer money to provided bank account number to top up your balance.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-3">
                    <CardTitle>Fast Transfer</CardTitle>

                    <CardContent className="flex gap-4 items-center pl-0">
                        <div className="flex items-center w-1/6 bg-muted max-w-sm rounded overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/50 transition duration-150">
                            <span className="text-gray-400 text-lg font-bold px-3 py-2 bg-gray-200/50 select-none">
                                $
                            </span>

                            <input
                                id="deposit-amount"
                                type="text"
                                placeholder="0.00"
                                value={amount}
                                onChange={handleAmountChange}
                                className="flex-1 min-w-0 bg-transparent placeholder-gray-600 text-black text-lg font-mono p-2 focus:outline-none"
                                pattern="[0-9]*[.,]?[0-9]*"
                                inputMode="decimal"
                            />
                        </div>

                        <Button size="lg" onClick={handleDeposit}>
                            Deposit
                        </Button>
                    </CardContent>

                    <CardDescription>
                        Enter the amount you want to top up your balance with.
                    </CardDescription>
                </CardContent>
            </Card>
        </div>
    );
}
