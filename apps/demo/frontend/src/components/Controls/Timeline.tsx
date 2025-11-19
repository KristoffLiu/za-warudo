/**
 * 时间轴导航组件
 */

import React from 'react';
import './Timeline.css';

interface TimelineProps {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
}

export function Timeline({ currentStep, totalSteps, onStepChange }: TimelineProps) {
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onStepChange(parseInt(e.target.value, 10));
  };

  return (
    <div className="timeline">
      <div className="timeline-info">
        <span>步骤 {currentStep + 1} / {totalSteps}</span>
      </div>
      <input
        type="range"
        min="0"
        max={Math.max(0, totalSteps - 1)}
        value={currentStep}
        onChange={handleSliderChange}
        className="timeline-slider"
      />
    </div>
  );
}


