import PaymentForm from "@/components/payment/PaymentForm";

export default function Page() {
  return (
    <main className="container mx-auto p-6 max-w-3xl">
      <h1 className="text-2xl font-semibold mb-4">Make a Payment</h1>
      <p className="text-slate-600 mb-6">Send a secure payment to a recipient account.</p>
      <PaymentForm />
    </main>
  );
}