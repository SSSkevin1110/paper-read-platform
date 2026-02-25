# 论文图表提取功能实现计划

## 问题分析

当前获取图片失败的原因：
- arXiv 摘要页面只有网站 Logo 和图标，没有论文图表
- 需要从 PDF 中提取图片

## 解决方案

### 方案 1: 从 PDF 提取图片 (推荐)

**步骤：**
1. 下载论文 PDF 文件
2. 使用 PDF 解析库提取图片
3. 返回图片供前端展示

**技术栈：**
- `pdf-lib` 或 `pdf.js` - 读取 PDF
- 提取嵌入的图片对象

### 方案 2: 使用 AI 描述 PDF 第一页

**步骤：**
1. 将 PDF 转为图片
2. 用 AI 描述图片内容

### 方案 3: 让 AI 根据摘要生成示意图描述

**步骤：**
1. 论文摘要和内容发给 AI
2. AI 描述论文的架构图/流程图可能长什么样

## 实现计划

### Phase 1: PDF 图片提取 (技术复杂度高)

```javascript
// 1. 下载 PDF
const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' });

// 2. 使用 pdf-lib 解析
const pdfDoc = await PDFDocument.load(response.data);
const pages = pdfDoc.getPages();

// 3. 提取图片
const images = [];
for (const page of pages) {
  const { xObjects } = page.getResources();
  // 提取嵌入图片...
}
```

### Phase 2: 简化为 AI 描述架构

让 AI 在分析结果中描述：
- "论文可能包含 X 张图"
- "图1 展示的是..."
- 基于摘要推断图表内容

### 推荐实现

先做 Phase 2，因为：
- 技术难度低
- 快速见效
- 用户主要需要的是内容理解

后续再做 Phase 1 (需要处理 PDF 二进制)

---

需要我现在实现哪个方案？
