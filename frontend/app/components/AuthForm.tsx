"use client";

import { useState } from "react";

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type AuthFormProps = {
    onLogin: (token: string) => void;
};

export default function AuthForm({ onLogin }: AuthFormProps) {
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            if (isRegistering) {
                const registerResponse = await fetch(
                    `${API_URL}/auth/register`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({ email, password }),
                    }
                );

                if (!registerResponse.ok) {
                    const data = await registerResponse.json();
                    throw new Error(
                        typeof data.detail === "string"
                            ? data.detail
                            : "Registration failed."
                    );
                }
            }

            const formData = new URLSearchParams();
            formData.append("username", email);
            formData.append("password", password);

            const loginResponse = await fetch(
                `${API_URL}/auth/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: formData,
                }
            );

            if (!loginResponse.ok) {
                throw new Error("Invalid email or password.");
            }

            const data = await loginResponse.json();
            onLogin(data.access_token);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-white">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8">
                <h1 className="mb-2 text-3xl font-bold">
                    InternTrack
                </h1>

                <p className="mb-8 text-slate-400">
                    {isRegistering
                        ? "Create your account to get started."
                        : "Sign in to manage your applications."}
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm">
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            minLength={8}
                            required
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3"
                        />
                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full rounded-lg bg-indigo-600 p-3 font-medium hover:bg-indigo-500 disabled:opacity-50"
                    >
                        {isSubmitting
                            ? "Please wait..."
                            : isRegistering
                                ? "Create Account"
                                : "Sign In"}
                    </button>
                </form>

                <button
                    onClick={() => {
                        setIsRegistering(!isRegistering);
                        setError("");
                    }}
                    className="mt-6 w-full text-sm text-indigo-400"
                >
                    {isRegistering
                        ? "Already have an account? Sign in"
                        : "Don't have an account? Register"}
                </button>
            </div>
        </main>
    );
}