import { ReactNode } from 'react'

interface MeshBackgroundProps {
  children?: ReactNode
  className?: string
  showGrid?: boolean
}

export default function MeshBackground({ children, className = '', showGrid = true }: MeshBackgroundProps) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <div className="absolute inset-0 bg-mesh pointer-events-none" />
      {showGrid && (
        <div className="absolute inset-0 bg-grid-pattern bg-grid opacity-40 pointer-events-none" />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  )
}
