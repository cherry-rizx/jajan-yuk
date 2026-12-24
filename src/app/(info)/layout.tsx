export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-[393px] bg-white">
      {children}
    </div>
  );
}
