"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { FileText, ShieldAlert, KeyRound, Mail, ArrowRight } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(true);

  // Check if Firebase Client SDK initialized properly
  useEffect(() => {
    const isMockAdmin = localStorage.getItem("resume99_mock_admin") === "true";
    if (isMockAdmin) {
      router.push("/admin/dashboard");
      return;
    }

    if (!auth) {
      setIsFirebaseConfigured(false);
    } else {
      // If already logged in, redirect to dashboard
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
          router.push("/admin/dashboard");
        }
      });
      return () => unsubscribe();
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // If they typed a real email format, try Firebase auth
    if (trimmedEmail.includes("@") && isFirebaseConfigured) {
      if (!trimmedPassword) {
        setError("Please enter your password.");
        setLoading(false);
        return;
      }
      try {
        await signInWithEmailAndPassword(auth, trimmedEmail, trimmedPassword);
        router.push("/admin/dashboard");
      } catch (err: any) {
        console.error("Login failed:", err);
        setError(err.message || "Failed to authenticate admin credentials.");
        setLoading(false);
      }
      return;
    }

    // Default: check if lock passcode matches "04116"
    if (trimmedEmail === "04116" || trimmedPassword === "04116") {
      localStorage.setItem("resume99_mock_admin", "true");
      router.push("/admin/dashboard");
      setLoading(false);
      return;
    }

    setError("Invalid lock passcode. Please enter the correct code (04116) to open the admin dashboard.");
    setLoading(false);
  };

  const isEmailFormat = email.trim().includes("@");

  return (
    <div className="flex-1 bg-[#FAF9F6] text-[#111111] flex flex-col items-center justify-center p-6 min-h-screen">
      
      {/* Brand logo */}
      <Link href="/" className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-indigo-600 mb-8">
        <span className="bg-indigo-600 text-white rounded-md p-1.5 flex items-center justify-center shadow-sm">
          <FileText className="w-5 h-5" />
        </span>
        <span>Resume99 <span className="text-gray-900 font-sans font-black text-xs bg-gray-200 px-2 py-0.5 rounded-md ml-1">ADMIN</span></span>
      </Link>

      {/* Form Card */}
      <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 p-8 shadow-md space-y-6">
        <div className="space-y-1.5 text-center">
          <h2 className="text-xl font-bold font-serif">Admin Portal</h2>
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Sign in to manage resumes</p>
        </div>

        {!isFirebaseConfigured && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 leading-relaxed flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Developer Notice:</span> Firebase config is missing. Please enter the lock code <strong>04116</strong> to open the dashboard.
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-gray-400" />
              Lock Code / Admin Email
            </label>
            <input
              type="text"
              placeholder="Enter passcode (04116) or email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
              required
            />
          </div>

          {isEmailFormat && (
            <div className="space-y-1.5 mt-4 animate-in fade-in slide-in-from-top-1 duration-200">
              <label className="text-xs font-bold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-gray-400" />
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:border-indigo-600 focus:outline-none bg-gray-50/50 text-sm"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full font-bold py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow transition-transform hover:-translate-y-0.5 flex items-center justify-center gap-1.5 text-sm mt-6"
          >
            {loading ? "Verifying..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      <Link href="/" className="text-xs font-bold text-gray-500 hover:text-gray-900 mt-6 transition-colors">
        Return to Home Page
      </Link>

    </div>
  );
}
