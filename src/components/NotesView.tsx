import {User} from 'firebase/auth';
import {Calendar, FileText, Pencil, Plus, Trash2} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  NOTE_CONTENT_MAX,
  NOTE_TITLE_MAX,
  ReadingNote,
} from '../utils/notesStorage';
import {formatShortDate, getTodayLocalDate, parseLocalDate} from '../utils/storage';
import {CloudAccountCard} from './CloudAccountCard';

interface NotesViewProps {
  notes: ReadingNote[];
  user: User | null;
  authReady: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  authError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveNote: (params: {
    id?: string;
    title: string;
    content: string;
    dateKey: string;
  }) => void;
  onDeleteNote: (noteId: string) => void;
}

type NoteFilter = 'todas' | 'dia' | 'gerais';

function formatNoteDate(dateKey: string): string {
  if (!dateKey) return 'Nota geral';
  return formatShortDate(parseLocalDate(dateKey));
}

export function NotesView({
  notes,
  user,
  authReady,
  syncStatus,
  authError,
  onSignIn,
  onSignOut,
  onSaveNote,
  onDeleteNote,
}: NotesViewProps) {
  const [filter, setFilter] = useState<NoteFilter>('todas');
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [noteMode, setNoteMode] = useState<'geral' | 'dia'>('dia');
  const [dateKey, setDateKey] = useState<string>(() => getTodayLocalDate());
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    if (filter === 'dia') return notes.filter((n) => Boolean(n.dateKey));
    if (filter === 'gerais') return notes.filter((n) => !n.dateKey);
    return notes;
  }, [notes, filter]);

  const openNewComposer = () => {
    setEditingId(null);
    setNoteMode('dia');
    setDateKey(getTodayLocalDate());
    setTitle('');
    setContent('');
    setComposerOpen(true);
  };

  const openEditComposer = (note: ReadingNote) => {
    setEditingId(note.id);
    if (note.dateKey) {
      setNoteMode('dia');
      setDateKey(note.dateKey);
    } else {
      setNoteMode('geral');
      setDateKey(getTodayLocalDate());
    }
    setTitle(note.title);
    setContent(note.content);
    setComposerOpen(true);
  };

  const handleCloseComposer = () => {
    setComposerOpen(false);
    setEditingId(null);
    setTitle('');
    setContent('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;
    onSaveNote({
      id: editingId ?? undefined,
      title,
      content: trimmedContent,
      dateKey: noteMode === 'dia' ? dateKey : '',
    });
    handleCloseComposer();
  };

  return (
    <div className="max-w-md lg:max-w-4xl mx-auto px-4 lg:px-8 pt-safe pb-8 lg:pt-8 space-y-4">
      {/* Header */}
      <header className="pt-3 lg:pt-0 flex items-end justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[32px] lg:text-[42px] font-semibold leading-none text-[#013446] dark:text-[#F0F4F6]">
            Notas
          </h1>
          <p className="mt-1.5 text-[13.5px] text-[#4D6D79] dark:text-[#9AB1BC] tabular-nums">
            {notes.length === 0
              ? 'Suas anotações de leitura.'
              : `${notes.length} ${notes.length === 1 ? 'nota salva' : 'notas salvas'}`}
          </p>
        </div>

        {!composerOpen && (
          <button
            onClick={openNewComposer}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] px-4 py-2 text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>Nova nota</span>
          </button>
        )}
      </header>

      {/* Google sign-in & cloud sync */}
      <CloudAccountCard
        user={user}
        authReady={authReady}
        syncStatus={syncStatus}
        authError={authError}
        onSignIn={onSignIn}
        onSignOut={onSignOut}
      />

      {/* Composer */}
      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="surface-card rounded-2xl p-4 lg:p-5 space-y-3"
          aria-label={editingId ? 'Editar nota' : 'Nova nota'}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-full bg-[#E7EFF2] dark:bg-[#152D39] w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setNoteMode('dia')}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  noteMode === 'dia'
                    ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-xs'
                    : 'text-[#4D6D79] dark:text-[#9AB1BC]'
                }`}
              >
                Por dia
              </button>
              <button
                type="button"
                onClick={() => setNoteMode('geral')}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  noteMode === 'geral'
                    ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-xs'
                    : 'text-[#4D6D79] dark:text-[#9AB1BC]'
                }`}
              >
                Nota geral
              </button>
            </div>

            {noteMode === 'dia' && (
              <input
                type="date"
                value={dateKey}
                onChange={(e) => e.target.value && setDateKey(e.target.value)}
                aria-label="Data da nota"
                className="rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3 py-1.5 text-[13.5px] font-medium text-[#013446] dark:text-[#F0F4F6] outline-none shrink-0"
              />
            )}
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={NOTE_TITLE_MAX}
            placeholder="Título (opcional)"
            className="w-full rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3.5 py-2 text-[14.5px] font-medium text-[#013446] dark:text-[#F0F4F6] placeholder:text-[#7D99A4] outline-none"
          />

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={NOTE_CONTENT_MAX}
            rows={5}
            required
            placeholder="Escreva sua reflexão, versículo marcante ou anotação..."
            className="w-full rounded-xl border border-[#CBD8DD] dark:border-[#2B4F61] bg-[#F6F8F9] dark:bg-[#162E3A] px-3.5 py-2.5 text-[14.5px] leading-relaxed text-[#013446] dark:text-[#F0F4F6] placeholder:text-[#7D99A4] outline-none resize-y"
          />

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleCloseComposer}
              className="rounded-full border border-[#CBD8DD] dark:border-[#2B4F61] px-4 py-2 text-[13px] font-semibold text-[#013446] dark:text-[#F0F4F6] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!content.trim()}
              className="rounded-full bg-[#013446] dark:bg-[#80A3AA] text-white dark:text-[#091820] hover:bg-[#0D4B61] dark:hover:bg-[#9BBCC3] px-5 py-2 text-[13px] font-semibold transition-colors disabled:opacity-45 cursor-pointer"
            >
              {editingId ? 'Atualizar nota' : 'Salvar nota'}
            </button>
          </div>
        </form>
      )}

      {/* Filter bar */}
      <div className="grid grid-cols-3 p-1 rounded-full bg-[#E7EFF2] dark:bg-[#152D39] w-full sm:inline-flex sm:w-auto">
        {(
          [
            {id: 'todas', label: 'Todas'},
            {id: 'dia', label: 'Por dia'},
            {id: 'gerais', label: 'Gerais'},
          ] as {id: NoteFilter; label: string}[]
        ).map((item) => (
          <button
            key={item.id}
            onClick={() => setFilter(item.id)}
            className={`px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filter === item.id
                ? 'bg-white dark:bg-[#102530] text-[#013446] dark:text-[#F0F4F6] shadow-xs'
                : 'text-[#4D6D79] dark:text-[#9AB1BC]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Notes list */}
      {filteredNotes.length === 0 ? (
        <section className="surface-card rounded-2xl p-6 text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-[#E7EFF2] dark:bg-[#162E3A] text-[#5E7B86] dark:text-[#80A3AA] flex items-center justify-center mx-auto">
            <FileText className="w-5 h-5" strokeWidth={1.85} />
          </div>
          <p className="text-[14.5px] font-semibold text-[#013446] dark:text-[#F0F4F6]">
            Nenhuma nota ainda
          </p>
          <p className="text-[12.5px] text-[#5E7B86] dark:text-[#93AEB9] max-w-xs mx-auto">
            Toque em <strong>Nova nota</strong> para registrar uma reflexão do dia ou uma anotação livre.
          </p>
        </section>
      ) : (
        <div className="space-y-3">
          {filteredNotes.map((note) => (
            <article key={note.id} className="surface-card rounded-2xl p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                      note.dateKey
                        ? 'bg-[#E7EFF2] dark:bg-[#1A3544] text-[#013446] dark:text-[#A9CAD1]'
                        : 'bg-[#F1F5F6] dark:bg-[#152D39] text-[#5E7B86] dark:text-[#93AEB9]'
                    }`}
                  >
                    {note.dateKey ? (
                      <Calendar className="w-3 h-3" />
                    ) : (
                      <FileText className="w-3 h-3" />
                    )}
                    {formatNoteDate(note.dateKey)}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openEditComposer(note)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#4A727B] dark:text-[#93AEB9] hover:bg-[#E7EFF2] dark:hover:bg-[#193544] transition-colors cursor-pointer"
                    aria-label="Editar nota"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      setConfirmDeleteId(confirmDeleteId === note.id ? null : note.id)
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#AA3238] dark:text-[#E87A7E] hover:bg-[#F6E3E4] dark:hover:bg-[#3A2226] transition-colors cursor-pointer"
                    aria-label="Excluir nota"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {note.title && (
                <h2 className="text-[15.5px] font-bold text-[#013446] dark:text-[#F0F4F6] leading-snug">
                  {note.title}
                </h2>
              )}

              <p className="text-[14px] leading-relaxed text-[#244B59] dark:text-[#B3C8D1] whitespace-pre-wrap break-words">
                {note.content}
              </p>

              {confirmDeleteId === note.id && (
                <div className="pt-2 border-t border-[#E4ECEF] dark:border-[#1E3B4A] flex items-center justify-between gap-2">
                  <span className="text-[12px] text-[#7A2025] dark:text-[#F3C5C7]">
                    Excluir esta nota?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="px-3 py-1 rounded-full border border-[#CBD8DD] dark:border-[#2B4F61] text-[12px] font-semibold text-[#013446] dark:text-[#F0F4F6] cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => {
                        onDeleteNote(note.id);
                        setConfirmDeleteId(null);
                      }}
                      className="px-3 py-1 rounded-full bg-[#AA3238] text-white text-[12px] font-semibold cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
