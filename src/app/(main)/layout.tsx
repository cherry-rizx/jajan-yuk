import BottomNav from "@/components/bottom-nav";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-screen max-w-[393px] bg-white">
      <div className="pb-20">{children}</div>
      <BottomNav />
    </div>
  );
}
