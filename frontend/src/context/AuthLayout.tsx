// Bukan bagian dari Context auth, hanya UI/layout untuk halaman auth
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#111] flex items-center justify-center px-4 text-white">
      <div className="w-full max-w-sm">{children}</div>
    </div>
  );
}
