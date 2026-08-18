# Workflow 目录说明

本目录是 MissBloom 项目的多智能体工作流配置。

## 当前文件

```
workflow/
├── 提示词-v1探索阶段/
│   ├── 00-主智能体.md            # 主智能体提示词（探索阶段）
│   ├── 01-工作流速查卡.md        # 主智能体用的速查表
│   ├── README.md                # 体系说明
│   └── agents/
│       ├── 01-dev.md            # 开发子智能体
│       ├── 02-tester.md         # 测试子智能体
│       └── 03-reviewer.md       # 审阅子智能体
│
├── 原生提示词/                  # 原始参考提示词（来自参考实现）
│   ├── 主智能体提示词.md
│   ├── 笔记-非最新仅参考-多智能体协同-长时工作设计.md
│   └── agents/
│       ├── dg-planner.md
│       ├── dg-slide-dev.md
│       ├── dg-slide-tester-layout.md
│       ├── dg-slide-tester-beauty.md
│       └── dg-slide-tester-animation.md
│
├── plan.md                      # 当前开发计划
├── lessons-learned.md           # 经验库
└── main-log.md                  # 主智能体日志

（运行后会创建）
├── bug-reports/                 # 每 bug 一文件
├── fix-summaries/               # 每修复一文件
└── test-reports/                # 每测试一文件
```

## 使用流程

1. **每次会话开始**：读 `docs/PROJECT_MEMO.md`、本目录下相关文件
2. **修复 bug**：按 `提示词-v1探索阶段/01-工作流速查卡.md` 的流程执行
3. **完成任务**：自动写入 `main-log.md`、`lessons-learned.md`

详细使用见 `提示词-v1探索阶段/README.md`。
