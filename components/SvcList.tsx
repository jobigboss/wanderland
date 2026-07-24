type SvcListProps = {
  items: string[];
};

export default function SvcList({ items }: SvcListProps) {
  return (
    <ul className="my-2.5 grid grid-cols-1 gap-0 min-[681px]:grid-cols-2 min-[681px]:gap-x-11">
      {items.map((item) => (
        <li
          key={item}
          className="group relative flex items-center gap-4.5 overflow-hidden rounded-[10px] border-b border-line px-5 py-4.5 transition-[padding] duration-300 hover:pl-6.5"
        >
          <span className="absolute inset-0 -translate-x-full bg-blue transition-transform duration-450 ease-[cubic-bezier(.7,0,.3,1)] group-hover:translate-x-0" />
          <span
            className="relative z-1 h-5.5 w-4.5 flex-none bg-contain bg-center bg-no-repeat transition-[filter] duration-300 group-hover:brightness-0"
            style={{ backgroundImage: "url(/assets/fox.png)" }}
            aria-hidden="true"
          />
          <span className="relative z-1 flex-1 text-[1.18rem] leading-[1.3] font-medium transition-colors duration-300 group-hover:text-[#02181c]">
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}
