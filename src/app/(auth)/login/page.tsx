"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import BrandMark from "@/components/ui/BrandMark";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    router.refresh();
    router.push("/");
  }

  return (
    <main className="min-h-screen bg-surface taste-grid-surface flex flex-col justify-between p-6 sm:p-10">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="text-[17px] font-semibold tracking-tight text-text-primary">
            Studento Education
          </span>
        </div>
        <span className="font-mono-tabular text-[13px] text-text-muted">
          Instructor Portal
        </span>
      </header>

      <section className="max-w-5xl w-full mx-auto my-auto py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center taste-enter">
        <div className="lg:col-span-6 space-y-5">
          <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container border border-border-light text-[13px] font-medium text-text-secondary">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Front-End · React · Web Workshop
          </p>
          <h1 className="text-[36px] sm:text-[46px] leading-[1.08] font-medium text-text-primary">
            Course operations for cohorts, lessons, and student progress.
          </h1>
          <p className="text-[16px] leading-[1.6] text-text-secondary max-w-md">
            Track weekly sessions, publish homework briefs from GitHub, and share expiring progress portals with each cohort.
          </p>
          <dl className="pt-2 grid grid-cols-3 gap-4 max-w-md border-t border-border-light">
            <div>
              <dt className="text-[13px] text-text-muted">Tracks</dt>
              <dd className="font-mono-tabular text-[22px] font-medium text-text-primary mt-0.5">3</dd>
            </div>
            <div>
              <dt className="text-[13px] text-text-muted">Cohorts</dt>
              <dd className="font-mono-tabular text-[22px] font-medium text-text-primary mt-0.5">17</dd>
            </div>
            <div>
              <dt className="text-[13px] text-text-muted">Lessons</dt>
              <dd className="font-mono-tabular text-[22px] font-medium text-text-primary mt-0.5">445</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-6 lg:pl-6">
          <div className="w-full max-w-md lg:ml-auto bg-white dark:bg-surface-gray-dark border border-border-light rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="text-[20px] font-semibold text-text-primary">
                Sign in to workspace
              </h2>
              <p className="text-[14px] text-text-muted mt-1">
                Use your instructor email and password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {error && (
                <div
                  role="alert"
                  className="px-4 py-3 bg-error-light border border-error/25 text-error text-[14px] rounded-lg"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-[13px] font-medium text-text-secondary mb-1.5"
                >
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="instructor@studento.example"
                  className="w-full h-11 bg-surface border border-border-light rounded-lg px-3.5 text-text-primary text-[15px] placeholder:text-text-muted transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-[13px] font-medium text-text-secondary mb-1.5"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 bg-surface border border-border-light rounded-lg px-3.5 text-text-primary text-[15px] placeholder:text-text-muted transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 mt-2 inline-flex items-center justify-center gap-2 bg-primary text-white rounded-lg text-[15px] font-medium hover:bg-primary-hover active:scale-[0.99] disabled:opacity-60 transition-all cursor-pointer"
              >
                <span>{loading ? "Signing in…" : "Open workspace"}</span>
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="max-w-5xl w-full mx-auto flex items-center justify-between text-[13px] text-text-muted border-t border-border-light pt-4">
        <span>Studento Education</span>
        <span className="font-mono-tabular">Cohort &amp; Lesson Manager</span>
      </footer>
    </main>
  );
}
