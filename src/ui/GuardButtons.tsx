import { ui } from '../logic/text';
import { UiIcon } from './AppIcon';
import { useGuard } from './guardContext';

/** „Pause / Raus hier“ und „Hilfe für dich“, immer in dieser Reihenfolge. Leuchten nie, tragen nie „Neu“ oder eine Zahl. */
export function GuardButtons({ className, help = true }: { className: string; help?: boolean }) {
  const guard = useGuard();
  if (!guard) return null;
  return (
    <>
      {guard.pause && (
        <button type="button" className={`${className} pause-btn`} onClick={guard.pause}>
          {ui('guard.pause')}
        </button>
      )}
      {help && guard.openHelp && (
        <button type="button" className={`${className} personal-help-btn`} aria-label={ui('guard.help')} title={ui('guard.help')} aria-haspopup="dialog" onClick={(e) => guard.openHelp?.(e.currentTarget)}>
          <UiIcon name="heart" />
          <span className="personal-help-label">{ui('guard.help')}</span>
        </button>
      )}
    </>
  );
}
