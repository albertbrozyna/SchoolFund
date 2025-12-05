import React, { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "./ui/card";
import { Parent } from "../api/types";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Check, Copy } from "lucide-react";
import { parents } from "../api/client";


interface WithdrawPanelProps {
    currentParent: Parent;
    onBalanceUpdate: (updatedParent: Parent) => void;
}

export function WithdrawPanel({ currentParent, onBalanceUpdate }: WithdrawPanelProps) {
    const [iban, setIban] = useState("");
    const [amount, setAmount] = useState("");
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const DECIMAL_SEPARATOR = ".";

    const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let input = e.target.value;

        input = input.replace(/[^0-9.]/g, "");

        const separatorIndex = input.indexOf(DECIMAL_SEPARATOR);

        if (separatorIndex === -1) {
            let integerPart = input.replace(/^0+([1-9])/, "$1");
            if (integerPart === "") integerPart = "0";
            setAmount(integerPart);
        } else {
            let integerPart = input.substring(0, separatorIndex);
            let decimalPart = input.substring(separatorIndex + 1);

            decimalPart = decimalPart.substring(0, 2);

            const formatted = `${integerPart}${DECIMAL_SEPARATOR}${decimalPart}`;
            setAmount(formatted);
        }
    };

    const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;

        value = value.replace(/[^A-Za-z0-9]/g, "");
        value = value.toUpperCase();
        value = value.substring(0, 28);

        setIban(value);
    };

    const formatIbanForDisplay = (raw: string) => {
        return raw.replace(/(.{4})/g, "$1 ").trim();
    };

    const copyIban = () => {
        navigator.clipboard.writeText(formatIbanForDisplay(iban));
        setCopiedCode(iban);
        toast.success("IBAN copied!");
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleWithdraw = async () => {
        const numericAmount = parseFloat(amount);

        if (!iban || iban.length < 20) {
            toast.error("Please enter a valid IBAN.");
            return;
        }

        if (!numericAmount || numericAmount <= 0) {
            toast.error("Amount must be greater than 0.");
            return;
        }

        try {
            const updatedParent = await parents.withdraw(
                currentParent.id,
                numericAmount,
                iban
            );

            onBalanceUpdate(updatedParent);

            toast.success(`Withdrawal of $${numericAmount} submitted!`);
            setAmount("");
            setIban("");
        } catch (err: any) {
            toast.error(err.message || "Failed to withdraw.");
        }
    };

    useEffect(() => {}, []);

    return (
        <div className="space-y-4">
            <div>
                <h2>Withdraw money</h2>
                <p className="text-muted-foreground">
                    Withdraw money from SchoolMoney to your bank account.
                </p>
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
                                value={formatIbanForDisplay(iban)}
                                onChange={handleIbanChange}
                                className="flex-1 bg-transparent text-black text-lg font-mono focus:outline-none"
                                inputMode="text"
                            />
                            {iban.length > 0 && (
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="ml-2"
                                    onClick={copyIban}
                                >
                                    {copiedCode ? (
                                        <Check className="w-4 h-4" />
                                    ) : (
                                        <Copy className="w-4 h-4" />
                                    )}
                                </Button>
                            )}
                        </div>
                    </CardTitle>

                    <CardDescription>
                        Provide your bank account number to withdraw your balance.
                    </CardDescription>
                </CardHeader>

                <CardContent className="flex flex-col gap-3">
                    <CardTitle>Fast Transfer</CardTitle>

                    <CardContent className="flex gap-4 items-center pl-0">
                        <div className="flex items-center w-1/6 bg-muted max-w-sm rounded overflow-hidden">
                            <span className="text-gray-400 text-lg font-bold px-3 py-2 bg-gray-200/50 select-none">
                                $
                            </span>

                            <input
                                id="withdraw-amount"
                                type="text"
                                placeholder="0.00"
                                value={amount}
                                onChange={handleAmountChange}
                                className="flex-1 min-w-0 bg-transparent placeholder-gray-600 text-black text-lg font-mono p-2 focus:outline-none"
                                inputMode="decimal"
                            />
                        </div>

                        <Button size="lg" padding="lg" onClick={handleWithdraw}>
                            Withdraw
                        </Button>
                    </CardContent>

                    <CardDescription>
                        Enter the amount you want to withdraw.
                    </CardDescription>
                </CardContent>
            </Card>
        </div>
    );
}
