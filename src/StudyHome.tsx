import { useState } from 'react'
import './StudyHome.css'

/**
 * Logged-in home: "วันนี้อยากฝึกอะไรครับ?"
 *
 * Purely presentational. App.tsx builds every card from the student's real data
 * (credits, scores, ด่าน, Writing drill progress, Notebook) and passes the click
 * handlers that open the real screens, so nothing here is a mock.
 *
 * Same look as the public guide page (/guide/): thick black borders, flat shadows,
 * one drop-down card per skill, all closed at first and only one open at a time.
 */

export type StudyHomeSkillKey = 'speaking' | 'reading' | 'listening' | 'writing' | 'notebook'

export type StudyHomeResume = {
  /** "Speaking", "Reading" … */
  skillName: string
  title: string
  detail: string
  /** "เมื่อวาน", "15 นาทีที่แล้ว" … */
  when: string
  done: boolean
  cta: string
  onClick: () => void
}

export type StudyHomeStep = {
  title: string
  sub?: string
  /** Real progress line, e.g. "ผ่านแล้ว 3 ด่าน". */
  progress?: string
  /** 0–100, drawn as a thin bar. */
  bar?: number
  done?: boolean
  cta: string
  onClick: () => void
}

export type StudyHomePick = {
  eyebrow: string
  title: string
  sub?: string
  /** Yellow rule chips ("อดีต → V2"). */
  rules?: string[]
  /** Notebook review lines: wrong → right. */
  review?: Array<{ wrong?: string; right: string }>
  cta?: string
  onClick?: () => void
}

export type StudyHomeCard = {
  key: StudyHomeSkillKey
  name: string
  line: string
  chips: Array<{ text: string; hot?: boolean }>
  /** Set when the skill is not in this student's course. */
  locked?: { courseTitle: string; courseUrl: string; bundleUrl: string }
  pick?: StudyHomePick
  pathTitle?: string
  steps: StudyHomeStep[]
  loop?: string
  /** "▶ ดูสาธิตการใช้" → the guide page section. */
  guideHref?: string
}

export type StudyHomeLink = {
  title: string
  sub: string
  cta: string
  href?: string
  onClick?: () => void
}

type StudyHomeProps = {
  name: string
  resume: StudyHomeResume | null
  /** Nothing practised yet: show "เริ่มต้นที่นี่" (placement test) instead of ทำต่อ. */
  isNew: boolean
  /** Other skills' last places, shown small under the main ทำต่อ card. */
  otherResumes: StudyHomeResume[]
  cards: StudyHomeCard[]
  links: StudyHomeLink[]
  /** "คอร์สของนักเรียน: Speaking, Reading" */
  enrolledNote?: string
  placementHref: string
}

const SKILL_NUMBER: Record<StudyHomeSkillKey, string> = {
  speaking: '1',
  reading: '2',
  listening: '3',
  writing: '4',
  notebook: '5'
}

