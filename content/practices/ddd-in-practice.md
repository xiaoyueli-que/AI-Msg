---
title: "DDD 落地实践：从聚合设计到微服务边界"
date: 2025-05-28
tags: [ddd, architecture, 最佳实践]
category: 架构
summary: "DDD 在 AI 时代仍然重要：梳理核心概念（实体、值对象、聚合、领域事件），用订单聚合示例说明落地方法，并盘点常见误区。"
---

## 为什么 DDD 在 AI 时代仍然重要

DDD（Domain-Driven Design，领域驱动设计）解决的核心问题是：**让代码结构与业务结构保持一致**。AI 工具极大提升了写代码的速度，却放大了"结构混乱"的成本——代码生成得越快，边界模糊的系统坏得越快。

用 AI 辅助开发时，DDD 的产物（限界上下文、聚合、领域事件）恰好是最适合喂给模型的"业务说明书"。

## 核心概念速览

| 概念 | 作用 | 一句话记忆 |
| --- | --- | --- |
| 实体（Entity） | 有唯一标识、有生命周期的对象 | 订单、用户 |
| 值对象（Value Object） | 无标识、不可变、用完即弃 | 金额、地址、时间段 |
| 聚合（Aggregate） | 一组必须保持一致的对象，有聚合根 | 订单 + 订单项 |
| 领域事件（Domain Event） | 领域中已发生的重要事实 | "订单已支付" |
| 限界上下文（Bounded Context） | 一个模型边界的"语义围墙" | 交易域 vs 物流域 |

## 一个例子：订单聚合

```text
Order (聚合根)
├── orderId        实体标识
├── buyerId        买家
├── items[]        订单项（受聚合根约束）
│     ├── productId
│     └── quantity
├── totalAmount    金额（值对象，不可变）
└── status         状态机：待支付 → 已支付 → 已发货
```

三条关键规则：

1. **外部只能通过聚合根修改内部对象**——不允许绕过 Order 直接改某个订单项。
2. **一次事务只修改一个聚合**——需要跨聚合的改动，用领域事件异步完成。
3. **状态流转封装在聚合内**——`order.pay()` 而不是 `order.status = "paid"`，支付时要校验金额、生成流水等不变量，这些逻辑都放在 `pay()` 里。

## 常见落地误区

- **为了 DDD 而 DDD**：CRUD 系统强行分层，反而绕路。先评估领域复杂度。
- **聚合过大**：把整个系统建模成一个聚合，导致事务冲突和性能问题。聚合宜小不宜大。
- **概念堆砌**：每个"对象"都叫实体/聚合，代码里全是 Repository、Factory，却没解决任何业务问题。
- **忽视团队共识**：DDD 的价值一半在建模过程中的**共同语言**（Ubiquitous Language）。没有和业务方对齐，模型再漂亮也是自嗨。

## 进一步阅读

- Eric Evans《领域驱动设计》
- Vaughn Vernon《实现领域驱动设计》
- [微软 DDD 落地系列（有中文版）](https://learn.microsoft.com/zh-cn/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/)
