import { Badge } from "@/components/ui/badge"
import { CreditCard, Wallet, Building, CreditCardIcon as DebitCard } from "lucide-react"

interface PaymentSummaryProps {
  amount: number
  currency: "USD" | "KHR"
  paymentMethod: string
}

export function PaymentSummary({ amount, currency, paymentMethod }: PaymentSummaryProps) {
  const getPaymentMethodIcon = () => {
    switch (paymentMethod) {
      case "DIGITAL_WALLET":
        return <Wallet className="w-4 h-4" />
      case "BANK_TRANSFER":
        return <Building className="w-4 h-4" />
      case "CREDIT_CARD":
        return <CreditCard className="w-4 h-4" />
      case "DEBIT_CARD":
        return <DebitCard className="w-4 h-4" />
      default:
        return <Wallet className="w-4 h-4" />
    }
  }

  const getPaymentMethodLabel = () => {
    return paymentMethod
      .replace("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase())
  }

  const formatAmount = () => {
    if (currency === "USD") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount)
    } else {
      return new Intl.NumberFormat("km-KH", {
        style: "currency",
        currency: "KHR",
      }).format(amount)
    }
  }

  const processingFee = currency === "USD" ? 0.5 : 2000
  const totalAmount = amount + processingFee

  return (
    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 space-y-3">
      <h3 className="font-semibold text-sm text-gray-700 dark:text-gray-300">Payment Summary</h3>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Amount</span>
          <span className="font-semibold">{formatAmount()}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Processing Fee</span>
          <span className="text-sm">{currency === "USD" ? "$0.50" : "2,000 KHR"}</span>
        </div>

        <div className="border-t pt-2 flex justify-between items-center">
          <span className="font-semibold">Total</span>
          <span className="font-bold text-lg">
            {currency === "USD"
              ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(totalAmount)
              : new Intl.NumberFormat("km-KH", { style: "currency", currency: "KHR" }).format(totalAmount)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t">
        <span className="text-sm text-gray-600 dark:text-gray-400">Payment Method</span>
        <Badge variant="secondary" className="flex items-center space-x-1">
          {getPaymentMethodIcon()}
          <span>{getPaymentMethodLabel()}</span>
        </Badge>
      </div>
    </div>
  )
}
