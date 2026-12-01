import { createPortal } from 'react-dom'
import type { TrialUpsell } from './trialLimits'
import './TrialUpsellModal.css'

/** Shown when a free-trial account reaches a limit: what happened + one link to the course. */
export function TrialUpsellModal({ upsell, onClose }: { upsell: TrialUpsell | null; onClose: () => void }) {
  if (!upsell || typeof document === 'undefined') return null
  return createPortal(
    <div className="trialUpsellBackdrop" role="dialog" aria-modal="true" aria-label={upsell.title} onClick={onClose}>
      <div className="trialUpsellCard" onClick={(event) => event.stopPropagation()}>
        <p className="trialUpsellEyebrow">บัญชีทดลองใช้ฟรี</p>
        <h3>{upsell.title}</h3>
        <p className="trialUpsellText">{upsell.message}</p>
        <div className="trialUpsellActions">
          <a className="trialUpsellPrimary" href={upsell.linkUrl} target="_blank" rel="noopener noreferrer">
            {upsell.linkLabel} →
          </a>
          <button type="button" className="trialUpsellClose" onClick={onClose}>
            ปิด
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
