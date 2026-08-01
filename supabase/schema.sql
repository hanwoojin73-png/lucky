-- 천기누설 — 운세 기록 테이블
-- Supabase 대시보드 > SQL Editor 에 붙여넣고 실행하세요.

create table if not exists public.fortunes (
  id        text primary key,                     -- 기록 구분용 ID (앱에서 생성)
  drawn_at  timestamptz not null default now(),   -- 날짜 (뽑은 시각)
  name      text not null,                        -- 이름 (뽑은 사람)
  content   text not null                         -- 운세 내용
);

-- 이름별 최신순 조회를 위한 인덱스
create index if not exists fortunes_name_drawn_at_idx
  on public.fortunes (name, drawn_at desc);

-- RLS 를 켜되 정책은 만들지 않는다.
-- → 공개 키(publishable)로는 이 테이블을 읽지도 쓰지도 못한다.
--   모든 접근은 비밀 키를 쓰는 서버 라우트(/api/fortunes)를 거친다.
alter table public.fortunes enable row level security;
