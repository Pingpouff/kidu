import { useEffect, useRef, useState } from 'react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import type { TaskStatus } from '../../domain/models';
import { CloudGlyph } from '../../features/emotions/art/CloudGlyph';
import { OwlGlyph } from '../../features/emotions/art/OwlGlyph';
import { translate, type Language, type TranslationKey } from '../../i18n/dictionary';
import { cx } from '../../ui/cx';
import { Modal } from '../../ui/Overlay';
import { PLACE_ICONS, STATUS_ICONS, STATUS_TONES } from '../../ui/statusIcons';
import { buttonClass } from '../../ui/styles';
import { MedalDisc } from '../rewards/MedalDisc';

const STEPS = ['routine', 'rewards', 'emotions', 'stories', 'parents'] as const;
const NEXT_STATUS: Record<TaskStatus, TaskStatus> = { todo: 'doing', doing: 'done', done: 'todo' };
const PARENT_SECTIONS = ['children', 'tasks', 'settings', 'shop', 'emotions', 'stories'] as const;

interface FirstRunWalkthroughProps {
  language: Language;
  onClose: (openParent?: boolean) => void;
}

export function FirstRunWalkthrough({ language, onClose }: FirstRunWalkthroughProps) {
  const [index, setIndex] = useState(0);
  const [taskStatus, setTaskStatus] = useState<TaskStatus>('todo');
  const heading = useRef<HTMLHeadingElement>(null);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;
  const t = (key: TranslationKey) => translate(key, language);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [index]);

  return (
    <Modal
      layer="dialog"
      label={t('walkthrough.title')}
      closeLabel={t('btn.close')}
      onClose={() => onClose()}
      closeOnBackdrop={false}
      testId="first-run-walkthrough"
      panelClassName="max-w-xl screen-max-h-90 flex flex-col p-4 sm:p-7 gap-3 sm:gap-4"
    >
      <header className="shrink-0 pr-10">
        <p className="text-sm font-bold text-indigo-200">{t('walkthrough.title')}</p>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex gap-1" aria-hidden="true">
            {STEPS.map((id, position) => (
              <span key={id} className={cx('h-1.5 w-5 rounded-full', position <= index ? 'bg-indigo-500' : 'bg-white/15')} />
            ))}
          </div>
          <p className="text-xs text-white/70">
            {translate('walkthrough.progress', language, { current: index + 1, total: STEPS.length })}
          </p>
        </div>
      </header>

      <section key={step} className="min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-3 sm:space-y-4">
        <h2 ref={heading} tabIndex={-1} className="text-xl leading-tight sm:text-2xl font-extrabold outline-none">
          {t(`walkthrough.${step}.title`)}
        </h2>
        <p className="text-sm sm:text-base text-white/85">{t(`walkthrough.${step}.body`)}</p>

        {step === 'routine' && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="mb-2 text-sm text-white/80">{t('walkthrough.routine.try')}</p>
            <button
              type="button"
              data-testid="walkthrough-task"
              onClick={() => setTaskStatus((status) => NEXT_STATUS[status])}
              className={cx('flex w-full items-center gap-3 rounded-xl border p-2.5 text-left text-white', STATUS_TONES[taskStatus])}
            >
              <span aria-hidden="true" className="text-2xl">🪥</span>
              <span className="flex-1 leading-tight">
                <span className="block font-bold">{t('task.teeth')}</span>
                <span className="text-sm" aria-live="polite">{t(`task.status.${taskStatus}`)}</span>
              </span>
              <span aria-hidden="true" className="text-xl">{STATUS_ICONS[taskStatus]}</span>
            </button>
          </div>
        )}

        {step === 'rewards' && (
          <div aria-hidden="true" className="flex items-center justify-center gap-2 sm:gap-5 rounded-2xl bg-amber-500/10 p-3">
            <span className="text-3xl">⭐</span>
            <ArrowRight className="w-5 h-5 text-white/70" />
            <MedalDisc badgeId="dinosaurs.trex" size="sm" />
            <MedalDisc badgeId="space.rocket" size="sm" />
            <MedalDisc badgeId="ocean.octopus" size="sm" />
          </div>
        )}

        {step === 'emotions' && (
          <div aria-hidden="true" className="flex justify-center items-center gap-5 rounded-2xl bg-indigo-500/15 p-2">
            <OwlGlyph className="w-14 h-14" />
            <CloudGlyph className="w-16 h-14" />
          </div>
        )}

        {step === 'stories' && (
          <div aria-hidden="true" className="rounded-2xl bg-indigo-500/15 p-3 text-center text-4xl">
            {PLACE_ICONS.story}
          </div>
        )}

        {step === 'parents' && (
          <dl className="grid gap-2 rounded-2xl border border-white/10 bg-white/5 p-3 sm:grid-cols-[auto_1fr]">
            {PARENT_SECTIONS.map((id) => (
              <div key={id} className="sm:contents">
                <dt className="text-sm font-bold">{t(`parent.tab.${id}`)}</dt>
                <dd className="text-sm text-white/75">{t(`walkthrough.parents.${id}`)}</dd>
              </div>
            ))}
          </dl>
        )}

        <p className="rounded-xl border-l-2 border-indigo-400 bg-indigo-500/10 px-3 py-2.5 text-sm text-white/90">
          {t(`walkthrough.${step}.tip`)}
        </p>
      </section>

      <footer className="flex flex-wrap justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => onClose()}
          className={buttonClass('secondary', 'md', 'px-3')}
        >
          {t(last ? 'walkthrough.finish' : 'walkthrough.skip')}
        </button>
        <div className="flex flex-wrap justify-end gap-2 ml-auto">
          {index > 0 && (
            <button type="button" className={buttonClass('secondary', 'md', 'px-3')} onClick={() => setIndex(index - 1)}>
              {t('btn.back')}
            </button>
          )}
          {last ? (
            <button type="button" onClick={() => onClose(true)} className={buttonClass('primary', 'md', 'px-3')}>
              <LockKeyhole className="w-4 h-4" aria-hidden="true" />
              {t('walkthrough.open_parent')}
            </button>
          ) : (
            <button type="button" onClick={() => setIndex(index + 1)} className={buttonClass('primary', 'md', 'px-3')}>
              {t('walkthrough.next')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </footer>
    </Modal>
  );
}
