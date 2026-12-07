export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-svh w-full items-center justify-center bg-slate-50 p-6">{children}</div>;
}