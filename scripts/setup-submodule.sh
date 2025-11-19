#!/bin/bash

# 设置 MemEcho SDK 作为 git submodule 的脚本

set -e

echo "=========================================="
echo "正在设置 MemEcho SDK git submodule..."
echo "=========================================="

# 检查 git 仓库是否已初始化
if [ ! -d ".git" ]; then
    echo "⚠️  警告: Git 仓库未初始化"
    echo "正在初始化 git 仓库..."
    git init
    echo "✅ Git 仓库已初始化"
fi

SUBMODULE_PATH="packages/memecho-sdk"
SUBMODULE_URL="https://github.com/KristoffLiu/memecho-sdk.git"

# 检查 submodule 目录是否存在且不为空
if [ -d "$SUBMODULE_PATH" ] && [ "$(ls -A $SUBMODULE_PATH 2>/dev/null)" ]; then
    # 检查是否是有效的 git 仓库
    if [ -d "$SUBMODULE_PATH/.git" ]; then
        echo "✅ Submodule 已存在: $SUBMODULE_PATH"
        echo "正在更新 submodule..."
        git submodule update --init --recursive "$SUBMODULE_PATH"
        echo "✅ Submodule 更新完成"
    else
        echo "⚠️  目录存在但不是有效的 git 仓库，正在重新初始化..."
        rm -rf "$SUBMODULE_PATH"
        git submodule add "$SUBMODULE_URL" "$SUBMODULE_PATH"
        git submodule update --init --recursive "$SUBMODULE_PATH"
        echo "✅ Submodule 添加完成"
    fi
elif [ -f ".gitmodules" ]; then
    echo "📋 .gitmodules 文件存在，正在初始化 submodule..."
    git submodule init
    git submodule update --recursive "$SUBMODULE_PATH"
    echo "✅ Submodule 初始化完成"
else
    echo "➕ 添加新的 submodule..."
    git submodule add "$SUBMODULE_URL" "$SUBMODULE_PATH"
    git submodule update --init --recursive "$SUBMODULE_PATH"
    echo "✅ Submodule 添加完成"
fi

echo ""
echo "=========================================="
echo "✅ Submodule 设置完成！"
echo "=========================================="
echo ""
echo "下一步："
echo "1. 运行 pnpm install 安装依赖"
echo "2. 如果 SDK 有更新，运行: pnpm update:submodule"
echo ""

