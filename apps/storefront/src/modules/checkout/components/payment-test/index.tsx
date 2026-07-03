const PaymentTest = ({ className }: { className?: string }) => {
  return (
    <span
      className={
        "inline-block px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-semibold " +
        (className || "")
      }
    >
      Chỉ dùng để kiểm thử
    </span>
  )
}

export default PaymentTest
