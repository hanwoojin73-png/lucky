"use client";

import styles from "./shared.module.css";
import {
  FortuneType,
  TYPE_LABELS,
  clearRecords,
  formatAt,
  useFortuneHistory,
} from "./history";
import { useAuth } from "./auth";

type Props = {
  /** 특정 운세 종류만 보여줄 때 지정. 생략하면 전체 기록을 보여준다. */
  type?: FortuneType;
};

export default function FortuneHistory({ type }: Props) {
  const { records, loaded, sync } = useFortuneHistory(type);
  const { email } = useAuth();
  const who = email ?? "";

  return (
    <section className={styles.history}>
      <div className={styles.historyHead}>
        <h2 className={styles.historyTitle}>
          📖 {who ? `${who} 님의 운세 기록` : "내 운세 기록"}
        </h2>
        {records.length > 0 && (
          <button
            className={styles.historyClear}
            onClick={() => void clearRecords(type)}
            type="button"
          >
            기록 지우기
          </button>
        )}
      </div>

      {!loaded ? null : records.length === 0 ? (
        <p className={styles.historyEmpty}>
          아직 기록이 없습니다. 운세를 뽑으면 여기에 쌓입니다.
        </p>
      ) : (
        <div className={styles.historyScroll}>
          <table className={styles.historyTable}>
            <thead>
              <tr>
                <th className={styles.thTime}>뽑은 시각</th>
                {!type && <th className={styles.thType}>종류</th>}
                <th>뽑은 운세</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td className={styles.tdTime}>{formatAt(r.at)}</td>
                  {!type && (
                    <td>
                      <span className={styles.historyBadge}>
                        {TYPE_LABELS[r.type]}
                      </span>
                    </td>
                  )}
                  <td>{r.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className={styles.note}>
        {sync === "synced" ? (
          <>☁️ 계정에 저장됩니다 · 다른 기기에서도 이어집니다 · 최근 50건 보관</>
        ) : (
          <>💾 이 브라우저에만 저장됩니다 · 로그인하면 계정에 남습니다 · 최근 50건 보관</>
        )}
      </p>
    </section>
  );
}
