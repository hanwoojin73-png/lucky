"use client";

import { useCallback, useEffect, useState } from "react";
import { getBrowserSupabase } from "./lib/supabaseBrowser";

export const AUTH_EVENT = "cheongi:auth-change";

/** 로그인한 사람의 이메일. addRecord 가 동기적으로 참조하려고 모듈에 캐시해 둔다. */
let currentEmail: string | null = null;

export function getCurrentEmail(): string | null {
  return currentEmail;
}

/** 서버 라우트에 붙일 인증 헤더. 로그인 전이면 빈 객체를 돌려준다. */
export async function authHeader(): Promise<Record<string, string>> {
  const supabase = getBrowserSupabase();
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export type AuthState = {
  email: string | null;
  ready: boolean; // 세션 확인이 끝났는지
  available: boolean; // Supabase 설정이 되어 있는지
};

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    email: null,
    ready: false,
    available: false,
  });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const supabase = getBrowserSupabase();
    if (!supabase) {
      setState({ email: null, ready: true, available: false });
      return;
    }

    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      currentEmail = data.session?.user.email ?? null;
      setState({ email: currentEmail, ready: true, available: true });
    });

    // 로그인/로그아웃/토큰 갱신을 모두 여기서 받는다
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      currentEmail = session?.user.email ?? null;
      setState({ email: currentEmail, ready: true, available: true });
      // 기록 목록이 새 계정 기준으로 다시 불러오도록 알린다
      window.dispatchEvent(new Event(AUTH_EVENT));
    });

    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setMessage(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(
        error.message.includes("Invalid login credentials")
          ? "이메일 또는 비밀번호가 맞지 않습니다."
          : `로그인 실패: ${error.message}`
      );
    }
    setBusy(false);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    setMessage(null);

    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setMessage(
        error.message.includes("at least")
          ? "비밀번호는 6자 이상이어야 합니다."
          : `가입 실패: ${error.message}`
      );
    } else if (!data.session) {
      // 대시보드에서 이메일 확인이 켜져 있는 경우
      setMessage("가입 확인 메일을 보냈습니다. 메일의 링크를 눌러 인증해 주세요.");
    }
    setBusy(false);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    setBusy(true);
    await supabase.auth.signOut();
    setBusy(false);
  }, []);

  return { ...state, busy, message, signIn, signUp, signOut };
}
