"use client";

import { useState } from "react";
import styles from "./shared.module.css";
import { useAuth } from "./auth";

/**
 * 이메일·비밀번호 로그인 패널.
 * 로그인하면 운세 기록이 계정에 저장되어 다른 기기에서도 이어진다.
 */
export default function AuthPanel() {
  const { email, ready, available, busy, message, signIn, signUp, signOut } = useAuth();
  const [inputEmail, setInputEmail] = useState("");
  const [password, setPassword] = useState("");

  // 서버 렌더 결과와 어긋나지 않도록 세션 확인 전에는 자리만 잡아 둔다
  if (!ready) return <div className={styles.authPanel} aria-hidden />;

  if (!available) {
    return (
      <div className={styles.authPanel}>
        <span className={styles.nameHint}>
          🔌 Supabase 연결 후 로그인을 쓸 수 있습니다
        </span>
      </div>
    );
  }

  if (email) {
    return (
      <div className={styles.authPanel}>
        <div className={styles.authSignedIn}>
          <span className={styles.authWho}>
            <span className={styles.authAvatar}>{email[0]?.toUpperCase()}</span>
            {email}
          </span>
          <button
            className={styles.historyClear}
            onClick={() => void signOut()}
            disabled={busy}
            type="button"
          >
            로그아웃
          </button>
        </div>
        <span className={styles.nameHint}>
          뽑은 운세가 이 계정에 저장됩니다
        </span>
      </div>
    );
  }

  const canSubmit = inputEmail.includes("@") && password.length >= 6 && !busy;

  return (
    <div className={styles.authPanel}>
      <span className={styles.authTitle}>로그인하면 운세 기록이 저장됩니다</span>

      <div className={styles.authRow}>
        <input
          type="email"
          className={styles.input}
          placeholder="이메일"
          autoComplete="email"
          value={inputEmail}
          onChange={(e) => setInputEmail(e.target.value)}
        />
        <input
          type="password"
          className={styles.input}
          placeholder="비밀번호 (6자 이상)"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      <div className={styles.authRow}>
        <button
          className={styles.button}
          onClick={() => void signIn(inputEmail, password)}
          disabled={!canSubmit}
          type="button"
        >
          로그인
        </button>
        <button
          className={styles.authSecondary}
          onClick={() => void signUp(inputEmail, password)}
          disabled={!canSubmit}
          type="button"
        >
          가입하기
        </button>
      </div>

      {message && <span className={styles.authMessage}>{message}</span>}
      <span className={styles.nameHint}>
        로그인하지 않아도 운세는 볼 수 있어요. 기록만 이 브라우저에 남습니다.
      </span>
    </div>
  );
}
