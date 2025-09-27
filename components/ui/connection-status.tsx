'use client'

import { useState, useEffect } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'

interface ConnectionStatusProps {
  className?: string
}

export function ConnectionStatus({ className }: ConnectionStatusProps) {
  const [isOnline, setIsOnline] = useState(true)
  const [isConnected, setIsConnected] = useState(true)
  const [showStatus, setShowStatus] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    // Monitor browser online status
    const handleOnline = () => {
      setIsOnline(true)
      setShowStatus(false)
    }
    
    const handleOffline = () => {
      setIsOnline(false)
      setShowStatus(true)
    }

    // Monitor Supabase connection
    const channel = supabase.channel('connection-status')
    
    channel
      .on('system', {}, (payload) => {
        if (payload.status === 'SUBSCRIBED') {
          setIsConnected(true)
          if (isOnline) setShowStatus(false)
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setIsConnected(false)
          setShowStatus(true)
        }
      })

    // Add event listeners
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Initial state check
    setIsOnline(navigator.onLine)
    if (!navigator.onLine) {
      setShowStatus(true)
    }

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      supabase.removeChannel(channel)
    }
  }, [isOnline])

  if (!showStatus) return null

  const getStatusInfo = () => {
    if (!isOnline) {
      return {
        icon: WifiOff,
        title: 'No Internet Connection',
        description: 'Check your internet connection and try again.',
        variant: 'destructive' as const
      }
    }
    
    if (!isConnected) {
      return {
        icon: AlertTriangle,
        title: 'Connection Issues',
        description: 'Having trouble connecting to game servers. Retrying...',
        variant: 'default' as const
      }
    }

    return {
      icon: Wifi,
      title: 'Connected',
      description: 'Connection restored.',
      variant: 'default' as const
    }
  }

  const status = getStatusInfo()
  const Icon = status.icon

  return (
    <Alert variant={status.variant} className={cn("mb-4", className)}>
      <Icon className="h-4 w-4" />
      <AlertDescription>
        <div className="font-medium">{status.title}</div>
        <div className="text-sm">{status.description}</div>
      </AlertDescription>
    </Alert>
  )
}

// Compact version for use in game components
export function ConnectionIndicator({ className }: { className?: string }) {
  const [isOnline, setIsOnline] = useState(true)
  const [isConnected, setIsConnected] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    const channel = supabase.channel('connection-indicator')
    
    channel
      .on('system', {}, (payload) => {
        if (payload.status === 'SUBSCRIBED') {
          setIsConnected(true)
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true)
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setIsConnected(false)
        }
      })

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    setIsOnline(navigator.onLine)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      supabase.removeChannel(channel)
    }
  }, [])

  const isHealthy = isOnline && isConnected

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className={cn(
          "w-2 h-2 rounded-full transition-colors",
          isHealthy ? "bg-green-500" : "bg-red-500"
        )}
      />
      <span className="text-xs text-gray-600">
        {isHealthy ? "Connected" : isOnline ? "Reconnecting..." : "Offline"}
      </span>
    </div>
  )
}