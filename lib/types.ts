export type QuestionType = "single" | "multiple" | "judge"

export interface Question {
  id: number
  type: QuestionType
  question: string
  options: string[]
  answer: string
  explanation?: string
}

export interface QuestionBank {
  name: string
  fileName: string
  questions: Question[]
}

export interface UserProgress {
  currentIndex: number
  completed: number[]
  correct: number[]
  wrong: Record<number, { count: number; lastAttempt: string }>
  bookmarked: number[]
  // store user's last selected answers and whether it was correct per question
  answers?: Record<number, { selected: string[]; isCorrect: boolean }>
}

export interface StorageData {
  selectedBank: string | null
  progress: Record<string, UserProgress>
}

export type FilterMode = "all" | "unanswered" | "wrong" | "bookmarked" | "single" | "multiple" | "judge"
