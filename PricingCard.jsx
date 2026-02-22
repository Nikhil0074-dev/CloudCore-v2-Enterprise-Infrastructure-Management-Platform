import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PricingCard = ({ plan, price, features, recommended = false, billingCycle = "monthly", onSelect }) => {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const annualPrice = Math.round(price * 10);
  const displayPrice = billingCycle === "annual" ? annualPrice : price;

  const handleClick = () => {
    if (onSelect) return onSelect(plan, billingCycle);
    navigate(user ? "/dashboard" : "/register", { state: { plan } });
  };

  return (
    <div
      className={`relative flex flex-col rounded-2xl border p-7 transition-all duration-200 ${
        recommended
          ? "border-cc-accent bg-cc-accent/5 shadow-lg shadow-cc-accent/10"
          : "border-cc-border bg-cc-surface hover:border-cc-border-light"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-cc-accent text-cc-bg text-[10px] font-black tracking-widest uppercase px-4 py-1.5 rounded-full">
          Most Popular
        </span>
      )}

      <div className="mb-6">
        <h3 className="text-xs font-black tracking-widest uppercase text-cc-muted mb-3">{plan}</h3>
        <div className="flex items-end gap-1">
          <span className="text-5xl font-black text-white">${displayPrice}</span>
          <span className="text-cc-muted text-sm mb-1.5">/{billingCycle === "annual" ? "yr" : "mo"}</span>
        </div>
        {billingCycle === "annual" && (
          <p className="text-cc-green text-xs font-semibold mt-1.5">Save ${price * 2}/year</p>
        )}
      </div>

      <ul className="flex flex-col gap-3 mb-8 flex-1">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-3 text-sm text-cc-muted">
            <svg className="w-4 h-4 text-cc-green flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={handleClick}
        className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
          recommended
            ? "bg-cc-accent text-cc-bg hover:opacity-90"
            : "border border-cc-border text-white hover:border-cc-accent hover:text-cc-accent"
        }`}
      >
        {plan === "Enterprise" ? "Contact Sales" : "Get started"}
      </button>
    </div>
  );
};

export default PricingCard;
