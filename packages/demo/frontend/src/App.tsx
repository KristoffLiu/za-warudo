/**
 * 主应用入口
 */

import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SimulationViewer } from './components/SimulationViewer';
import { MemoryPanel } from './components/MemoryPanel';
import { AgentSidebar } from './components/AgentSidebar';
import { PlaybackControls } from './components/Controls/PlaybackControls';
import './App.css';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-container">
        <div className="app-header">
          <h1>Za Warudo - MemEcho 演示平台</h1>
        </div>
        <div className="app-content">
          <div className="app-main">
            <SimulationViewer />
            <PlaybackControls />
          </div>
          <div className="app-sidebar">
            <MemoryPanel />
            <AgentSidebar />
          </div>
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;


