import { getTrustScoreColor, getTrustScoreBg } from '../data/mockData'

interface Props {
  score: number
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
}

export default function TrustScoreBadge({ score, size = 'md', showLabel = true }: Props) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-lg',
  }

  return (
    <div className="flex items-center gap-2">
      <div className={`${sizeClasses[size]} rounded-full ${getTrustScoreBg(score)} text-white flex items-center justify-center font-bold`}>
        {score}
      </div>
      {showLabel && (
        <span className={`text-xs font-medium ${getTrustScoreColor(score)}`}>
          {score >= 85 ? 'Healthy' : score >= 70 ? 'Warning' : 'Critical'}
        </span>
      )}
    </div>
  )
}
