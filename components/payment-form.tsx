"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Send, CheckCircle } from "lucide-react"
import { AmountInput } from "./amount-input"
import { PaymentSummary } from "./payment-summary"

interface PaymentData {
  accountNumber: string
  recipientAccountNumber: string
  amount: number
  currency: "USD" | "KHR"
  description: string
  paymentMethod: string
}

interface PaymentResponse {
  paymentId: string
  status: string
  message: string
  transactionReference: string
  createdAt: string
}

interface ErrorResponse {
  responseCode: number
  errorCode: string
  responseMessage: string
  message?: string
  data?: any
}

// Error code to user-friendly message mapping
const getErrorMessage = (errorCode: string, defaultMessage: string): string => {
  const errorMessages: Record<string, string> = {
    "015": "Account not found. Please verify your account number and try again.",
    "017": "Recipient account is invalid. Please check the recipient account number.",
    "020": "Insufficient funds. Please ensure you have enough balance to complete this transaction.",
    "021": "Unsupported currency. Please select a valid currency for this transaction.",
  }
  
  return errorMessages[errorCode] || defaultMessage
}

export function PaymentForm() {
  const [formData, setFormData] = useState<PaymentData>({
    accountNumber: "",
    recipientAccountNumber: "",
    amount: 0,
    currency: "USD",
    description: "",
    paymentMethod: "DIGITAL_WALLET",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [paymentResult, setPaymentResult] = useState<PaymentResponse | null>(null)
  const { toast } = useToast()

  const generateReference = () => {
    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "")
    const random = Math.floor(Math.random() * 100)
      .toString()
      .padStart(2, "0")
    return `REF_${timestamp}${random}`
  }

  const generateCardToken = () => {
    return Math.floor(Math.random() * 9) + 1
  }

  const generatePaymentGateway = () => {
    const random = Math.floor(Math.random() * 1000000000000)
      .toString()
      .padStart(12, "0")
    return `GTW_${random}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Prevent multiple submissions
    if (isLoading) return

    if (!formData.accountNumber || !formData.recipientAccountNumber || formData.amount <= 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    // Add a small delay to make the interaction feel more natural
    await new Promise(resolve => setTimeout(resolve, 500))

    try {
      const paymentPayload = {
        accountNumber: formData.accountNumber,
        amount: formData.amount,
        currency: formData.currency,
        paymentMethod: formData.paymentMethod,
        recipientAccountNumber: formData.recipientAccountNumber,
        description: formData.description || "Payment transaction",
        reference: generateReference(),
        cardToken: generateCardToken().toString(),
        paymentGateway: generatePaymentGateway(),
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:8888"}/api/payments/pay`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(paymentPayload),
        },
      )

      if (!response.ok) {
        const errorText = await response.text()
        let errorMessage = "Payment failed"
        let errorCode = ""

        try {
          const errorData: ErrorResponse = JSON.parse(errorText)
          errorCode = errorData.errorCode || ""
          errorMessage = getErrorMessage(errorCode, errorData.responseMessage || errorData.message || errorMessage)
        } catch {
          errorMessage = `HTTP ${response.status}: ${response.statusText}`
        }

        toast({
          title: "Payment Failed",
          description: errorMessage,
          variant: "destructive",
        })
        return
      }

      const result = await response.json()

      // Check if the response indicates an error even with 200 status
      if (result.responseCode === 1 || result.error) {
        const errorMessage = getErrorMessage(result.errorCode || "", result.responseMessage || "Payment failed")
        toast({
          title: "Payment Failed",
          description: errorMessage,
          variant: "destructive",
        })
        return
      }

      if (result.status === "COMPLETED" || result.status === "SUCCESS" || response.ok) {
        setPaymentResult(result)
        toast({
          title: "Payment Successful!",
          description: `Transaction completed successfully. Reference: ${result.transactionReference || result.reference || "N/A"}`,
        })
      } else {
        const errorMessage = getErrorMessage("", result.responseMessage || result.message || "Payment failed")
        toast({
          title: "Payment Failed",
          description: errorMessage,
          variant: "destructive",
        })
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unable to process payment. Please try again."
      toast({
        title: "Network Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      accountNumber: "",
      recipientAccountNumber: "",
      amount: 0,
      currency: "USD",
      description: "",
      paymentMethod: "DIGITAL_WALLET",
    })
    setPaymentResult(null)
  }

  if (paymentResult) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-lg">
        <CardHeader className="text-center pb-4">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl text-green-600 dark:text-green-400">Payment Successful!</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Transaction ID:</span>
              <span className="text-sm font-mono">{paymentResult.transactionReference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Amount:</span>
              <span className="text-sm font-semibold">
                {formData.amount} {formData.currency}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
              <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                {paymentResult.status}
              </Badge>
            </div>
          </div>
          <Button onClick={resetForm} className="w-full">
            Make Another Payment
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Send className="w-5 h-5" />
          <span>Send Payment</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Sender Account */}
          <div className="space-y-2">
            <Label htmlFor="accountNumber">Your Account Number *</Label>
            <Input
              id="accountNumber"
              placeholder="ACC001234567896"
              value={formData.accountNumber}
              onChange={(e) => setFormData((prev) => ({ ...prev, accountNumber: e.target.value }))}
              className="font-mono"
              required
            />
          </div>

          {/* Recipient Account */}
          <div className="space-y-2">
            <Label htmlFor="recipient">Recipient Account Number *</Label>
            <Input
              id="recipient"
              placeholder="ACC001234567892"
              value={formData.recipientAccountNumber}
              onChange={(e) => setFormData((prev) => ({ ...prev, recipientAccountNumber: e.target.value }))}
              className="font-mono"
              required
            />
          </div>

          {/* Amount and Currency */}
          <div className="space-y-2">
            <Label>Amount *</Label>
            <AmountInput
              amount={formData.amount}
              currency={formData.currency}
              onAmountChange={(amount) => setFormData((prev) => ({ ...prev, amount }))}
              onCurrencyChange={(currency) => setFormData((prev) => ({ ...prev, currency: currency as "USD" | "KHR" }))}
            />
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <Select
              value={formData.paymentMethod}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, paymentMethod: value }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DIGITAL_WALLET">Digital Wallet</SelectItem>
                <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                <SelectItem value="DEBIT_CARD">Debit Card</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="What's this payment for?"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <Separator />

          {/* Payment Summary */}
          <PaymentSummary
            amount={formData.amount}
            currency={formData.currency}
            paymentMethod={formData.paymentMethod}
          />

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full transition-all duration-200 hover:scale-105"
            disabled={isLoading || !formData.accountNumber || !formData.recipientAccountNumber || formData.amount <= 0}
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processing Payment...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Payment
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
