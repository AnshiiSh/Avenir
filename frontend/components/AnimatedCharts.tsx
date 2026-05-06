"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedChartProps {
  data: number[];
  labels?: string[];
  color?: string;
  height?: number;
  animated?: boolean;
}

export function AnimatedBarChart({ 
  data, 
  labels = [], 
  color = "#6366f1", 
  height = 200, 
  animated = true 
}: AnimatedChartProps) {
  const [visibleData, setVisibleData] = useState<number[]>(data.map(() => 0));
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!animated) {
      setVisibleData(data);
      return;
    }

    const duration = 1000;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setVisibleData(data.map(value => value * easeOutQuart));
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }, [data, animated]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const barWidth = width / (data.length * 2);
    const maxValue = Math.max(...data, 1);

    ctx.clearRect(0, 0, width, height);

    visibleData.forEach((value, index) => {
      const barHeight = (value / maxValue) * height * 0.8;
      const x = (index * 2 + 0.5) * barWidth;
      const y = height - barHeight;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, y, 0, height);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color + '40');

      // Draw bar
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Draw value on top
      if (value > 0) {
        ctx.fillStyle = '#64748b';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(Math.round(value).toString(), x + barWidth / 2, y - 5);
      }
    });
  }, [visibleData, data, color, height]);

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        width={400}
        height={height}
        className="w-full h-auto"
      />
      {labels.length > 0 && (
        <div className="flex justify-between text-xs text-slate-500">
          {labels.map((label, index) => (
            <span key={index} className="text-center flex-1">{label}</span>
          ))}
        </div>
      )}
    </div>
  );
}

interface ProgressRingProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  animated?: boolean;
  label?: string;
}

export function ProgressRing({ 
  value, 
  max = 100, 
  size = 120, 
  strokeWidth = 8, 
  color = "#6366f1",
  backgroundColor = "#e5e7eb",
  animated = true,
  label
}: ProgressRingProps) {
  const [currentValue, setCurrentValue] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (currentValue / max) * circumference;

  useEffect(() => {
    if (!animated) {
      setCurrentValue(value);
      return;
    }

    const duration = 1500;
    const startTime = Date.now();
    const startValue = currentValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCurrentValue(startValue + (value - startValue) * easeOutQuart);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    animate();
  }, [value, animated]);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="progress-ring transition-all duration-300 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">{Math.round(currentValue)}%</span>
        {label && <span className="text-xs text-slate-500">{label}</span>}
      </div>
    </div>
  );
}

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function AnimatedCounter({ 
  value, 
  duration = 1000, 
  prefix = "", 
  suffix = "", 
  className = "" 
}: AnimatedCounterProps) {
  const [currentValue, setCurrentValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
    const startTime = Date.now();
    const startValue = currentValue;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCurrentValue(startValue + (value - startValue) * easeOutQuart);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setIsAnimating(false);
      }
    };
    
    animate();
  }, [value, duration]);

  return (
    <span className={`${className} ${isAnimating ? 'text-gradient' : ''}`}>
      {prefix}{Math.round(currentValue).toLocaleString()}{suffix}
    </span>
  );
}

interface PulseIndicatorProps {
  isPulsing: boolean;
  color?: string;
  size?: "sm" | "md" | "lg";
  children?: React.ReactNode;
}

export function PulseIndicator({ 
  isPulsing, 
  color = "#10b981", 
  size = "md", 
  children 
}: PulseIndicatorProps) {
  const sizeClasses = {
    sm: "w-2 h-2",
    md: "w-3 h-3",
    lg: "w-4 h-4"
  };

  return (
    <div className="relative inline-flex items-center">
      <div 
        className={`${sizeClasses[size]} rounded-full`}
        style={{ backgroundColor: color }}
      />
      {isPulsing && (
        <div 
          className={`absolute inset-0 ${sizeClasses[size]} rounded-full animate-ping`}
          style={{ backgroundColor: color }}
        />
      )}
      {children && <span className="ml-2">{children}</span>}
    </div>
  );
}

interface FloatingActionProps {
  children: React.ReactNode;
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  delay?: number;
}

export function FloatingAction({ 
  children, 
  position = "bottom-right", 
  delay = 0 
}: FloatingActionProps) {
  const positionClasses = {
    "bottom-right": "bottom-8 right-8",
    "bottom-left": "bottom-8 left-8",
    "top-right": "top-8 right-8",
    "top-left": "top-8 left-8"
  };

  return (
    <div 
      className={`fixed ${positionClasses[position]} z-40 card-enter`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="btn-professional bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full p-4 shadow-lg hover-lift">
        {children}
      </div>
    </div>
  );
}

interface SparklineProps {
  data: number[];
  width?: number;
  height?: number;
  color?: string;
  smooth?: boolean;
}

export function Sparkline({ 
  data, 
  width = 100, 
  height = 30, 
  color = "#6366f1",
  smooth = true 
}: SparklineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const maxValue = Math.max(...data, 1);
    const minValue = Math.min(...data, 0);
    const range = maxValue - minValue || 1;

    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = smooth ? "round" : "miter";

    ctx.beginPath();
    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - minValue) / range) * height * 0.8 - height * 0.1;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Add gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, color + '40');
    gradient.addColorStop(1, color + '00');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - minValue) / range) * height * 0.8 - height * 0.1;
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
  }, [data, width, height, color, smooth]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="w-full h-auto"
    />
  );
}
