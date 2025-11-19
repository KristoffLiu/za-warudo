/**
 * 仿真查看器
 */

import React from 'react';
import { WorldCanvas } from './WorldCanvas';
import { AgentRenderer } from './AgentRenderer';
import { LTMOverlay } from './LTMOverlay';
import './SimulationViewer.css';

export function SimulationViewer() {
  return (
    <div className="simulation-viewer">
      <div className="simulation-canvas-container">
        <WorldCanvas />
        <AgentRenderer />
        <LTMOverlay />
      </div>
    </div>
  );
}


