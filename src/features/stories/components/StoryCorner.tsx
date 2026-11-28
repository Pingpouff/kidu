import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { db } from '../../../persistence/db';
import { translate, Language } from '../../../i18n/dictionary';
import { Overlay } from '../../../ui/Overlay';
import { cx } from '../../../ui/cx';
import { PLACE_ICONS } from '../../../ui/statusIcons';
import { pageParagraphs, StoryBook } from '../domain/book';

/** A temporary URL for a stored picture, released when it is no longer shown. */
function useObjectUrl(blob: Blob | undefined): string | undefined {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!blob) {
      setUrl(undefined);
      return;
    }
    const next = URL.createObjectURL(blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [blob]);
  return url;
}

const roundButton =
  'w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/15 text-white disabled:invisible';

const Cover: React.FC<{ book: StoryBook; onOpen: () => void }> = ({ book, onOpen }) => {
  const url = useObjectUrl(book.cover);
  return (
    <button
      onClick={onOpen}
      data-testid="story-book"
      className="flex flex-col items-center gap-3 p-3 rounded-3xl bg-white/5 hover:bg-white/10 border border-white/10 w-44 sm:w-56"
    >
      {url ? (
        <img src={url} alt="" className="w-full aspect-square object-cover rounded-2xl shadow-lg" />
      ) : (
        <span className="w-full aspect-square rounded-2xl bg-white/10 flex items-center justify-center text-7xl">{PLACE_ICONS.story}</span>
      )}
      <span className="text-base sm:text-lg font-extrabold text-center leading-tight line-clamp-2">{book.title}</span>
    </button>
  );
};

/** A line of text where hyphenated words ("Coin-Coin") never break at the hyphen. */
const Line: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\S+-\S+)/).map((part, i) =>
      i % 2 === 1 ? (
        <span key={i} className="whitespace-nowrap">
          {part}
        </span>
      ) : (
        part
      )
    )}
  </>
);

