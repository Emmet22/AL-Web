interface CreditMemoProps {
  memo: string
}

export default function CreditMemo({ memo }: CreditMemoProps) {
  if (!memo) return null

  return (
    <section className="rounded-xl border border-al-border bg-white p-5 shadow-sm">

      <h2 className="text-lg font-semibold text-gray-900">
        AI Credit Memo
      </h2>

      <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-700">
        {memo}
      </div>

    </section>
  )
}