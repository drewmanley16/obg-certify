import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#1a1a2e] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <div className="inline-block bg-white/10 text-white/70 text-xs font-medium px-3 py-1 rounded-full mb-6 tracking-widest uppercase">
          Oregon Blockchain Group
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">
          Verifiable Credentials
        </h1>
        <p className="text-white/60 text-lg mb-10">
          Blockchain-backed certificates for OBG course completions.
          Permanent, verifiable, and shareable on LinkedIn.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/admin"
            className="bg-white text-[#1a1a2e] font-semibold px-6 py-3 rounded-lg hover:bg-white/90 transition-colors"
          >
            Admin Dashboard →
          </Link>
        </div>
        <p className="text-white/30 text-sm mt-8">
          Students: check your email for your unique claim link.
        </p>
      </div>
    </div>
  );
}