/** One page: the picture large, its text below (side by side on a landscape tablet). */
const Page: React.FC<{ book: StoryBook; index: number }> = ({ book, index }) => {
  const page = book.pages[index];
  const url = useObjectUrl(page.image);
  const paragraphs = pageParagraphs(page.text);
  return (
    <div className="story-page-in flex-1 min-h-0 w-full flex flex-col landscape:flex-row items-center gap-4 sm:gap-6">
      {url && (
        <div className="flex-1 min-h-0 w-full flex items-center justify-center">
          <img src={url} alt={page.alt ?? ''} data-testid="story-image" className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl" draggable={false} />
        </div>
      )}
      {paragraphs.length > 0 && (
        <div
          data-testid="story-text"
          lang={book.language}
          className={cx(
            'shrink-0 overflow-y-auto flex flex-col justify-center gap-3 text-xl sm:text-2xl leading-relaxed font-semibold text-[#F4F1FF]',
            url ? 'max-h-[40%] landscape:max-h-full landscape:w-[40%] w-full' : 'flex-1 w-full max-w-3xl text-center'
          )}
        >
          {paragraphs.map((lines, i) => (
            <p key={i}>
              {lines.map((line, j) => (
                <React.Fragment key={j}>
                  {j > 0 && <br />}
                  <Line text={line} />
                </React.Fragment>
              ))}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};

const Reader: React.FC<{ book: StoryBook; language: Language; onClose: () => void }> = ({ book, language, onClose }) => {
  const [index, setIndex] = useState(0);
  const total = book.pages.length;
  const atEnd = index >= total;
  const go = useCallback((delta: number) => setIndex((i) => Math.max(0, Math.min(total, i + delta))), [total]);
  const coverUrl = useObjectUrl(atEnd ? book.cover : undefined);

  // Arrow keys
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  // Swipe to turn the page
  const start = useRef<number | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    start.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (start.current === null) return;
    const dx = e.clientX - start.current;
    start.current = null;
    if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col" data-testid="story-reader" data-page={atEnd ? 'end' : index + 1}>
      <div
        className="flex-1 min-h-0 flex flex-col items-center px-4 sm:px-8 pt-2 [touch-action:pan-y]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (start.current = null)}
      >
        {atEnd ? (
          <div className="story-page-in flex-1 flex flex-col items-center justify-center gap-6 text-center" data-testid="story-end">
            {coverUrl && <img src={coverUrl} alt="" className="w-40 h-40 sm:w-56 sm:h-56 object-cover rounded-3xl shadow-2xl" />}
            <p className="text-4xl sm:text-5xl font-black">{translate('story.end', language)}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button onClick={() => setIndex(0)} data-testid="story-again" className="min-h-[56px] px-6 rounded-full bg-white/10 border border-white/20 font-bold text-lg flex items-center gap-2">
                <RotateCcw className="w-6 h-6" /> {translate('story.again', language)}
              </button>
              <button onClick={onClose} data-testid="story-done" className="min-h-[56px] px-6 rounded-full bg-[#9EE6D8] text-[#16302B] font-extrabold text-lg flex items-center gap-2">
                <X className="w-6 h-6" /> {translate('story.close', language)}
              </button>
            </div>
          </div>
        ) : (
          <Page key={index} book={book} index={index} />
        )}
      </div>

      {/* Page turner */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-8 py-3 sm:py-4">
        <button onClick={() => go(-1)} disabled={index === 0} aria-label={translate('story.prev', language)} data-testid="story-prev" className={roundButton}>
          <ChevronLeft className="w-10 h-10" />
        </button>
        <div className="flex flex-wrap justify-center gap-2" role="img" aria-label={translate('story.page', language, { n: Math.min(index + 1, total), total })}>
          {book.pages.map((_, i) => (
            <span key={i} className={cx('w-3 h-3 rounded-full', i === index ? 'bg-white' : i < index ? 'bg-white/60' : 'bg-white/20')} />
          ))}
        </div>
        <button onClick={() => go(1)} disabled={atEnd} aria-label={translate('story.next', language)} data-testid="story-next" className={roundButton}>
          <ChevronRight className="w-10 h-10" />
        </button>
      </div>
    </div>
  );
};

/**
 * "Histoires": the shelf of picture books imported by a parent, and the
 * reader. With a single book, it opens straight away.
 */
const StoryCorner: React.FC<{ language: Language; onClose: () => void }> = ({ language, onClose }) => {
  const books = useLiveQuery(() => db.books.orderBy('addedAt').toArray());
  const [openId, setOpenId] = useState<string | null>(null);
  const single = books?.length === 1 ? books[0] : undefined;
  const open = books?.find((b) => b.id === openId) ?? single;
  const closeBook = single ? onClose : () => setOpenId(null);

  return (
    <Overlay
      layer="dialog"
      aria-label={open?.title ?? translate('story.title', language)}
      onClose={open ? closeBook : onClose}
      className="k-night story-night flex flex-col screen-h overflow-hidden select-none"
      data-testid="story-corner"
    >
      {/* Top bar */}
      <div className="shrink-0 flex items-center gap-3 px-4 sm:px-8 pt-3 sm:pt-4">
        <span className="text-3xl" aria-hidden="true">
          {PLACE_ICONS.story}
        </span>
        <h2 className="flex-1 min-w-0 truncate text-lg sm:text-2xl font-extrabold">{open?.title ?? translate('story.title', language)}</h2>
        <button
          onClick={open ? closeBook : onClose}
          aria-label={translate('story.close', language)}
          data-testid="story-close"
          className="w-14 h-14 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 border border-white/15"
        >
          <X className="w-8 h-8" />
        </button>
      </div>

      {books === undefined ? null : open ? (
        <Reader key={open.id} book={open} language={language} onClose={closeBook} />
      ) : (
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col items-center gap-6">
          <p className="text-xl sm:text-2xl font-bold text-white/80">{translate('story.shelf', language)}</p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
            {books.map((book) => (
              <Cover key={book.id} book={book} onOpen={() => setOpenId(book.id)} />
            ))}
          </div>
        </div>
      )}
    </Overlay>
  );
};

export default StoryCorner;
