type CalloutProps = {
  children: React.ReactNode;
  variant?: "labeled" | "centered";
};

const BASE = "rounded-2xl border border-blue/25 border-l-4 border-l-blue bg-blue/8";

export default function Callout({ children, variant = "labeled" }: CalloutProps) {
  if (variant === "centered") {
    return (
      <div className={`${BASE} mt-9 mb-2 px-7.5 py-6.5 text-center`}>
        <p className="text-[1.2rem] leading-[1.7] font-medium text-white">{children}</p>
      </div>
    );
  }

  return (
    <div className={`${BASE} mt-3.5 mb-2 px-7 py-6.5`}>
      <div className="mb-2.5 text-[.74rem] font-semibold tracking-[.16em] text-blue uppercase">
        Wanderland Organizer
      </div>
      <p className="text-[1.08rem] leading-[1.95] text-[#e6e9eb]">{children}</p>
    </div>
  );
}
