/**
 * Express 服务器入口
 */

import express from 'express';
import cors from 'cors';
import trajectoryRoutes from './routes/trajectory.js';
import memoryRoutes from './routes/memory.js';

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// 路由
app.use('/api/trajectory', trajectoryRoutes);
app.use('/api/memory', memoryRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


