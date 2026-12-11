"use client";

import NoteTimeline, { type TimelineNote } from "@/components/NoteTimeline";
import notesData from "../notes.json";

export default function NotesPage() {
  return <NoteTimeline notes={notesData as unknown as TimelineNote[]} />;
}
