# 示例场景配置

本目录包含示例场景配置文件，用于演示 MemEcho 平台的功能。

## 文件说明

- `scenario-basic.json`: 基础演示场景配置
  - 包含资源点、障碍物和地标
  - 适合用于基础功能演示

- `agent-config-example.json`: 智能体配置示例
  - 包含两个智能体的完整配置
  - 展示了角色档案、初始状态和行为约束的配置方式

## 使用方法

1. 使用场景配置初始化仿真环境
2. 使用智能体配置注册智能体
3. 通过 API 生成轨迹

## 配置格式

### 场景配置 (SceneConfig)

```json
{
  "name": "场景名称",
  "worldSize": {
    "width": 200,
    "height": 200
  },
  "entities": [
    {
      "type": "resource|obstacle|landmark",
      "count": 10,
      "positionRange": {
        "x": [10, 190],
        "y": [10, 190]
      },
      "properties": {
        // 实体特定属性
      }
    }
  ],
  "generationRules": {
    "randomize": true,
    "seed": 12345,
    "distribution": "scattered"
  }
}
```

### 智能体配置 (AgentConfig)

```json
{
  "id": "Agent-ID",
  "roleProfile": {
    "name": "角色名称",
    "background": "背景描述",
    "personality": ["特征1", "特征2"],
    "abilities": {
      "speed": 5,
      "perception": 8
    },
    "relationships": {}
  },
  "initialState": {
    "position": { "x": 50, "y": 50 },
    "attributes": { "health": 100 },
    "inventory": {},
    "status": "初始状态"
  },
  "phaseGoal": "阶段目标",
  "behaviorConstraints": ["约束1", "约束2"]
}
```


