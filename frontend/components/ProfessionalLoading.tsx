"use client";

interface ProfessionalLoadingProps {
  type?: "card" | "text" | "avatar" | "chart" | "table";
  count?: number;
  className?: string;
}

export default function ProfessionalLoading({ 
  type = "card", 
  count = 1, 
  className = "" 
}: ProfessionalLoadingProps) {
  const renderSkeleton = () => {
    switch (type) {
      case "text":
        return (
          <div className={`space-y-3 ${className}`}>
            <div className="skeleton skeleton-text large"></div>
            <div className="skeleton skeleton-text"></div>
            <div className="skeleton skeleton-text small"></div>
            <div className="skeleton skeleton-text"></div>
          </div>
        );
      
      case "avatar":
        return (
          <div className={`flex items-center space-x-4 ${className}`}>
            <div className="skeleton skeleton-avatar"></div>
            <div className="flex-1 space-y-2">
              <div className="skeleton skeleton-text"></div>
              <div className="skeleton skeleton-text small"></div>
            </div>
          </div>
        );
      
      case "chart":
        return (
          <div className={`space-y-4 ${className}`}>
            <div className="flex justify-between items-end h-32">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex-1 mx-1">
                  <div 
                    className="skeleton chart-bar"
                    style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 100}ms` }}
                  ></div>
                </div>
              ))}
            </div>
            <div className="flex space-x-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="skeleton skeleton-text small flex-1"></div>
              ))}
            </div>
          </div>
        );
      
      case "table":
        return (
          <div className={`space-y-3 ${className}`}>
            {[...Array(count)].map((_, i) => (
              <div key={i} className="flex space-x-4">
                <div className="skeleton skeleton-text small flex-1"></div>
                <div className="skeleton skeleton-text small flex-2"></div>
                <div className="skeleton skeleton-text small flex-1"></div>
                <div className="skeleton skeleton-text small w-20"></div>
              </div>
            ))}
          </div>
        );
      
      case "card":
      default:
        return (
          <div className={`panel p-6 space-y-4 ${className}`}>
            <div className="skeleton skeleton-text large"></div>
            <div className="space-y-2">
              <div className="skeleton skeleton-text"></div>
              <div className="skeleton skeleton-text small"></div>
            </div>
            <div className="flex space-x-3">
              <div className="skeleton skeleton-text small flex-1"></div>
              <div className="skeleton skeleton-text small w-24"></div>
            </div>
          </div>
        );
    }
  };

  if (count > 1 && type === "card") {
    return (
      <div className={`grid gap-6 ${className}`}>
        {[...Array(count)].map((_, i) => (
          <div key={i} className="card-enter" style={{ animationDelay: `${i * 100}ms` }}>
            {renderSkeleton()}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="card-enter" style={{ animationDelay: '0ms' }}>
      {renderSkeleton()}
    </div>
  );
}

// Loading overlay component
export function LoadingOverlay({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-sm mx-4 text-center modal-enter">
        <div className="spinner-professional mx-auto mb-4"></div>
        <p className="text-slate-600 font-medium">{message}</p>
      </div>
    </div>
  );
}

// Progress loading component
export function ProgressLoading({ progress = 0, message = "Processing..." }: { progress?: number; message?: string }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm text-slate-600">{message}</span>
        <span className="text-sm font-medium text-slate-900">{Math.round(progress)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div 
          className="progress-bar-animated h-2 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}

// Animated status indicator
export function StatusIndicator({ 
  status, 
  message 
}: { 
  status: "loading" | "success" | "error" | "warning"; 
  message: string; 
}) {
  const getStatusConfig = () => {
    switch (status) {
      case "loading":
        return {
          icon: <div className="spinner-professional w-4 h-4"></div>,
          color: "text-blue-600",
          bgColor: "bg-blue-50",
          borderColor: "border-blue-200"
        };
      case "success":
        return {
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          ),
          color: "text-green-600",
          bgColor: "bg-green-50",
          borderColor: "border-green-200"
        };
      case "error":
        return {
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ),
          color: "text-red-600",
          bgColor: "bg-red-50",
          borderColor: "border-red-200"
        };
      case "warning":
        return {
          icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          ),
          color: "text-amber-600",
          bgColor: "bg-amber-50",
          borderColor: "border-amber-200"
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`flex items-center gap-3 p-4 rounded-lg border ${config.bgColor} ${config.borderColor} ${config.color} card-enter`}>
      <div className={`status-indicator ${status}`}>
        {config.icon}
      </div>
      <span className="text-sm font-medium">{message}</span>
    </div>
  );
}
