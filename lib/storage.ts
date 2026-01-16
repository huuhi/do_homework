import type { StorageData, UserProgress } from "./types"

const STORAGE_KEY = "question-practice-data"

const defaultProgress: UserProgress = {
  currentIndex: 0,
  completed: [],
  correct: [],
  wrong: {},
  bookmarked: [],
  answers: {},
}

export function getStorageData(): StorageData {
  if (typeof window === "undefined") {
    return { selectedBank: null, progress: {} }
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) {
      return { selectedBank: null, progress: {} }
    }
    return JSON.parse(data)
  } catch (error) {
    console.error("Error reading storage:", error)
    return { selectedBank: null, progress: {} }
  }
}

export function saveStorageData(data: StorageData): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (error) {
    console.error("Error saving storage:", error)
  }
}

export function getProgress(bankName: string): UserProgress {
  const data = getStorageData()
  return data.progress[bankName] || { ...defaultProgress }
}

export function saveProgress(bankName: string, progress: UserProgress): void {
  const data = getStorageData()
  data.progress[bankName] = progress
  saveStorageData(data)
}

export function setSelectedBank(bankName: string): void {
  const data = getStorageData()
  data.selectedBank = bankName
  saveStorageData(data)
}

export function getSelectedBank(): string | null {
  const data = getStorageData()
  return data.selectedBank
}

export function recordAnswer(
  bankName: string,
  questionId: number,
  isCorrect: boolean,
  selected: string[] = [],
): void {
  const progress = getProgress(bankName)

  // Add to completed if not already there
  if (!progress.completed.includes(questionId)) {
    progress.completed.push(questionId)
  }

  // Save selected answer for restoring later
  if (!progress.answers) progress.answers = {}
  progress.answers[questionId] = { selected, isCorrect }

  if (isCorrect) {
    // Add to correct list
    if (!progress.correct.includes(questionId)) {
      progress.correct.push(questionId)
    }
    // Remove from wrong list if it was there
    delete progress.wrong[questionId]
  } else {
    // Record wrong answer
    if (!progress.wrong[questionId]) {
      progress.wrong[questionId] = { count: 0, lastAttempt: new Date().toISOString() }
    }
    progress.wrong[questionId].count++
    progress.wrong[questionId].lastAttempt = new Date().toISOString()
  }

  saveProgress(bankName, progress)
}

export function toggleBookmark(bankName: string, questionId: number): void {
  const progress = getProgress(bankName)

  if (progress.bookmarked.includes(questionId)) {
    progress.bookmarked = progress.bookmarked.filter((id) => id !== questionId)
  } else {
    progress.bookmarked.push(questionId)
  }

  saveProgress(bankName, progress)
}

export function updateCurrentIndex(bankName: string, index: number): void {
  const progress = getProgress(bankName)
  progress.currentIndex = index
  saveProgress(bankName, progress)
}
