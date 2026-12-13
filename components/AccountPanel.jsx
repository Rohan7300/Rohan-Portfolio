"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { authClient } from "@/lib/auth-client";

function resultError(result, fallback) {
  return result?.error?.message || fallback;
}

export default function AccountPanel() {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [view, setView] = useState("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [factorPassword, setFactorPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [enrollment, setEnrollment] = useState(null);
  const [backupCodes, setBackupCodes] = useState([]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailDeliveryReady, setEmailDeliveryReady] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/site-config", { cache: "no-store" })
      .then((response) => response.json())
      .then((config) => { if (active) setEmailDeliveryReady(Boolean(config.emailDeliveryReady)); })
      .catch(() => { if (active) setEmailDeliveryReady(false); });

    queueMicrotask(() => {
      if (!active) return;
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");
      if (token) {
        setResetToken(token);
        setView("reset-password");
      } else if (params.get("challenge") === "two-factor") {
        setView("two-factor-challenge");
      }
    });
    return () => { active = false; };
  }, []);

  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      if (view === "sign-up") {
        const result = await authClient.signUp.email({ name: name.trim(), email: email.trim(), password });
        if (result.error) throw new Error(resultError(result, "Could not create your account."));
        setView("sign-in");
        setPassword("");
        setNotice("Check your inbox for the verification link before signing in.");
      } else if (view === "sign-in") {
        const result = await authClient.signIn.email({ email: email.trim(), password, rememberMe: true });
        if (result.error) throw new Error(resultError(result, "Sign in failed."));
        if (result.data?.twoFactorRedirect) {
          setView("two-factor-challenge");
          return;
        }
        setNotice("Signed in. Set up authenticator MFA to join conversations.");
        await refetch();
      } else if (view === "forgot-password") {
        const result = await authClient.requestPasswordReset({ email: email.trim(), redirectTo: `${window.location.origin}/account` });
        if (result.error) throw new Error(resultError(result, "Could not request a reset link."));
        setNotice("If that address has an account, a password reset link is on its way.");
      } else if (view === "reset-password") {
        const result = await authClient.resetPassword({ token: resetToken, newPassword });
        if (result.error) throw new Error(resultError(result, "Could not reset the password."));
        setView("sign-in");
        setPassword("");
        setNewPassword("");
        window.history.replaceState({}, "", "/account");
        setNotice("Password updated. Sign in with your new password.");
      }
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function resendVerification() {
    if (!email.trim() || busy) {
      setNotice("Enter the email address you used to sign up first.");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const result = await authClient.sendVerificationEmail({ email: email.trim(), callbackURL: `${window.location.origin}/account` });
      if (result.error) throw new Error(resultError(result, "Could not resend the verification link."));
      setNotice("If that address has an unverified account, a new link is on its way.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function verifySignInCode(event, useBackupCode = false) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const result = useBackupCode
        ? await authClient.twoFactor.verifyBackupCode({ code: code.trim(), trustDevice: true })
        : await authClient.twoFactor.verifyTotp({ code: code.trim(), trustDevice: true });
      if (result.error) throw new Error(resultError(result, "That code was not accepted."));
      setView("sign-in");
      setCode("");
      setNotice("Second factor verified. You are signed in.");
      await refetch();
      window.history.replaceState({}, "", "/account");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function beginMfa(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const result = await authClient.twoFactor.enable({ password: factorPassword, method: "totp", issuer: "Rohan Portfolio" });
      if (result.error) throw new Error(resultError(result, "Could not start MFA setup."));
      setEnrollment(result.data);
      setFactorPassword("");
      setView("verify-enrollment");
      setNotice("Scan this code in your authenticator app, then enter its current six-digit code.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function finishMfaEnrollment(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const result = await authClient.twoFactor.verifyTotp({ code: code.trim() });
      if (result.error) throw new Error(resultError(result, "That authenticator code was not accepted."));
      setBackupCodes(enrollment?.backupCodes || []);
      setEnrollment(null);
      setCode("");
      setView("account");
      setNotice("MFA is enabled. Save these single-use recovery codes somewhere safe.");
      await refetch();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function disableMfa(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const result = await authClient.twoFactor.disable({ password: factorPassword });
      if (result.error) throw new Error(resultError(result, "Could not disable MFA."));
      setFactorPassword("");
      setBackupCodes([]);
      setNotice("MFA has been disabled. Posting remains locked until you enable it again.");
      await refetch();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setBusy(true);
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error(resultError(result, "Could not sign out."));
      setNotice("You are signed out.");
      await refetch();
    } catch (error) {
      setNotice(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (isPending) return <p className="account-loading" role="status">Checking your account…</p>;

  if (session?.user) {
    const mfaEnabled = Boolean(session.user.twoFactorEnabled);
    return (
      <div className="account-card">
        <div className="account-summary">
          <span className="member-mark">{session.user.name.slice(0, 1).toUpperCase()}</span>
          <div><h2>{session.user.name}</h2><p>{session.user.email}</p></div>
          <button className="text-button" type="button" onClick={signOut} disabled={busy}>Sign out</button>
        </div>
        <div className="account-security">
          <div>
            <p className="section-kicker">Account security</p>
            <h3>{mfaEnabled ? "Authenticator MFA is on" : "Set up authenticator MFA"}</h3>
            <p>{mfaEnabled ? "This account can join conversations. A trusted device is remembered for 30 days." : "An authenticator app and recovery codes are required before this account can post or reply."}</p>
          </div>
          {!mfaEnabled && !enrollment && (
            <form className="account-form" onSubmit={beginMfa}>
              <label>Password to confirm setup
                <input type="password" value={factorPassword} onChange={(event) => setFactorPassword(event.target.value)} minLength={8} required autoComplete="current-password" />
              </label>
              <button className="button button-ink" type="submit" disabled={busy}>{busy ? "Preparing…" : "Set up MFA"}</button>
            </form>
          )}
          {mfaEnabled && (
            <form className="account-form" onSubmit={disableMfa}>
              <label>Password to confirm disabling MFA
                <input type="password" value={factorPassword} onChange={(event) => setFactorPassword(event.target.value)} minLength={8} required autoComplete="current-password" />
              </label>
              <button className="button button-outline" type="submit" disabled={busy}>Disable MFA</button>
            </form>
          )}
          {enrollment && (
            <form className="mfa-enrollment" onSubmit={finishMfaEnrollment}>
              <div className="mfa-qr"><QRCodeSVG value={enrollment.totpURI} size={188} aria-label="Authenticator setup QR code" /></div>
              <label>Six-digit authenticator code
                <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} required />
              </label>
              <button className="button button-ink" type="submit" disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Verify and enable MFA"}</button>
            </form>
          )}
          {backupCodes.length > 0 && (
            <div className="backup-codes">
              <strong>Save these recovery codes now</strong>
              <p>Each code works once. They will not be shown again.</p>
              <code>{backupCodes.join("\n")}</code>
              <button className="button button-outline" type="button" onClick={() => setBackupCodes([])}>I saved them</button>
            </div>
          )}
        </div>
        {notice && <p className="account-notice" role="status">{notice}</p>}
      </div>
    );
  }

  const isChallenge = view === "two-factor-challenge";
  const isReset = view === "reset-password";
  const isForgot = view === "forgot-password";
  const isSignUp = view === "sign-up";

  return (
    <div className="account-card">
      <p className="section-kicker">{isChallenge ? "Second factor" : isReset ? "Password reset" : isSignUp ? "Create account" : "Welcome back"}</p>
      <h2>{isChallenge ? "Verify it’s you." : isReset ? "Choose a new password." : isForgot ? "Reset your password." : isSignUp ? "Join the conversation." : "Sign in to continue."}</h2>
      <p className="account-intro">{isChallenge ? "Enter a current authenticator code, or use one of your recovery codes." : isReset ? "Use a strong, unique password for this account." : isForgot ? "We’ll send a reset link if that email has an account." : isSignUp ? "A verified email and authenticator MFA are required before posting." : "Your session will stay signed in on this device until you sign out or it expires."}</p>

      {isChallenge ? (
        <form className="account-form" onSubmit={(event) => verifySignInCode(event)}>
          <label>Authenticator code
            <input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} required />
          </label>
          <button className="button button-ink" type="submit" disabled={busy || code.length !== 6}>{busy ? "Verifying…" : "Verify and sign in"}</button>
          <button className="text-button" type="button" onClick={() => setView("backup-challenge")}>Use a recovery code</button>
        </form>
      ) : view === "backup-challenge" ? (
        <form className="account-form" onSubmit={(event) => verifySignInCode(event, true)}>
          <label>Single-use recovery code
            <input autoComplete="one-time-code" value={code} onChange={(event) => setCode(event.target.value.trim())} required />
          </label>
          <button className="button button-ink" type="submit" disabled={busy}>{busy ? "Verifying…" : "Use recovery code"}</button>
          <button className="text-button" type="button" onClick={() => setView("two-factor-challenge")}>Use authenticator instead</button>
        </form>
      ) : (
        <form className="account-form" onSubmit={submitAuth}>
          {isSignUp && <label>Name
            <input autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
          </label>}
          {!isReset && <label>Email
            <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} required />
          </label>}
          {!isForgot && <label>{isReset ? "New password" : "Password"}
            <input type="password" autoComplete={isSignUp || isReset ? "new-password" : "current-password"} value={isReset ? newPassword : password} onChange={(event) => isReset ? setNewPassword(event.target.value) : setPassword(event.target.value)} minLength={8} maxLength={128} required />
          </label>}
          <button className="button button-ink" type="submit" disabled={busy || ((isSignUp || isForgot || isReset) && !emailDeliveryReady)}>{busy ? "Please wait…" : isReset ? "Update password" : isForgot ? "Send reset link" : isSignUp ? "Create account" : "Sign in"}</button>
          {view === "sign-in" && <button className="text-button" type="button" onClick={resendVerification} disabled={busy || !emailDeliveryReady}>Resend verification email</button>}
        </form>
      )}

      {(isSignUp || isForgot || isReset) && !emailDeliveryReady && (
        <p className="account-service-note" role="status">Email delivery is not configured on this server, so sign-up and password recovery are temporarily unavailable. The site owner must configure Resend.</p>
      )}

      {!isChallenge && view !== "backup-challenge" && (
        <div className="account-switch">
          {view === "sign-in" && <button className="text-button" type="button" onClick={() => setView("forgot-password")}>Forgot password?</button>}
          {view === "sign-in" && <p>New here? <button className="text-button" type="button" onClick={() => setView("sign-up")}>Create an account</button></p>}
          {(isSignUp || isForgot || isReset) && <button className="text-button" type="button" onClick={() => setView("sign-in")}>Back to sign in</button>}
        </div>
      )}
      {notice && <p className="account-notice" role="status">{notice}</p>}
      <p className="account-footnote">Email verification links expire after one hour. Recovery codes are single use. Account email and TOTP secrets are never sent to the AI assistant.</p>
    </div>
  );
}