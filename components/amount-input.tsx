"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Minus } from "lucide-react"

interface AmountInputProps {
  amount: number
  currency: "USD" | "KHR"
  onAmountChange: (amount: number) => void
  onCurrencyChange: (currency: string) => void
}

export function AmountInput({ amount, currency, onAmountChange, onCurrencyChange }: AmountInputProps) {
  const incrementAmount = () => {
    const increment = currency === "USD" ? 1 : 1000
    onAmountChange(Math.max(0, amount + increment))
  }

  const decrementAmount = () => {
    const decrement = currency === "USD" ? 1 : 1000
    onAmountChange(Math.max(0, amount - decrement))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number.parseFloat(e.target.value) || 0
    onAmountChange(Math.max(0, value))
  }

  return (
    <div className="flex space-x-2">
      <div className="flex-1 flex items-center space-x-1 border rounded-md">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={decrementAmount}
          disabled={amount <= 0}
          className="h-10 px-3"
        >
          <Minus className="w-4 h-4" />
        </Button>

        <Input
          type="number"
          value={amount || ""}
          onChange={handleInputChange}
          className="border-0 text-center font-semibold text-lg focus-visible:ring-0"
          placeholder="0"
          min="0"
          step={currency === "USD" ? "0.01" : "100"}
        />

        <Button type="button" variant="ghost" size="sm" onClick={incrementAmount} className="h-10 px-3">
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      <Select value={currency} onValueChange={onCurrencyChange}>
        <SelectTrigger className="w-20">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="USD">USD</SelectItem>
          <SelectItem value="KHR">KHR</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
