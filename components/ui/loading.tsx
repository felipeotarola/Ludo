'use client'

import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  text?: string
}

export function LoadingSpinner({ size = 'md', className, text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={cn(
          'border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin',
          sizeClasses[size],
          className
        )}
      />
      {text && (
        <div className="text-gray-600 text-sm font-medium animate-pulse">
          {text}
        </div>
      )}
    </div>
  )
}

interface FullPageLoadingProps {
  text?: string
}

export function FullPageLoading({ text = 'Loading...' }: FullPageLoadingProps) {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <LoadingSpinner size="lg" text={text} />
      </div>
    </div>
  )
}