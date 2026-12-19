import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useStack, type SyncedState } from "./stack-store";
import { supabase } from "./supabase";

export type AccountStatus = "unavailable" | "loading" | "signedOut" | "signedIn";

export interface SyncInfo {
  syncing: boolean;
  lastSyncedAt: number | null;
  error: string | null;
}

type Result = { error: string | null };

interface AccountContextValue {
  status: AccountStatus;
  email: string | null;
  name: string | null;
  sync: SyncInfo;
  signIn: (email: string, password: string) => Promise<Result>;
  signUp: (email: string, password: string, name: string) => Promise<Result & { needsConfirm: boolean }>;
  resetPassword: (email: string) => Promise<Result>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<Result>;
  syncNow: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

const PUSH_DELAY_MS = 2000;

/** Plain-language versions of the auth errors people actually hit. */
function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Try again or reset your password.";
  if (m.includes("email not confirmed")) return "Confirm your email first: check your inbox for the link.";
  if (m.includes("already registered")) return "An account with this email already exists. Sign in instead.";
  if (m.includes("password") && m.includes("6")) return "Use a password of at least 6 characters.";
  if (m.includes("network") || m.includes("fetch")) return "Can't reach BioSync right now. Check your connection.";
  return message;
}

/**
 * Optional account with cloud sync. Signed out (or with no Supabase keys) the
 * app behaves exactly as before: everything stays on the phone.
 */
export function AccountProvider({ children }: { children: ReactNode }) {
  const stack = useStack();
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AccountStatus>(supabase ? "loading" : "unavailable");
  const [sync, setSync] = useState<SyncInfo>({ syncing: false, lastSyncedAt: null, error: null });

  // Which user's cloud copy has been pulled on this launch; pushes wait for it
  // so a fresh device never overwrites the cloud with its seed data.
  const hydratedFor = useRef<string | null>(null);
  const stackRef = useRef(stack);
  stackRef.current = stack;

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setStatus(data.session ? "signedIn" : "signedOut");
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setStatus(next ? "signedIn" : "signedOut");
      if (!next) hydratedFor.current = null;
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id ?? null;

  const snapshot = (): SyncedState => {
    const s = stackRef.current;
    return { cabinet: s.items, logs: s.logs, rules: s.settings, reminders: s.reminders };
  };

  const push = useCallback(async () => {
    if (!supabase || !userId || hydratedFor.current !== userId) return;
    setSync((p) => ({ ...p, syncing: true }));
    const { error } = await supabase
      .from("user_state")
      .upsert({ user_id: userId, data: snapshot(), updated_at: new Date().toISOString() });
    setSync({
      syncing: false,
      lastSyncedAt: error ? null : Date.now(),
      error: error ? friendly(error.message) : null,
    });
  }, [userId]);

  // ponytail: last write wins per user. A merge of concurrent edits from two
  // devices is only worth building if people report lost changes.
  const pull = useCallback(async () => {
    if (!supabase || !userId) return;
    setSync((p) => ({ ...p, syncing: true }));
    const { data, error } = await supabase
      .from("user_state")
      .select("data")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) {
      setSync({ syncing: false, lastSyncedAt: null, error: friendly(error.message) });
      return;
    }
    hydratedFor.current = userId;
    if (data?.data) {
      stackRef.current.replaceSynced(data.data as SyncedState);
      setSync({ syncing: false, lastSyncedAt: Date.now(), error: null });
    } else {
      // First sign-in anywhere: this phone's cabinet becomes the cloud copy.
      await push();
    }
  }, [userId, push]);

  useEffect(() => {
    if (userId && hydratedFor.current !== userId) void pull();
  }, [userId, pull]);

  // Push local changes a moment after they settle.
  useEffect(() => {
    if (!userId || hydratedFor.current !== userId) return;
    const t = setTimeout(() => void push(), PUSH_DELAY_MS);
    return () => clearTimeout(t);
  }, [userId, push, stack.items, stack.logs, stack.settings, stack.reminders]);

  const value = useMemo<AccountContextValue>(() => {
    const meta = session?.user.user_metadata as { name?: string } | undefined;
    const missing: Result = { error: "Accounts aren't switched on in this build yet." };
    return {
      status,
      email: session?.user.email ?? null,
      name: meta?.name ?? null,
      sync,
      signIn: async (email, password) => {
        if (!supabase) return missing;
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        return { error: error ? friendly(error.message) : null };
      },
      signUp: async (email, password, name) => {
        if (!supabase) return { ...missing, needsConfirm: false };
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { name: name.trim() } },
        });
        return { error: error ? friendly(error.message) : null, needsConfirm: !error && !data.session };
      },
      resetPassword: async (email) => {
        if (!supabase) return missing;
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        return { error: error ? friendly(error.message) : null };
      },
      signOut: async () => {
        await supabase?.auth.signOut();
      },
      deleteAccount: async () => {
        if (!supabase) return missing;
        const { error } = await supabase.rpc("delete_my_account");
        if (!error) await supabase.auth.signOut();
        return { error: error ? friendly(error.message) : null };
      },
      syncNow: async () => {
        if (hydratedFor.current === userId) await push();
        else await pull();
      },
    };
  }, [status, session, sync, userId, push, pull]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside AccountProvider");
  return ctx;
}
