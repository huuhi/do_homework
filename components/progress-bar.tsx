import { Progress } from "@/components/ui/progress"

interface ProgressBarProps {
  current: number
  total: number
  correct: number
  wrong: number
}

export function ProgressBar({ current, total, correct, wrong }: ProgressBarProps) {
  const percentage = total > 0 ? (current / total) * 100 : 0
  const accuracy = current > 0 ? (correct / current) * 100 : 0

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          进度：{current} / {total}
        </span>
        <span className="font-medium">{percentage.toFixed(1)}%</span>
      </div>
      <Progress value={percentage} className="h-2" />

      <div className="flex gap-4 text-sm">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-muted-foreground">正确：</span>
          <span className="font-medium">{correct}</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full bg-red-500" />
          <span className="text-muted-foreground">错误：</span>
          <span className="font-medium">{wrong}</span>
        </div>
        {current > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">正确率：</span>
            <span className="font-medium">{accuracy.toFixed(1)}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
