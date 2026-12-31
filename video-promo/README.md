# 易简历宣传片：当前交付

当前新版为 75 秒、1920×1080、30fps，使用 A+B 方向：纸张叙事、墨绿与薄荷绿、几何对齐和扫描线。

- 带中文合成旁白与配乐的成片：`out/easy-resume-promo-narrated.mp4`
- 原始配乐画面版：`out/easy-resume-promo.mp4`
- 独立旁白：`public/audio/easy-resume-narration.wav`
- 独立原创配乐：`public/audio/easy-resume-score.wav`
- 旁白与自动压低的配乐混音：`public/audio/easy-resume-mix.wav`
- 对应旁白字幕：`out/easy-resume-narration.srt`
- 文案：`scripts/narration.json`；实际时间点：`out/narration-timing.json`

中文语音来自 Google Translate TTS。仓库保留 13 个实际使用的语音片段和字幕。成片、WAV 和临时文件单独保存。使用 Windows x64，在 video-promo 目录安装依赖后可离线合成。

```powershell
npm ci
npm run generate-score # 生成 75 秒配乐
# 仅缺少语音片段且同意发送文案给 Google TTS 时运行 npm run generate-voice
npm run mix-voice      # 生成旁白、按场景对齐、配乐压低、字幕
# 已有 out/easy-resume-promo.mp4 时，可用 npm run export-narrated 仅替换音轨
# 需要从画面源代码重新渲染时：
npm run render-narrated
# 有原配乐版时用 node scripts/verify-narrated.mjs 核对画面和旁白时间点
```

以下保留旧版工程说明，仅用于追溯旧源文件；其中时长和功能介绍不属于当前成片。

# 旧版文档

这是一个使用 Remotion 制作的5分钟艺术级宣传视频，展示易简历平台的核心功能和价值。

## 视频结构（5分钟 / 9000帧 @ 30fps）

### 第一幕：开场（0-15秒）
- 宇宙诞生般的粒子效果
- 品牌渐入与光晕特效
- 建立视觉基调

### 第二幕：痛点（15-35秒）
- 展示求职者的困境
- 混乱的简历碎片
- 引发共鸣

### 第三幕：转变（35-55秒）
- AI魔法降临
- 光芒爆发效果
- 展示核心能力

### 第四幕：AI生成（55-95秒）
- 粒子流动的视觉奇观
- 实时展示AI处理过程
- 材料转化为简历

### 第五幕：编辑流程（95-125秒）
- 优雅的交互展示
- 实时编辑动画
- 功能特性说明

### 第六幕：模板展示（125-170秒）
- 12种精美模板
- 网格动画展示
- 悬浮特效

### 第七幕：导出（170-200秒）
- 多格式导出选项
- 下载进度动画
- 成功确认

### 第八幕：结尾（200-240秒）
- 品牌强化
- 特性总结
- CTA按钮
- 优雅淡出

## 技术特点

- **粒子系统**: 500+粒子创造宇宙诞生和流动效果
- **动态动画**: 使用 Remotion 的 interpolate 和 spring 动画
- **渐变色彩**: 紫蓝色系渐变，营造科技感
- **发光特效**: 多层光晕和阴影效果
- **响应式布局**: 1920x1080 全高清

## 安装依赖

```bash
cd video-promo
npm install
```

## 开发预览

```bash
npm start
```

访问 http://localhost:3000 查看视频编辑器

## 渲染视频

### 标准质量
```bash
npm run render
```

### 高质量（推荐用于最终发布）
```bash
npm run render-hq
```

输出文件：`out/artistic-promo-hq.mp4`

## 自定义

### 修改颜色主题
在各个场景文件中调整渐变色：
- 主色调：`#667eea` (紫色)
- 辅助色：`#764ba2` (深紫)
- 高光色：`#f093fb` (粉紫)

### 调整时长
在 `ArtisticVideo.tsx` 中修改各个 `Sequence` 的 `durationInFrames`

### 添加音乐
将音频文件放入 `public/` 目录，然后在场景中使用：
```tsx
import { Audio } from 'remotion';

<Audio src="/background-music.mp3" />
```

## 性能优化建议

1. **渲染时使用并行**: `--concurrency 4`
2. **降低预览质量**: 开发时使用低分辨率
3. **缓存优化**: Remotion 会自动缓存帧

## 导出格式

支持多种导出格式：
- MP4 (H.264) - 推荐用于网络分享
- WebM - 更小的文件体积
- PNG序列 - 用于后期处理

## 艺术指导

这个视频的设计理念：
- **电影感**: 使用电影级的转场和节奏
- **科技感**: 粒子、发光、渐变营造未来感
- **情感共鸣**: 从痛点到解决方案的叙事弧
- **品牌一致性**: 贯穿始终的紫色系主题

## License

MIT
