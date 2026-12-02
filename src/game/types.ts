export type HallId = 'I' | 'II' | 'III' | 'IV' | 'V'

export interface Painting {
  id: string
  hall: HallId
  author: string
  title: string
  file: string
}

export interface BookPage { heading: string; lines: string[] }
export interface Book {
  id: string
  hall: HallId
  title: string
  author: string
  pages: BookPage[]
  src?: string
  draft?: boolean
}

export type TaskKind = 'memo' | 'captions' | 'authors' | 'crossword' | 'ballad' | 'monument' | 'codelock' | 'records' | 'final'

export interface TaskDef {
  id: string
  hall: HallId
  kind: TaskKind
  name: string
  object: string
  maxHint: number
  mandatory: boolean
}

export interface TaskState { solved: boolean; hints: number; wrong: number; score: number }

export interface ScoreRow {
  uid: string
  name: string
  score: number
  percent: number
  hints: number
  title: string
}