import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, PrimaryButton } from '../components/ui'
import { Ri } from '../components/Ri'
import { REWARD_P, formatP } from '../components/ClaimBanner'
import { SLEEP_REWARD_MIN_EFF, STRESS_REWARD_MAX, WALK_REWARD_STEPS } from '../components/PointGuide'
import { METRIC_STYLE, type MetricId } from '../metricStyle'
import { SURVEY_OPEN } from '../survey'
import ringWearImg from '../assets/guide/ring-wear.jpg'
import ringDetailImg from '../assets/guide/ring-detail.png'

/**
 * 처음 안내 3장 — 반지 연결 직후 한 번 (docs/GUIDE-COPY.md 0장).
 * 1 포인트 미션 → 2 끼는 법 → 3 잘 때도 끼기. 문장은 이용가이드 7·1·6번과 같다.
 */
type Mission = { id: Exclude<MetricId, 'hr' | 'spo2' | 'temp' | 'hrv'>; label: string; rule: string; p: number }

const DAILY: Mission[] = [
  { id: 'stress', label: '스트레스', rule: `스트레스 지수 ${STRESS_REWARD_MAX} 이하`, p: REWARD_P.stress },
  { id: 'walk', label: '걷기', rule: `${WALK_REWARD_STEPS.toLocaleString('ko-KR')}걸음 이상`, p: REWARD_P.walk },
  { id: 'sleep', label: '수면', rule: `수면 효율 ${SLEEP_REWARD_MIN_EFF}% 이상`, p: REWARD_P.sleep },
  { id: 'diet', label: '식단', rule: '식단 사진 올리기', p: REWARD_P.diet },
]

function MissionRow({ m }: { m: Mission }) {
  const s = METRIC_STYLE[m.id]
  return (
    <li className="sg-mission">
      <span className="sg-mission-ico" style={{ background: s.soft, color: s.color }}>
        <Ri name={s.icon} fill size={24} />
      </span>
      <span className="sg-mission-text">
        <b>{m.label}</b>
        <em>{m.rule}</em>
      </span>
      <strong>{formatP(m.p)}</strong>
    </li>
  )
}

/** 미션 목록 — 처음 안내 1장과 사용 방법 화면이 같이 쓴다 */
export function MissionList() {
  return (
    <>
      <ul className="sg-missions">
        {DAILY.map((m) => <MissionRow key={m.id} m={m} />)}
      </ul>
      {SURVEY_OPEN && (
        <ul className="sg-missions sg-monthly">
          <MissionRow m={{ id: 'survey', label: '설문', rule: '한 달에 한 번 참여', p: REWARD_P.survey }} />
        </ul>
      )}
    </>
  )
}

function PointsPage() {
  return (
    <>
      <h2 className="sg-title">매일 이렇게 하면<br />포인트를 받아요</h2>
      <p className="sg-lead">미션마다 하루에 한 번 받아요.</p>
      <MissionList />
      <p className="sg-note">포인트는 홈에서 받기 버튼을 눌러 받아요.</p>
    </>
  )
}

/**
 * 손바닥이 위를 향한 손 + 검지 반지 (Higgsfield 생성 이미지), 오른쪽 아래에 반지 확대 사진(로고·배경 지운 ring.png를 2배로).
 * 손의 반지 → 확대 사진으로 점선, 확대 사진에서 안쪽 센서에 초록 동그라미.
 */
export function RingFigure() {
  return (
    <div className="sg-figure">
      <img src={ringWearImg} alt="손바닥이 위를 향한 손, 검지에 낀 반지" width={640} height={640} />
      {/* 이미지와 같은 640 좌표계. 반지 중심 ≈ (253, 245), 확대 상자 왼쪽 위 ≈ (410, 352) */}
      <svg viewBox="0 0 640 640" aria-hidden>
        <ellipse cx="253" cy="245" rx="44" ry="32" fill="none" stroke="var(--brand-green)" strokeWidth="6" />
        <path d="M290 266 L414 356" stroke="var(--brand-green)" strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" />
      </svg>
      <div className="sg-figure-detail">
        <img src={ringDetailImg} alt="반지 안쪽 센서 확대" width={288} height={386} />
        {/* 확대 사진 좌표계(288×386). 가운데 볼록한 센서 */}
        <svg viewBox="0 0 288 386" aria-hidden>
          <circle cx="212" cy="208" r="38" fill="none" stroke="var(--brand-green)" strokeWidth="9" />
        </svg>
        <span className="sg-figure-tag">센서</span>
      </div>
    </div>
  )
}

function WearPage() {
  return (
    <>
      <RingFigure />
      <h2 className="sg-title">센서가 손바닥 쪽을<br />향하게 끼워 주세요</h2>
      <p className="sg-lead">너무 헐겁거나 꽉 끼면<br />값이 다르게 나와요.</p>
    </>
  )
}

function SleepPage() {
  const s = METRIC_STYLE.sleep
  return (
    <>
      <span className="sg-hero-ico" style={{ background: s.soft, color: s.color }}>
        <Ri name={s.icon} fill size={44} />
      </span>
      <h2 className="sg-title">잘 때도 끼고 주무세요</h2>
      <p className="sg-lead">수면 기록이 있어야</p>
      <ul className="sg-checks">
        <li><Ri name="check" size={20} /><span>수면 포인트를 받아요<small>수면 효율 {SLEEP_REWARD_MIN_EFF}% 이상</small></span></li>
        <li><Ri name="check" size={20} /><span>바디 리듬 점수가 나와요<small>유효 기록 7회부터</small></span></li>
      </ul>
      <p className="sg-note">t.ring은 의료기기가 아니에요.</p>
    </>
  )
}

const PAGES = [PointsPage, WearPage, SleepPage]

export function StartGuideScreen() {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const touchX = useRef<number | null>(null)
  const last = page === PAGES.length - 1
  const goHome = () => navigate('/vitaling/home', { replace: true })
  const go = (n: number) => setPage(Math.max(0, Math.min(PAGES.length - 1, n)))
  const Page = PAGES[page]

  return (
    <div className="stage">
      <Phone>
        <div
          className="screen sg-screen"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            touchX.current = null
            if (Math.abs(dx) > 50) go(page + (dx < 0 ? 1 : -1))
          }}
        >
          <header className="sg-header">
            {page > 0 ? (
              <button type="button" className="icon-btn" aria-label="이전" onClick={() => go(page - 1)}>
                <Ri name="arrow-left-s" size={26} />
              </button>
            ) : <span />}
            {!last ? (
              <button type="button" className="sg-skip" onClick={goHome}>건너뛰기</button>
            ) : <span />}
          </header>

          <div className="scroll sg-body" key={page}>
            <Page />
          </div>

          <div className="footer sg-footer">
            <div className="sg-dots" aria-label={`${PAGES.length}장 중 ${page + 1}장`}>
              {PAGES.map((_, i) => <i key={i} className={i === page ? 'on' : ''} />)}
            </div>
            <PrimaryButton onClick={() => (last ? goHome() : go(page + 1))}>{last ? '홈으로' : '다음'}</PrimaryButton>
            {/* 마지막 장에만 보이지만 자리는 늘 잡아 둔다 → 장을 넘겨도 버튼 위치가 그대로 */}
            <button
              type="button"
              className={`sg-guide-link ${last ? '' : 'off'}`}
              aria-hidden={!last}
              tabIndex={last ? 0 : -1}
              onClick={() => navigate('/vitaling/guide')}
            >
              이용가이드 전체 보기
            </button>
          </div>
        </div>
      </Phone>
    </div>
  )
}
