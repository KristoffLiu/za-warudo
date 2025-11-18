/**
 * LTM 视觉叠加效果
 */

import React, { useState, useEffect } from 'react';
import type { LongTermMemory } from '@za-warudo/shared';

interface LTMOverlayProps {
  activeLTM?: LongTermMemory;
  show?: boolean;
}

export function LTMOverlay({ activeLTM, show = false }: LTMOverlayProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show && activeLTM) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 3000); // 3秒后隐藏
      return () => clearTimeout(timer);
    }
  }, [show, activeLTM]);

  if (!visible || !activeLTM) return null;

  return (
    <div className="ltm-overlay">
      <div className="ltm-overlay-content">
        <div className="ltm-overlay-header">长期记忆引用</div>
        <div className="ltm-overlay-text">{activeLTM.content}</div>
      </div>
    </div>
  );
}


