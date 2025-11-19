# 贡献指南

## 开发环境设置

### 1. 克隆仓库并初始化 Submodule

```bash
# 克隆仓库（包含 submodule）
git clone --recursive <repository-url>
cd za-warudo

# 或者如果已经克隆，初始化 submodule
git submodule update --init --recursive
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 构建项目

```bash
pnpm build
```

## 使用 Git Submodule

### 添加 Submodule

本项目使用 git submodule 集成 MemEcho SDK：

```bash
git submodule add https://github.com/KristoffLiu/memecho-sdk.git packages/memecho-sdk
```

### 更新 Submodule

当 MemEcho SDK 有更新时：

```bash
# 更新到最新版本
git submodule update --remote packages/memecho-sdk

# 提交 submodule 更新
git add packages/memecho-sdk
git commit -m "chore: update memecho-sdk submodule"
```

### 克隆包含 Submodule 的仓库

```bash
# 方法 1: 克隆时包含 submodule
git clone --recursive <repository-url>

# 方法 2: 克隆后初始化
git clone <repository-url>
cd za-warudo
git submodule update --init --recursive
```

## 开发工作流

### 运行开发服务器

```bash
# 启动所有包
pnpm dev

# 启动特定包
cd apps/demo-frontend
pnpm dev
```

### 代码检查

```bash
# 类型检查
pnpm type-check

# Lint（如果配置了）
pnpm lint
```

## 提交代码

1. 确保所有测试通过
2. 运行类型检查：`pnpm type-check`
3. 提交代码时，如果更新了 submodule，确保提交 `.gitmodules` 和 submodule 的 commit 引用

## 注意事项

- **不要直接修改 `packages/memecho-sdk` 中的代码**，这些更改会在 submodule 更新时丢失
- 如果需要修改 SDK，应该在 [memecho-sdk 仓库](https://github.com/KristoffLiu/memecho-sdk) 中进行
- 提交前确保 submodule 指向正确的 commit