export function StudyHome({
  name,
  resume,
  isNew,
  otherResumes,
  cards,
  links,
  enrolledNote,
  placementHref
}: StudyHomeProps) {
  const [openKey, setOpenKey] = useState<StudyHomeSkillKey | null>(null)

  return (
    <section className="studyHome" aria-label="หน้าแรก">
      <div className="shWrap">
        <header className="shHello">
          <small>สวัสดีครับ {name} 👋</small>
          <h1>วันนี้อยากฝึกอะไรครับ?</h1>
          <p>เลือกทักษะ แล้วทำตามขั้นได้เลยครับ</p>
          {enrolledNote ? <p className="shEnrolled">{enrolledNote}</p> : null}
        </header>

        {resume ? (
          <div className="shCont" data-testid="study-home-resume">
            <div>
              <div className="shK">{resume.done ? '✓ ครั้งที่แล้วทำเสร็จแล้ว' : '▶ ทำต่อจากครั้งที่แล้ว'}</div>
              <div className="shT">
                {resume.skillName} · {resume.title}
              </div>
              <div className="shS">
                {resume.detail} · {resume.when}
              </div>
            </div>
            <button type="button" className="shGo" onClick={resume.onClick}>
              {resume.cta}
            </button>
          </div>
        ) : isNew ? (
          <div className="shCont is-start" data-testid="study-home-start">
            <div>
              <div className="shK">🎯 เริ่มต้นที่นี่</div>
              <div className="shT">วัดระดับฟรี 15–20 นาที ครบ 4 ทักษะ</div>
              <div className="shS">
                รู้ผลทันที แล้วระบบแนะนำว่าแต่ละทักษะควรเริ่มตรงไหนครับ · หรือเลือกทักษะด้านล่างได้เลย
              </div>
            </div>
            <a className="shGo is-yellow" href={placementHref}>
              เริ่มวัดระดับ →
            </a>
          </div>
        ) : null}

        {otherResumes.length ? (
          <ul className="shOthers" aria-label="ที่ทำค้างไว้ในทักษะอื่น">
            {otherResumes.map((item) => (
              <li key={`${item.skillName}-${item.title}`}>
                <span>
                  <b>{item.skillName}</b> · {item.title}
                  <em>
                    {item.detail} · {item.when}
                  </em>
                </span>
                <button type="button" className="shGo is-small" onClick={item.onClick}>
                  {item.cta}
                </button>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="shSecTitle">เลือกทักษะ</div>

        {cards.map((card) => {
          const open = openKey === card.key
          const bodyId = `study-home-${card.key}`
          return (
            <section
              key={card.key}
              className={`shSkill is-${card.key}${open ? ' is-open' : ''}${card.locked ? ' is-locked' : ''}`}
              data-testid={`study-home-card-${card.key}`}
            >
              <button
                type="button"
                className="shSkillHead"
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => setOpenKey(open ? null : card.key)}
              >
                <span className="shSkillNum" aria-hidden="true">
                  {card.locked ? '🔒' : SKILL_NUMBER[card.key]}
                </span>
                <span className="shSkillText">
                  <span className="shSkillName">{card.name}</span>
                  <span className="shSkillLine">{card.line}</span>
                  <span className="shChips">
                    {card.locked ? (
                      <span className="shChip is-lock">🔒 ยังไม่อยู่ในคอร์สของนักเรียน</span>
                    ) : (
                      card.chips.map((chip) => (
                        <span key={chip.text} className={`shChip${chip.hot ? ' is-hot' : ''}`}>
                          {chip.text}
                        </span>
                      ))
                    )}
                  </span>
                </span>
                <span className="shChev" aria-hidden="true">
                  {open ? 'ปิด ▲' : 'เปิด ▼'}
                </span>
              </button>

              {open ? (
                <div className="shBody" id={bodyId}>
                  {card.locked ? (
                    <div className="shLock">
                      <p>
                        <b>{card.name}</b> ยังไม่อยู่ในคอร์สของนักเรียนครับ เลยยังเปิดส่วนนี้ไม่ได้
                      </p>
                      <div className="shLockLinks">
                        <a className="shGo is-yellow" href={card.locked.courseUrl} target="_blank" rel="noopener">
                          ดูคอร์ส {card.locked.courseTitle} →
                        </a>
                        <a className="shGo is-white" href={card.locked.bundleUrl} target="_blank" rel="noopener">
                          ดูแพ็กเกจ IELTS ครบ 4 ทักษะ →
                        </a>
                      </div>
                      <p className="shLockHelp">ถ้าสมัครคอร์สนี้แล้ว ทักแอดมิน English Plan ให้เปิดได้เลยครับ</p>
                    </div>
                  ) : (
                    <>
                      {card.pick ? (
                        <div className="shPick">
                          <div>
                            <div className="shK">{card.pick.eyebrow}</div>
                            <div className="shT">{card.pick.title}</div>
                            {card.pick.sub ? <div className="shS">{card.pick.sub}</div> : null}
                            {card.pick.rules?.length ? (
                              <div className="shRules">
                                {card.pick.rules.map((rule) => (
                                  <span key={rule}>{rule}</span>
                                ))}
                              </div>
                            ) : null}
                            {card.pick.review?.length ? (
                              <ul className="shReview">
                                {card.pick.review.map((line, index) => (
                                  <li key={`${line.right}-${index}`}>
                                    {line.wrong ? (
                                      <>
                                        <s>{line.wrong}</s> → <b>{line.right}</b>
                                      </>
                                    ) : (
                                      <b>{line.right}</b>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                          {card.pick.cta && card.pick.onClick ? (
                            <button type="button" className="shGo is-skill" onClick={card.pick.onClick}>
                              {card.pick.cta}
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                      {card.steps.length ? (
                        <>
                          <div className="shPathTitle">{card.pathTitle || `เส้นทาง ${card.name}`}</div>
                          <ul className="shSteps">
                            {card.steps.map((step, index) => (
                              <li key={step.title}>
                                <span className={`shN${step.done ? ' is-done' : ''}`} aria-hidden="true">
                                  {step.done ? '✓' : index + 1}
                                </span>
                                <span className="shSt">
                                  {step.title}
                                  {step.sub || step.progress ? (
                                    <span className="shSd">
                                      {step.sub}
                                      {step.sub && step.progress ? ' · ' : ''}
                                      {step.progress ? <b>{step.progress}</b> : null}
                                    </span>
                                  ) : null}
                                  {typeof step.bar === 'number' ? (
                                    <span className="shBar" aria-hidden="true">
                                      <i style={{ width: `${Math.max(0, Math.min(100, step.bar))}%` }} />
                                    </span>
                                  ) : null}
                                </span>
                                <button type="button" className="shGo is-small" onClick={step.onClick}>
                                  {step.cta}
                                </button>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : null}
                      {card.loop ? (
                        <p className="shLoop">
                          {card.loop}
                          {card.guideHref ? (
                            <>
                              {' · '}
                              <a className="shHow" href={card.guideHref} target="_blank" rel="noopener">
                                ▶ ดูสาธิตการใช้
                              </a>
                            </>
                          ) : null}
                        </p>
                      ) : null}
                    </>
                  )}
                </div>
              ) : null}
            </section>
          )
        })}

        <div className="shMore">
          {links.map((link) =>
            link.href ? (
              <a key={link.title} className="shMini" href={link.href}>
                <b>{link.title}</b>
                <span>{link.sub}</span>
                <em>{link.cta}</em>
              </a>
            ) : (
              <button key={link.title} type="button" className="shMini" onClick={link.onClick}>
                <b>{link.title}</b>
                <span>{link.sub}</span>
                <em>{link.cta}</em>
              </button>
            )
          )}
        </div>
      </div>
    </section>
  )
}
