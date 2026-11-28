import React, { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Trash2, Upload } from 'lucide-react';
import { db } from '../../../../persistence/db';
import { translate, Language } from '../../../../i18n/dictionary';
import { PanelHeader } from '../../../../ui/Panel';
import { ConfirmIconButton } from '../../../../ui/controls';
import { buttonClass } from '../../../../ui/styles';
import { PLACE_ICONS } from '../../../../ui/statusIcons';
import type { StoryBook } from '../../domain/book';
import { EpubError } from '../../domain/epub';
import { storyRepository } from '../../persistence/storyRepository';

const formatSize = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

const BookRow: React.FC<{ book: StoryBook; language: Language }> = ({ book, language }) => {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    if (!book.cover) return;
    const next = URL.createObjectURL(book.cover);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [book.cover]);
  return (
    <li data-testid="story-row" className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
      {url ? (
        <img src={url} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
      ) : (
        <span className="w-16 h-16 rounded-xl bg-white/10 flex items-center justify-center text-3xl shrink-0">{PLACE_ICONS.story}</span>
      )}
      <div className="flex-1 min-w-0">
        <p className="font-bold text-white truncate">{book.title}</p>
        <p className="text-sm text-white/60">
          {translate('parent.stories.pages', language, { count: book.pages.length })} · {formatSize(book.size)}
        </p>
      </div>
      <ConfirmIconButton
        onConfirm={() => void storyRepository.deleteBook(book.id)}
        confirmText={translate('parent.stories.confirm_delete', language)}
        label={translate('parent.stories.delete', language)}
        icon={<Trash2 className="w-5 h-5" />}
        data-testid="story-delete"
      />
    </li>
  );
};

/**
 * Parent Mode → Histoires: picture books (EPUB files) added on this device,
 * read by the children from the home screen and after bedtime.
 */
export const StoriesPanel: React.FC<{ language: Language }> = ({ language }) => {
  const books = useLiveQuery(() => db.books.orderBy('addedAt').toArray()) ?? [];
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ kind: 'busy' | 'ok' | 'error'; text: string } | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setStatus({ kind: 'busy', text: translate('parent.stories.adding', language) });
    try {
      const book = await storyRepository.addBook(file);
      setStatus({ kind: 'ok', text: translate('parent.stories.added', language, { title: book.title }) });
    } catch (e) {
      const code = e instanceof EpubError ? e.code : 'not_epub';
      setStatus({ kind: 'error', text: translate(`parent.stories.error.${code}`, language) });
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-5" data-testid="stories-panel">
      <PanelHeader title={translate('parent.stories.title', language)} description={translate('parent.stories.description', language)} />

      <div className="flex flex-col gap-2">
        <input
          ref={input}
          type="file"
          accept=".epub,application/epub+zip"
          className="hidden"
          data-testid="story-file"
          onChange={(e) => void onFile(e.target.files?.[0])}
        />
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={status?.kind === 'busy'}
          className={buttonClass('primary', 'md', 'self-start')}
          data-testid="story-add"
        >
          <Upload className="w-5 h-5" /> {translate('parent.stories.add', language)}
        </button>
        {status && (
          <p
            role="status"
            data-testid="story-status"
            data-kind={status.kind}
            className={status.kind === 'error' ? 'text-sm font-semibold text-rose-300' : status.kind === 'ok' ? 'text-sm font-semibold text-emerald-300' : 'text-sm text-white/70'}
          >
            {status.text}
          </p>
        )}
      </div>

      {books.length === 0 ? (
        <p className="text-sm text-white/60">{translate('parent.stories.empty', language)}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {books.map((book) => (
            <BookRow key={book.id} book={book} language={language} />
          ))}
        </ul>
      )}

      <p className="text-xs text-white/50 leading-relaxed max-w-xl">{translate('parent.stories.device_only', language)}</p>
    </div>
  );
};
