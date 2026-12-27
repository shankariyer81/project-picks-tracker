export function PageTitle({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-display text-5xl leading-none font-bold text-balance uppercase">
      {children}
    </h1>
  );
}
