"use client";

import {
  Highlighter,
  NotebookPen,
  Languages,
  X,
  Trash2,
  Plus,
  Volume2,
  Save,
  Clipboard,
} from "lucide-react";
import type {
  Tool,
  Annotation,
  SelectionPopup,
  AnnotationPopup,
} from "@/lib/reading.types";
import type { DictionaryEntry } from "@/lib/reading.dictionary";

// 1. ToolSidebar
interface ToolSidebarProps {
  activeTool: Tool | null;
  onToggle: (tool: Tool) => void;
}

export function ToolSidebar({ activeTool, onToggle }: ToolSidebarProps) {
  const tools = [
    {
      id: "highlight" as const,
      label: "Highlight",
      shortcut: "H",
      icon: Highlighter,
    },
    { id: "notes" as const, label: "Notes", shortcut: "N", icon: NotebookPen },
    {
      id: "dictionary" as const,
      label: "Tra từ",
      shortcut: "T",
      icon: Languages,
    },
  ];

  return (
    <aside className="flex shrink-0 items-center justify-center gap-3 border-b border-amber-100/70 bg-white/95 p-3 backdrop-blur-md lg:w-[100px] lg:flex-col lg:border-b-0 lg:border-r lg:py-6">
      {tools.map(({ id, label, shortcut, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onToggle(id)}
          title={`${label} (${shortcut})`}
          className={`group flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-2xl border px-1 py-2.5 text-[11px] font-bold leading-tight transition-all duration-300 outline-none lg:h-20 lg:w-[84px] lg:flex-none lg:flex-col lg:gap-1.5 ${
            activeTool === id
              ? "border-2 border-amber-400 bg-amber-50 text-amber-950 shadow-sm shadow-amber-200/50"
              : "border border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/30 hover:text-slate-900 hover:shadow-sm"
          }`}
        >
          <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform group-hover:scale-105 ${activeTool === id ? "text-amber-600" : "text-slate-400 group-hover:text-amber-500"}`} />
          <span className="whitespace-nowrap text-center font-extrabold">{label}</span>
          <kbd className="shrink-0 rounded-md bg-slate-50 px-1.5 py-0.5 font-mono text-[9px] text-slate-400 border border-slate-200/50 shadow-sm">
            {shortcut}
          </kbd>
        </button>
      ))}
    </aside>
  );
}

// 2. NotesPanel
interface NotesPanelProps {
  notes: Annotation[];
  onRemove: (id: string) => void;
  onClose: () => void;
}

export function NotesPanel({ notes, onRemove, onClose }: NotesPanelProps) {
  return (
    <aside className="flex h-full w-[min(340px,92vw)] flex-col border-l border-amber-100 bg-white/98 shadow-2xl backdrop-blur-md lg:w-80 lg:shadow-none">
      <div className="flex items-center justify-between border-b border-amber-100 px-5 py-4">
        <div>
          <p className="font-heading font-extrabold text-[15px] text-slate-900 flex items-center gap-1.5">
            <NotebookPen className="w-4 h-4 text-amber-500" />
            Notes
          </p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Ghi chú theo đoạn văn</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng notes"
          className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors outline-none"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>
      <div className="reading-scrollbar flex-1 space-y-4 overflow-y-auto p-5">
        {notes.length === 0 ? (
          <div className="py-16 text-center text-xs font-bold text-slate-400 space-y-2">
            <NotebookPen className="mx-auto h-8 w-8 text-slate-300" />
            <p>Chưa có ghi chú nào</p>
            <p className="font-normal text-[11px] text-slate-400/80 px-4">Bôi đen văn bản để thêm ghi chú nhanh</p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="group rounded-2xl border border-amber-100/80 bg-[#FCFBF7]/85 p-4 shadow-sm hover:border-amber-300 hover:shadow transition-all duration-300"
            >
              {note.quote && (
                <div className="relative border-l-2 border-amber-300 pl-3">
                  <p className="line-clamp-3 text-xs italic leading-relaxed text-slate-500">
                    “{note.quote}”
                  </p>
                </div>
              )}
              {note.note && (
                <p className="mt-3 text-xs font-semibold leading-relaxed text-slate-800">
                  {note.note}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between border-t border-amber-100/50 pt-2.5">
                <span className="text-[9px] font-black text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md">
                  StudyBee Note
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(note.id)}
                  className="flex items-center gap-1 text-[11px] font-extrabold text-rose-500 hover:text-rose-700 transition-colors outline-none"
                >
                  <Trash2 className="h-3 w-3 shrink-0" /> Xóa
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

// 3. NoteComposerPopup
interface NoteComposerPopupProps {
  selection: SelectionPopup;
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export function NoteComposerPopup({
  selection,
  value,
  onChange,
  onSave,
  onClose,
}: NoteComposerPopupProps) {
  return (
    <div
      data-reading-popup="note-composer"
      className="fixed z-[85] w-[min(320px,calc(100vw-24px))] rounded-3xl border border-amber-250 bg-white p-4 shadow-[0_15px_35px_rgba(180,140,45,0.12)] animate-scale-up"
      style={{ left: selection.x, top: selection.y }}
    >
      <div className="flex items-start justify-between gap-3">
        <blockquote className="line-clamp-2 border-l-2 border-amber-400 pl-3 text-xs italic leading-relaxed text-slate-500">
          “{selection.quote}”
        </blockquote>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors outline-none"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <textarea
        autoFocus
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onSave();
          }
        }}
        placeholder="Nhập ghi chú và nhấn Enter để lưu..."
        className="mt-3.5 min-h-[90px] w-full resize-none rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs font-semibold text-slate-800 outline-none transition duration-300 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-300/10"
      />
      <button
        type="button"
        onClick={onSave}
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3 text-xs font-black text-amber-300 hover:bg-slate-800 transition-colors shadow-sm outline-none"
      >
        <Plus className="h-4 w-4 shrink-0" />
        Lưu Note 🐝
      </button>
    </div>
  );
}

// 4. AnnotationActionsPopup
interface AnnotationActionsPopupProps {
  annotation: Annotation;
  position: AnnotationPopup;
  onAddNote: () => void;
  onDelete: () => void;
  onDeleteAll: () => void;
  onClose: () => void;
}

export function AnnotationActionsPopup({
  annotation,
  position,
  onAddNote,
  onDelete,
  onDeleteAll,
  onClose,
}: AnnotationActionsPopupProps) {
  return (
    <div
      data-reading-popup="annotation-actions"
      className="fixed z-[85] w-[min(300px,calc(100vw-24px))] rounded-3xl border border-amber-200 bg-white p-4 shadow-[0_15px_35px_rgba(180,140,45,0.12)] animate-scale-up"
      style={{ left: position.x, top: position.y }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[9px] font-black uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100">
            {annotation.type === "note" ? "Ghi chú của bạn" : "Đoạn bôi đen"}
          </span>
          <p className="mt-2 line-clamp-2 text-xs italic leading-relaxed text-slate-500 pl-2 border-l border-amber-200">
            “{annotation.quote}”
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors outline-none"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      
      {annotation.note && (
        <p className="mt-3.5 rounded-2xl border border-amber-100 bg-amber-50/20 p-3.5 text-xs font-semibold leading-relaxed text-slate-700">
          {annotation.note}
        </p>
      )}
      
      <div className="mt-4 grid gap-2">
        {annotation.type === "highlight" && (
          <button
            type="button"
            onClick={onAddNote}
            className="flex items-center justify-center gap-2 rounded-2xl bg-amber-100 text-amber-900 hover:bg-amber-200 px-3 py-2.5 text-xs font-bold transition-all shadow-sm shadow-amber-100/50 outline-none"
          >
            <NotebookPen className="h-3.5 w-3.5 shrink-0" />
            Thêm ghi chú
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          className="flex items-center justify-center gap-2 rounded-2xl border border-rose-200 hover:border-rose-350 bg-white hover:bg-rose-50 text-rose-600 px-3 py-2.5 text-xs font-bold transition-all shadow-sm outline-none"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" />
          Xóa {annotation.type === "note" ? "note này" : "highlight này"}
        </button>
        <button
          type="button"
          onClick={onDeleteAll}
          className="rounded-2xl px-3 py-2 text-xs font-bold text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-colors outline-none"
        >
          Xóa tất cả highlight
        </button>
      </div>
    </div>
  );
}

// 5. DictionaryPanel
interface DictionaryPanelProps {
  entry: DictionaryEntry;
  saved: boolean;
  onClose: () => void;
  onSave: () => void;
}

export function DictionaryPanel({
  entry,
  saved,
  onClose,
  onSave,
}: DictionaryPanelProps) {
  function pronounce() {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(entry.word));
  }

  return (
    <div className="reading-scrollbar max-h-[46%] shrink-0 overflow-y-auto border-t border-amber-200 bg-white shadow-[0_-8px_30px_rgba(180,140,45,0.09)]">
      <div className="flex items-center justify-between border-b border-amber-100 bg-[#FCFBF7] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={pronounce}
            aria-label="Phát âm"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-amber-100 text-amber-700 shadow-sm hover:bg-amber-50 hover:scale-105 transition-all outline-none"
          >
            <Volume2 className="h-4.5 w-4.5" />
          </button>
          <div>
            <h3 className="font-heading text-lg font-black text-slate-800">{entry.word}</h3>
            <p className="text-xs text-slate-500 font-medium">
              {entry.phonetic} <span className="mx-1.5 text-amber-400">·</span> <span className="italic text-amber-800 font-bold">{entry.partOfSpeech}</span>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors outline-none"
        >
          <X className="h-4.5 w-4.5" />
        </button>
      </div>
      
      <div className="space-y-4 p-5 text-[13px] leading-relaxed text-slate-600">
        <div>
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Nghĩa tiếng Việt
          </p>
          <p className="mt-1 font-bold text-slate-900 text-sm">{entry.meaning}</p>
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
            Trong ngữ cảnh bài đọc
          </p>
          <p className="mt-1 leading-relaxed text-slate-700 font-medium">{entry.contextMeaning}</p>
        </div>
        <div className="rounded-2xl border border-amber-100/60 bg-amber-50/15 p-4">
          <p className="text-[10px] font-black uppercase tracking-wider text-amber-700">
            Ví dụ thêm
          </p>
          <p className="mt-1 italic leading-relaxed text-slate-600">{entry.example}</p>
        </div>
        
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onSave}
            className={`flex items-center justify-center gap-2 rounded-2xl px-3 py-3 text-xs font-black transition-all duration-300 outline-none ${
              saved 
                ? "bg-emerald-100 border border-emerald-200 text-emerald-800 shadow-sm" 
                : "bg-slate-900 text-amber-300 hover:bg-slate-800 shadow-md shadow-slate-900/5 hover:-translate-y-0.5"
            }`}
          >
            <Save className="h-3.5 w-3.5 shrink-0" />
            {saved ? "Đã lưu vào từ sổ" : "Lưu từ vựng 🍯"}
          </button>
          <button
            type="button"
            onClick={() => void navigator.clipboard.writeText(entry.word)}
            className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-xs font-black text-slate-700 hover:bg-slate-50 transition-all hover:-translate-y-0.5 outline-none"
          >
            <Clipboard className="h-3.5 w-3.5 shrink-0" />
            Sao chép
          </button>
        </div>
      </div>
      
      <div className="flex items-center justify-end gap-1.5 border-t border-slate-50 bg-[#FCFBF7]/50 px-5 py-2.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
        Explained by <strong className="text-amber-700">StudyBee</strong>
      </div>
    </div>
  );
}

// 6. SelectionMenuPopup
interface SelectionMenuPopupProps {
  selection: SelectionPopup;
  onHighlight: () => void;
  onAddNote: () => void;
  onLookup: () => void;
  onClose: () => void;
}

export function SelectionMenuPopup({
  selection,
  onHighlight,
  onAddNote,
  onLookup,
  onClose,
}: SelectionMenuPopupProps) {
  return (
    <div
      data-reading-popup="selection-menu"
      className="fixed z-[85] flex items-center gap-1 rounded-2xl border border-amber-200/80 bg-white p-1.5 shadow-[0_10px_25px_-5px_rgba(180,140,45,0.15)] animate-scale-up"
      style={{ left: selection.x, top: selection.y }}
    >
      <button
        type="button"
        onClick={onHighlight}
        className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-black text-slate-700 hover:bg-amber-50 hover:text-amber-950 transition-colors outline-none"
      >
        <Highlighter className="h-3.5 w-3.5 text-amber-500 shrink-0" />
        <span>Highlight</span>
      </button>
      <div className="h-4 w-px bg-slate-200" />
      <button
        type="button"
        onClick={onAddNote}
        className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-black text-slate-700 hover:bg-amber-50 hover:text-amber-950 transition-colors outline-none"
      >
        <NotebookPen className="h-3.5 w-3.5 text-amber-500 shrink-0" />
        <span>Note</span>
      </button>
      <div className="h-4 w-px bg-slate-200" />
      <button
        type="button"
        onClick={onLookup}
        className="flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-black text-slate-700 hover:bg-amber-50 hover:text-amber-950 transition-colors outline-none"
      >
        <Languages className="h-3.5 w-3.5 text-amber-500 shrink-0" />
        <span>Tra từ</span>
      </button>
      <div className="h-4 w-px bg-slate-200" />
      <button
        type="button"
        onClick={onClose}
        className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors outline-none"
        aria-label="Đóng menu"
      >
        <X className="h-3.5 w-3.5 shrink-0" />
      </button>
    </div>
  );
}
