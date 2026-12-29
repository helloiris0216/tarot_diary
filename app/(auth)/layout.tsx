import Header from "../components/header";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-layout">
      <Header />
      <main className="admin-main">{children}</main>
    </div>
  );
}
