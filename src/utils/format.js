export function formatCurrency(amount, currency = "ETB") {
  const numeric = Number(amount) || 0;
  return `${numeric.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case "Confirmed":
    case "Paid":
    case "Success":
      return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
    case "Active":
      return "bg-blue-500/15 text-blue-300 border border-blue-500/30";
    case "Completed":
      return "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30";
    case "Pending":
    case "Unpaid":
      return "bg-amber-500/15 text-amber-300 border border-amber-500/30";
    case "Cancelled":
    case "Failed":
      return "bg-red-500/15 text-red-300 border border-red-500/30";
    case "Refunded":
      return "bg-purple-500/15 text-purple-300 border border-purple-500/30";
    default:
      return "bg-slate-700/50 text-slate-300 border border-slate-600/40";
  }
}
