"use client";

import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'
import { useMutation } from '@tanstack/react-query'
import apiClient from '@/lib/apiClient'
import { PaymentRequest, PaymentSuccessResponse } from '@/types/payment'
import PaymentSummaryModal from './PaymentSummaryModal'

const schema = z.object({
  accountNumber: z.string().min(6),
  amount: z.coerce.number().positive(),
  currency: z.enum(['KHR', 'USD']),
  paymentMethod: z.enum(['DIGITAL_WALLET', 'BANK_TRANSFER']),
  recipientAccountNumber: z.string().min(6),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

function generateReference() {
  return `REF-${Date.now()}`
}
function generateCardToken() {
  return `tok_${crypto.getRandomValues(new Uint32Array(1))[0].toString(16)}`
}
function chooseGateway(values: FormValues) {
  return values.currency === 'USD' ? 'STRIPE' : 'ABA_PAY'
}

export default function PaymentForm() {
  const [open, setOpen] = useState(false)
  const [result, setResult] = useState<PaymentSuccessResponse | null>(null)

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset, watch } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { currency: 'USD', paymentMethod: 'BANK_TRANSFER' }
  })

  const mutation = useMutation({
    mutationFn: async (payload: PaymentRequest) => {
      const res = await apiClient.post<PaymentSuccessResponse>('/api/payments/pay', payload)
      return res.data
    },
    onSuccess: (data) => {
      setResult(data)
      setOpen(true)
      toast.success(data.message || 'Payment successful')
      reset()
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Payment failed')
    }
  })

  const onSubmit = (values: FormValues) => {
    const payload: PaymentRequest = {
      ...values,
      reference: generateReference(),
      cardToken: generateCardToken(),
      paymentGateway: chooseGateway(values)
    }
    mutation.mutate(payload)
  }

  const amount = watch('amount')
  const currency = watch('currency')
  const summary = useMemo(() => {
    if (!amount || !currency) return ''
    return `${amount} ${currency}`
  }, [amount, currency])

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="accountNumber">From Account</Label>
            <Input id="accountNumber" placeholder="1234567890" {...register('accountNumber')} />
            {errors.accountNumber && <p className="text-xs text-red-600 mt-1">{errors.accountNumber.message}</p>}
          </div>
          <div>
            <Label htmlFor="recipientAccountNumber">Recipient Account</Label>
            <Input id="recipientAccountNumber" placeholder="0987654321" {...register('recipientAccountNumber')} />
            {errors.recipientAccountNumber && <p className="text-xs text-red-600 mt-1">{errors.recipientAccountNumber.message}</p>}
          </div>
          <div>
            <Label htmlFor="amount">Amount</Label>
            <Input id="amount" type="number" step="0.01" placeholder="100.00" {...register('amount')} />
            {errors.amount && <p className="text-xs text-red-600 mt-1">{errors.amount.message}</p>}
          </div>
          <div>
            <Label htmlFor="currency">Currency</Label>
            <select id="currency" className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm" {...register('currency')}>
              <option value="USD">USD</option>
              <option value="KHR">KHR</option>
            </select>
            {errors.currency && <p className="text-xs text-red-600 mt-1">{errors.currency.message}</p>}
          </div>
          <div>
            <Label htmlFor="paymentMethod">Payment Method</Label>
            <select id="paymentMethod" className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm" {...register('paymentMethod')}>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="DIGITAL_WALLET">Digital Wallet</option>
            </select>
            {errors.paymentMethod && <p className="text-xs text-red-600 mt-1">{errors.paymentMethod.message}</p>}
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Input id="description" placeholder="Payment for invoice #1001" {...register('description')} />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-500">Summary: {summary}</div>
          <Button type="submit" disabled={isSubmitting || mutation.isPending}>Make Payment</Button>
        </div>
      </form>

      <PaymentSummaryModal open={open} onOpenChange={setOpen} data={result} />
    </div>
  )
}