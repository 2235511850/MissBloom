# 项目记忆

## 开发习惯

1. **复制云函数到编译目录时**：不要用 `Copy-Item -Recurse` 整体复制，那样会多嵌套一层目录。
   正确做法是先清空目标目录，再逐个文件复制：

   ```powershell
   # 错误：会多一层目录
   Copy-Item -Path "cloudfunctions\addFlower" -Destination "unpackage\dist\dev\mp-weixin\cloudfunctions\addFlower" -Recurse

   # 正确：清空 + 逐个文件复制
   Remove-Item -Path "unpackage\dist\dev\mp-weixin\cloudfunctions\addFlower" -Recurse -Force -ErrorAction SilentlyContinue
   Copy-Item -Path "cloudfunctions\addFlower\*" -Destination "unpackage\dist\dev\mp-weixin\cloudfunctions\addFlower" -Recurse -Force
   ```

2. **完成需求文档中的工作时**：在对应需求后面写一个总结，包含完成的内容和关键结论，方便后续回顾。

## 项目信息

- 环境 ID：`cloud1-d4gtsuvbs924789fe`
- 数据库集合：`flowers`
- 云函数：`login`, `addFlower`, `updateFlower`, `getFlowers`, `getCalendarDays`
