import { Activity, Bell, Calendar, ChevronRight, FileText, GraduationCap, LogIn, Map, Settings, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";

export default function MorePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-[32px] font-bold leading-[38px] tracking-tight">
        More
      </h1>

      <div className="grouped">
        <Link href="/roadmap" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Map size={20} className="text-[var(--accent)]" />
            <span className="text-[16px]">20-Week Roadmap &amp; Checkpoints</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/calendar" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Calendar size={20} className="text-[var(--negative)]" />
            <span className="text-[16px]">Economic Calendar &amp; Outlook</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/market" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Activity size={20} className="text-[var(--positive)]" />
            <span className="text-[16px]">ATR SL Helper &amp; Correlation Matrix</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/ai" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Sparkles size={20} className="text-[var(--accent)]" />
            <span className="text-[16px]">AI Analysis (Groq)</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/learn" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <GraduationCap size={20} className="text-[var(--positive)]" />
            <span className="text-[16px]">Quiz, Flashcards &amp; Backup</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/notifications" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-[var(--accent)]" />
            <span className="text-[16px]">Telegram Alerts</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/notes" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <FileText size={20} className="text-[var(--accent)]" />
            <span className="text-[16px]">Notes, Cheat Sheet &amp; Golden Rules</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/plan" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-[var(--positive)]" />
            <span className="text-[16px]">Plan Versioning &amp; Overfitting Guard</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/go-live" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <ShieldCheck size={20} className="text-[var(--caution)]" />
            <span className="text-[16px]">Go-live Readiness Score</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/settings" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <Settings size={20} className="text-[var(--label-2)]" />
            <span className="text-[16px]">Profile &amp; risk settings</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>

        <Link href="/login" className="grouped-row hover:bg-[var(--surface-2)]/60">
          <div className="flex items-center gap-3">
            <LogIn size={20} className="text-[var(--positive)]" />
            <span className="text-[16px]">Sign in / Account</span>
          </div>
          <ChevronRight size={18} className="text-[var(--label-3)]" />
        </Link>
      </div>
    </div>
  );
}
