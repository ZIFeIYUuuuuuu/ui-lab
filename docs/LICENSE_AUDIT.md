# 组件授权审计

Registry 保留已有许可状态及源码读取契约。覆盖工作台另用 A–E 描述授权范围。权限从组件文件、祖先目录许可、依赖以及独立素材证据得出，并保留固定 URL 与哈希。源码预览须同时通过 Registry 的源码访问判断。

| 类别 | 适用范围 | 源码预览与公开分发 |
| --- | --- | --- |
| A | 明确开源许可证 | MIT、Apache-2.0、BSD 等按条款使用、修改及分发，保留声明。强 copyleft 须先单独核对版本义务。 |
| B | Commons Clause 或其他附加条件 | 按条款区分应用内使用、组件本身分发与修改。公开 Registry 未通过审查的源码不接入。 |
| C | 开放核心及付费扩展 | 免费组件按自身文件许可核验；付费或无公开授权部分分开记录。 |
| D | 闭源或商业授权 | 记录公开参考。使用原实现须有相应授权。 |
| E | 授权未证实 | 仅回传公开元数据。 |

六个基线来源的固定根许可证均识别为 MIT。Magic UI 的免费目录与 [Magic UI Pro](https://pro.magicui.design/docs/installation) 分开，公开目录不计 Pro 数量。Cult UI 对应固定根许可证的公开目录以实际可定位实现为准，外部 AI SDK Agents、商业区块及品牌素材另计。已有 17 个仅元数据项包含未核验依赖等问题，这和组件自身许可证类别不同。授权证据、版权声明、Demo 入口和准确的源码权限分开呈现。

## 新公开目录的附加条款

React Bits 和 Animate UI 属于 B 类。两者允许在满足具体条件的应用中使用，包括符合条款的商业用途。React Bits 明确限制单独、成组或移植再分发，Animate UI 明确限制以原形式单独或成组再分发。UI Lab 对两者采取元数据政策，公开 Registry 和内部上游源码预览权限均为否。可从公开演示记录通用行为，独立实现需采用自己的结构与资源。 [React Bits 固定许可](https://github.com/DavidHDev/react-bits/blob/701a8acc34f718b305d1ff0cc7d4700df0e1f1c9/LICENSE.md) [Animate UI 固定许可](https://github.com/imskyleen/animate-ui/blob/9873c628afdcdb030e74dc2930774a2aa473bd39/packages/react/LICENSE.md)
