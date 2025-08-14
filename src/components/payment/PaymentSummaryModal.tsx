"use client";

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { PaymentSuccessResponse } from '@/types/payment'
import { formatCurrency } from '@/utils/currencyFormatter'

export default function PaymentSummaryModal({ open, onOpenChange, data }: { open: boolean; onOpenChange: (v: boolean) => void; data: PaymentSuccessResponse | null }) {
  if (!data) return null
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Payment Successful</DialogTitle>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span>Payment ID</span><span>{data.paymentId}</span></div>
          <div className="flex justify-between"><span>From</span><span>{data.accountNumber}</span></div>
          <div className="flex justify-between"><span>To</span><span>{data.recipientAccountNumber}</span></div>
          <div className="flex justify-between"><span>Amount</span><span>{formatCurrency(data.amount, data.currency)}</span></div>
          <div className="flex justify-between"><span>Status</span><span className="font-medium">{data.status}</span></div>
          <div className="flex justify-between"><span>Reference</span><span>{data.reference}</span></div>
          <div className="flex justify-between"><span>Txn Ref</span><span>{data.transactionReference}</span></div>
        </div>
        <div className="pt-4">
          <Button onClick={() => onOpenChange(false)} className="w-full">Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}