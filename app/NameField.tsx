"use client";

import styles from "./shared.module.css";
import { useName } from "./history";

/**
 * 운세를 뽑는 사람 이름 입력칸.
 * 한 번 입력하면 브라우저에 기억되어 다음부터 다시 칠 필요가 없다.
 */
export default function NameField() {
  const { name, setName } = useName();

  return (
    <div className={styles.nameField}>
      <label className={styles.label} htmlFor="fortune-name">
        이름
      </label>
      <input
        id="fortune-name"
        type="text"
        className={styles.input}
        placeholder="홍길동"
        maxLength={40}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <span className={styles.nameHint}>
        {name.trim()
          ? `${name.trim()} 님의 기록으로 저장됩니다`
          : "비워 두면 익명으로 저장됩니다"}
      </span>
    </div>
  );
}
