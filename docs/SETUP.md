# 项目设置指南

## 前置要求

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Git（用于 submodule）

## 初始设置

### 1. 克隆仓库

```bash
git clone <repository-url>
cd za-warudo
```

### 2. 初始化 Git Submodule

本项目使用 git submodule 集成 MemEcho SDK。**必须**先初始化 submodule：

```bash
# 方法 1: 使用 npm 脚本
pnpm setup:submodule

# 方法 2: 手动执行
git submodule update --init --recursive

# 方法 3: 使用提供的脚本（Linux/Mac）
chmod +x scripts/setup-submodule.sh
./scripts/setup-submodule.sh

# 方法 4: 使用 PowerShell 脚本（Windows）
.\scripts\setup-submodule.ps1
```

### 3. 安装依赖

```bash
pnpm install
```

### 4. 构建项目

```bash
pnpm build
```

## 更新 MemEcho SDK

当 MemEcho SDK 有更新时，需要更新 submodule：

```bash
# 方法 1: 使用 npm 脚本
pnpm update:submodule

# 方法 2: 手动执行
git submodule update --remote packages/memecho-sdk

# 然后重新安装依赖
pnpm install
```

## 开发模式

```bash
# 启动所有包的开发模式
pnpm dev

# 启动特定包
cd apps/demo/frontend
pnpm dev
```

## 常见问题

### Submodule 为空或未初始化

如果 `packages/memecho-sdk` 目录为空，说明 submodule 未正确初始化：

```bash
git submodule update --init --recursive
```

### Submodule 更新后依赖错误

更新 submodule 后，需要重新安装依赖：

```bash
git submodule update --remote packages/memecho-sdk
pnpm install
```

### 克隆仓库时 submodule 未自动克隆

如果使用 `git clone` 时没有 `--recursive` 参数，submodule 不会被自动克隆：

```bash
# 克隆时包含 submodule
git clone --recursive <repository-url>

# 或者克隆后初始化
git clone <repository-url>
cd za-warudo
git submodule update --init --recursive
```

## 项目结构说明

- `packages/memecho-sdk/`: MemEcho SDK (git submodule)
  - `packages/typescript/`: TypeScript SDK 源码
- `lib/core/memory-integration/`: 封装 memecho SDK 的集成层
  - 依赖指向 `packages/memecho-sdk/packages/typescript`

## 注意事项

1. **不要直接修改 `packages/memecho-sdk` 中的代码**，这些更改会在 submodule 更新时丢失
2. 如果需要修改 SDK，应该在 memecho-sdk 仓库中进行，然后更新 submodule
3. 提交代码时，确保 submodule 指向正确的 commit


