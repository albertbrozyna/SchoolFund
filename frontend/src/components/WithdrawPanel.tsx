import React, {useState, useEffect} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Collection, Parent, Class, Child, Payment} from '../types';
import {storage} from '../lib/storage';
import {toast} from 'sonner';
import {Button} from "./ui/button.js";
import {Check, Copy} from "lucide-react";

interface CollectionsPanelProps {
    currentParent: Parent;
}

export function WithdrawPanel({currentParent}: CollectionsPanelProps) {

    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [ibanNumber, setIbanNumber] = useState("");
    const [amount, setAmount] = useState("");

    const DECIMAL_SEPARATOR = '.';

    const handleAmountChange = (e) => {
        let input = e.target.value;

        input = input.replace(/[^0-9.]/g, '');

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

    const handleIbanChange = (e) => {
        let input = e.target.value;
        input = input.replace(/[^a-zA-Z0-9]/g, '');
        input = input.toUpperCase();
        input = input.substring(0, 28);

        setIbanNumber(input);
    };

    const formatIbanForDisplay = (iban: string) => {
        return iban.replace(/(.{4})/g, '$1 ').trim();
    };

    const copyClassCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast.success('Class code copied!');
        setTimeout(() => setCopiedCode(null), 2000);
    };

    useEffect(() => {
        loadData();
    }, [currentParent]);

    const loadData = () => {
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Withdraw money</h2>
                    <p className="text-muted-foreground">Withdraw money from SchoolMoney to your Bank Account.</p>
                </div>

            </div>
            <Card className="pb-6">
                <CardHeader className="gap-3">
                    <CardTitle className="flex flex-col">
                        Bank Account Number
                        <div className="flex items-center bg-muted rounded mt-3 px-3 py-2 max-w-sm w-full">
                            <input
                                id="iban"
                                type="text"
                                placeholder="PL12 3456 7890 1234 5678 9012 3456"
                                value={formatIbanForDisplay(ibanNumber)}
                                onChange={handleIbanChange}
                                className="flex-1 bg-transparent text-black text-lg font-mono focus:outline-none"
                                inputMode="text"
                            />
                        </div>

                    </CardTitle>
                    <CardDescription>
                        Provide your bank account number to withdraw your balance.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                    <CardTitle className="flex flex-col">
                        Fast Transfer
                    </CardTitle>
                    <CardContent className="flex gap-4 items-center pl-0">
                        <div className="flex items-center w-1/6 bg-muted max-w-sm rounded overflow-hidden focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/50 transition duration-150">
                            <span
                                className="text-gray-400 text-lg font-bold px-3 py-2 bg-gray-200/50 select-none">$</span>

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
                        <Button size="lg" padding="lg">
                            Withdraw
                        </Button>
                    </CardContent>
                    <CardDescription>
                        Enter the amount you want to withdraw your balance.
                    </CardDescription>
                </CardContent>
            </Card>
        </div>
    )
        ;
}
