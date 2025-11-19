# Za Warudo - MemEcho 演示平台

基于 MemEcho 长期记忆服务的多智能体演示平台，用于展示智能体决策连贯性与复杂行为的赋能价值。

## 项目结构

```
za-warudo/
├── packages/                    # 第三方依赖
│   └── memecho-sdk/            # MemEcho SDK (git submodule)
├── lib/                         # 自己的核心库（可发布）
│   ├── core/                    # 核心模块
│   │   ├── agent-manager/      # 智能体管理层
│   │   ├── llm-provider/       # LLM 提供商抽象层
│   │   ├── memory-integration/ # memecho 集成
│   │   └── simulation-engine/  # 仿真环境引擎
│   └── shared/                  # 共享类型定义
├── apps/                        # 自己的应用（不发布）
│   └── demo/                      # 演示应用
│       ├── frontend/            # React + TypeScript 前端
│       └── backend/             # Node.js + TypeScript 后端
├── examples/                    # 示例场景配置
└── docs/                       # 文档
```

## 快速开始

### 初始化 Git Submodule

本项目使用 git submodule 集成 MemEcho SDK。**一键设置**：

```bash
# 推荐：使用 npm 脚本（自动检测平台）
pnpm setup:submodule

# 或者手动运行脚本：
# Windows (PowerShell):
.\scripts\setup-submodule.ps1

# Linux/Mac:
chmod +x scripts/setup-submodule.sh
./scripts/setup-submodule.sh
```

脚本会自动处理以下情况：
- ✅ 如果 submodule 已存在，会更新它
- ✅ 如果 `.gitmodules` 存在但 submodule 未初始化，会初始化它
- ✅ 如果 submodule 不存在，会添加它

### 安装依赖

```bash
pnpm install
```

**注意**: 如果 submodule 更新后需要重新安装依赖：

```bash
# 更新 submodule 到最新版本
git submodule update --remote packages/memecho-sdk

# 重新安装依赖
pnpm install
```

### 开发

```bash
# 启动所有包
pnpm dev

# 构建所有包
pnpm build
```

## 技术栈

- **前端**: React 18 + TypeScript + Vite
- **后端**: Node.js + Express + TypeScript
- **包管理**: pnpm workspaces (monorepo)
- **LLM**: OpenAI / Anthropic (可切换)
- **记忆服务**: MemEcho SDK

## 许可证

MIT

