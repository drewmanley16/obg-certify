"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

type Credential = {
  id: string;
  studentName: string;
  email: string;
  courseName: string;
  issueDate: string;
  claimedAt: string | null;
  walletAddress: string | null;
  tokenId: string | null;
  emailSentAt: string | null;
  createdAt: string;
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [form, setForm] = useState({ studentName: "", email: "", courseName: "Oregon Blockchain Group: Blockchain 101" });
  const [issuing, setIssuing] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchCredentials = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/credentials/list");
    if (res.ok) {
      const data = await res.json();
      setCredentials(data.credentials);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (authed) fetchCredentials();
  }, [authed, fetchCredentials]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setAuthed(true);
    } else {
      toast.error("Wrong password");
    }
  }

  async function issueCredential(e: React.FormEvent) {
    e.preventDefault();
    setIssuing(true);
    const res = await fetch("/api/credentials/issue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      toast.success(`Credential issued and email sent to ${form.email}`);
      setForm({ ...form, studentName: "", email: "" });
      fetchCredentials();
    } else {
      const data = await res.json();
      toast.error(data.error || "Failed to issue credential");
    }
    setIssuing(false);
  }

  async function deleteCredential(credentialId: string, name: string) {
    if (!confirm(`Delete credential for ${name}? This cannot be undone.`)) return;
    const res = await fetch(`/api/credentials/${credentialId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Credential deleted");
      fetchCredentials();
    } else {
      toast.error("Failed to delete");
    }
  }

  async function resendEmail(credentialId: string, email: string) {
    const res = await fetch("/api/credentials/resend-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credentialId }),
    });
    if (res.ok) {
      toast.success(`Email resent to ${email}`);
    } else {
      toast.error("Failed to resend email");
    }
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle>OBG Admin</CardTitle>
            <CardDescription>Sign in to manage credentials</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={login} className="space-y-4">
              <div className="space-y-2">
                <Label>Password</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Admin password"
                />
              </div>
              <Button type="submit" className="w-full">Sign In</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">OBG Credential Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Issue and manage Blockchain 101 credentials</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              setAuthed(false);
            }}
          >
            Sign Out
          </Button>
        </div>

        {/* Issue Credential Form */}
        <Card>
          <CardHeader>
            <CardTitle>Issue New Credential</CardTitle>
            <CardDescription>
              Enter the student's details. An email with their claim link will be sent automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={issueCredential} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Student Name</Label>
                  <Input
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    placeholder="Jane Smith"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Student Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="jane@example.com"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Course Name</Label>
                <Input
                  value={form.courseName}
                  onChange={(e) => setForm({ ...form, courseName: e.target.value })}
                />
              </div>
              <Button type="submit" disabled={issuing}>
                {issuing ? "Issuing..." : "Issue Credential & Send Email"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Credentials Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Issued Credentials ({credentials.length})</CardTitle>
            <Button variant="outline" size="sm" onClick={fetchCredentials} disabled={loading}>
              Refresh
            </Button>
          </CardHeader>
          <CardContent>
            {credentials.length === 0 ? (
              <p className="text-gray-400 text-sm">No credentials issued yet.</p>
            ) : (
              <div className="space-y-3">
                {credentials.map((cred) => (
                  <div key={cred.id} className="flex items-start justify-between p-4 rounded-lg border bg-white gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-900">{cred.studentName}</span>
                        <Badge variant={cred.claimedAt ? "default" : "secondary"}>
                          {cred.claimedAt ? "Claimed" : "Pending"}
                        </Badge>
                        {!cred.emailSentAt && (
                          <Badge variant="destructive">Email not sent</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{cred.email}</p>
                      {cred.claimedAt && cred.tokenId && (
                        <p className="text-xs text-gray-400 mt-1">
                          Token #{cred.tokenId} · {cred.walletAddress?.slice(0, 6)}...{cred.walletAddress?.slice(-4)}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <a
                        href={`/verify/${cred.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-blue-600 hover:underline"
                      >
                        View
                      </a>
                      <Separator orientation="vertical" className="h-4" />
                      <button
                        onClick={() => resendEmail(cred.id, cred.email)}
                        className="text-xs text-gray-500 hover:text-gray-900"
                      >
                        Resend Email
                      </button>
                      <Separator orientation="vertical" className="h-4" />
                      <button
                        onClick={() => deleteCredential(cred.id, cred.studentName)}
                        className="text-xs text-red-400 hover:text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
