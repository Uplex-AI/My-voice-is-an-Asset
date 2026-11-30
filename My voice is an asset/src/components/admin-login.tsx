"use client";

import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Mic2 } from "lucide-react";
import Link from "next/link";

export function AdminLogin() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Admin sign-in is unavailable.");
      window.location.assign("/admin");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Admin sign-in could not be started.");
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-screen">
      <div className="admin-login-backdrop" />
      <section className="admin-login-card">
        <Link className="admin-login-brand" href="/"><span className="admin-login-logo"><Mic2 size={24} /></span><span><strong>MY VOICE IS AN ASSET TV</strong><small>ADMIN WORKSPACE</small></span></Link>
        <div className="admin-login-intro"><span className="admin-login-kicker"><LockKeyhole size={14} /> PRIVATE ACCESS</span><h1>Welcome back.</h1><p>Sign in to manage episodes, messages, and the stories we share.</p></div>
        {error && <p className="admin-error" role="alert">{error}</p>}
        <form className="admin-login-form" onSubmit={startLogin}>
          <label htmlFor="admin-email">Admin email</label>
          <input id="admin-email" name="email" type="email" autoComplete="username" required />
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
          <button className="button button-primary admin-login-button" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}{!loading && <ArrowRight size={17} />}</button>
        </form>
        <div className="admin-login-note"><span className="preview-dot" />Set your admin password and session secret in `.env.local` before signing in.</div>
        <Link className="admin-back-link" href="/"><ArrowLeft size={14} /> Back to the website</Link>
      </section>
    </main>
  );
}
