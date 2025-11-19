/**
 * 播放控制组件
 */

import React, { useState } from 'react';
import { Timeline } from './Timeline';
import './PlaybackControls.css';

export function PlaybackControls() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(0);

  const handlePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleStep = (direction: 'prev' | 'next') => {
    if (direction === 'prev') {
      setCurrentStep(Math.max(0, currentStep - 1));
    } else {
      setCurrentStep(Math.min(totalSteps - 1, currentStep + 1));
    }
  };

  return (
    <div className="playback-controls">
      <div className="controls-buttons">
        <button onClick={() => handleStep('prev')} disabled={currentStep === 0}>
          上一步
        </button>
        <button onClick={handlePlay}>{isPlaying ? '暂停' : '播放'}</button>
        <button onClick={() => handleStep('next')} disabled={currentStep >= totalSteps - 1}>
          下一步
        </button>
      </div>
      <Timeline currentStep={currentStep} totalSteps={totalSteps} onStepChange={setCurrentStep} />
    </div>
  );
}


