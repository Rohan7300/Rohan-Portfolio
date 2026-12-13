import AccountPanel from "@/components/AccountPanel";

export const metadata = { title: "Account | Rohan Negi" };

export default function AccountPage() {
  return (
    <main className="inner-page account-page">
      <header className="page-heading">
        <p className="section-kicker">Community access</p>
        <h1>Your account,<br /><em>your say.</em></h1>
        <p className="page-intro">Email-verified accounts with authenticator MFA can join the public DevOps conversation.</p>
      </header>
      <AccountPanel />
    </main>
  );
}