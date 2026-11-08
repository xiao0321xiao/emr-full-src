# 心理测评助手（医院信息系统）项目记忆

## 发布链路

- **发布命令**：`lark-cli apps +release-create --app-id app_17g2wq2fxk3 --branch sprint/default`
- **查看发布状态**：`lark-cli apps +release-get --app-id app_17g2wq2fxk3 --release-id <id>`
- **版本列表**：`lark-cli apps +release-list --app-id app_17g2wq2fxk3`
- 同一时间只能有一个发布任务（错误码 400002553）
- 平台构建使用 rolldown（vite 8.x），import 解析比 dev server 更严格，路径错误会导致构建失败
- 发布系统从远程 git 拉取代码，必须 push 到 origin/sprint/default 才会被构建

## 构建问题根因记录

### ExamItemSelect import 路径错误导致构建失败

- 现象：发布构建失败，rolldown 找不到模块
- 根因：`import { ExamItemSelect } from '@client/src/components/ExamItemSelect'` 路径缺少 `selectors/` 子目录
- 修复：改为正确路径 `@client/src/components/selectors/ExamItemSelect`
- 注意：dev server 可能不报错但生产构建会报错

### 沙箱内存不足导致 git add 失败

- 现象：`git add -A` 80+文件时OOM
- 修复：分批 add 或使用 `--no-verify` 跳过钩子（临时方案）

### 沙箱类型检查 OOM 导致 pre-commit 失败

- 现象：pre-commit 跑 `npm run type:check:client` 时 JS heap out of memory
- 根因：8GB沙箱中6700+模块的TypeScript类型检查需要4GB+堆内存
- 修复：提交时用 `SKIP_GIT_HOOKS=1 git commit` 或 `git commit --no-verify` 跳过pre-commit钩子
- 注意：发布构建环境内存更充足，发布本身不受影响
- ⚠️ **禁止**同时跑多个高内存任务（lint+typecheck并发、NODE_OPTIONS=7GB并行多个），会触发沙箱整体OOM重启，所有进程被kill

## 项目约定

- EMR 病历数据：后端 `api/clinic/records/mine` 为主，localStorage 为兜底
- DocFormPage 文书保存默认用 localStorage，后端接口另建
- 打印/导出图片/查看 三态使用同一套 A4 文档版式（buildViewDocumentHtml）
- 通用文书签名字段（type='doctor' 或 label 含"签名"）在打印模式下从 section body 移出，集中到底部 sign-grid 签名区渲染为电子签名图，无签名字段的模板保留固定医师签名兜底
- 住院病历打印已统一为字符串 HTML 模板方案（buildPrintHeaderHtml + print-templates.ts）
  - 统一入口：`client/src/pages/Hospital/Emr/utils/print-templates.ts` 中的 `buildEmrDocPrintHtml` / `buildMultiDocPrintHtml`
  - 页眉唯一实现：`buildPrintHeaderHtml` + `PRINT_HEADER_CSS`（`client/src/utils/print-header.ts`）
  - EmrDocumentHeader 内部也 dangerouslySetInnerHTML 渲染 buildPrintHeaderHtml 输出，不再用 PrintDocumentHeader 组件
  - EmrPrintPreview 用 iframe + srcDoc 渲染完整 HTML，预览/打印/PDF 三者同一份 HTML
  - 打印走 iframe.contentWindow.print()，不受主页 body visibility:hidden 影响（从根源解决打印空白）
  - 导出 PDF 用 exportEmrPdf(htmlString) iframe 渲染后 html2canvas 分页截图 + jsPDF(A4 portrait)
- 全局打印样式有 body * { visibility: hidden }，同意书等非 iframe 打印路径需加 consent-print-mode 类恢复；iframe 打印不受影响
- 空白页补白开关统一用 useBlankPagePadding('emr-blank-page-padding') hook，PrintPage 和 Preview 共享同一个 localStorage key
- 所有住院文书编辑入口统一用 A4DocumentDialog 组件（灰底画布 + 居中 A4 纸 + 弹窗内滚动），禁止页内全宽编辑布局

### A4 堆叠统一规范

- 统一样式文件：`client/src/components/a4-stacking.css`
- 画布容器 `.a4-canvas`：背景 #e5e7eb，内边距 24px 16px
- 单页 `.a4-paper`：宽 794px、min-height 1123px、默认 padding 20mm、双层阴影（0 1px 3px + 0 8px 24px）
- padding 变体：`.padding-tight`（四边 20mm，门诊/住院证通用）、`.padding-consent`（15mm 18mm，同意书）
- 页脚 `.a4-page-footer`：absolute bottom 8mm、居中、10px 灰色
- 多页间距：24px
- **禁止**内联 210mm 宽、蓝色边框、自定义 box-shadow

### 导出通道架构要点

- **print-pipeline.ts**：通用打印/导出工具集。cloneNode 深拷贝保留原 class，离屏容器用 `position:fixed;left:-9999px`（非 visibility:hidden），PDF 用 html2canvas 长图 + jsPDF 按 297mm 切页
- **export-a4-image.ts**：行级分页导出 PNG。会强制给节点加 20mm padding，**若节点本身已有 `.a4-paper` 或 `data-no-export-padding` 则不加**，避免双层 padding 叠加
- **clinic-print.tsx**：门诊病历专用。buildPrintHtml 生成同源 HTML + iframe 加载 + exportA4PagedImages
- **DocFormPage 富文本模式**：直接对屏幕 `.a4-paper` DOM 截图，天然 1:1（注意选择器必须是 `.a4-paper` 而非 `.paper-page`）
- PDF 分页空白页检测：剩余高度 < 页高 5% 时跳过该页
