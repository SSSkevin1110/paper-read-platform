'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Sparkles, Brain, Download, Trash2, 
  Search, Loader2, BookOpen, Lightbulb, AlertTriangle,
  Copy, Check, Target, Beaker, TrendingUp,
  ArrowRight, GitBranch, FlaskConical, Boxes, MessageCircle, FileImage, Upload
} from 'lucide-react';

interface Paper {
  id: string;
  title: string;
  authors: string[];
  abstract: string;
  url?: string;
  publishedDate?: string;
  categories?: string[];
  analysis?: PaperAnalysis;
  status: 'pending' | 'analyzing' | 'completed' | 'failed';
  createdAt: number;
}

interface PaperAnalysis {
  abstract_zh?: string;
  researchGoal?: string;
  researchBackground?: string;
  methodology?: string;
  methodologySteps?: string[];
  innovationPoints: string[];
  experimentResults?: string;
  tableAnalysis?: Array<{ table: string; page: string; analysis: string }>;
  figureDescription?: string;
  painPoints: string[];
  scores: {
    novelty: number;
    methodology: number;
    experiments: number;
    practicality: number;
    overall: number;
  };
  logicChain?: {
    background: string;
    challenge: string;
    method: string;
    expectedEffect: string;
  };
  ablationInsights?: Array<{ component: string; conclusion: string }>;
  tensorTracking?: Array<{ layer: string; shape: string; meaning: string }>;
  challengerQuestions?: string[];
  suggestions?: string[];
}

interface PaperImages {
  images: Array<{ url: string; alt: string; page?: number }>;
  pdfUrl: string | null;
  totalPages?: number;
  tables?: Array<{ page: number; content: string }>;
}

async function analyzePaper(url: string): Promise<{ paper: Partial<Paper>; analysis: PaperAnalysis; images: PaperImages }> {
  const response = await fetch('http://localhost:3001/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url }),
  });
  
  if (!response.ok) throw new Error('Analysis failed');
  
  const data = await response.json();
  
  return {
    paper: {
      title: data.paper.title,
      authors: data.paper.authors || [],
      abstract: data.paper.abstract,
      url: data.paper.url,
      publishedDate: data.paper.publishedDate,
      categories: data.paper.categories || [],
    },
    analysis: {
      abstract_zh: data.analysis.abstract_zh,
      researchGoal: data.analysis.researchGoal,
      researchBackground: data.analysis.researchBackground,
      methodology: data.analysis.methodology,
      methodologySteps: data.analysis.methodologySteps,
      innovationPoints: data.analysis.contributions || data.analysis.innovationPoints || [],
      experimentResults: data.analysis.experimentResults,
      tableAnalysis: data.analysis.tableAnalysis,
      figureDescription: data.analysis.figureDescription,
      painPoints: data.analysis.cons || data.analysis.painPoints || [],
      scores: {
        novelty: data.analysis.scores?.innovation || 7,
        methodology: data.analysis.scores?.methodology || 7,
        experiments: data.analysis.scores?.experiments || 7,
        practicality: data.analysis.scores?.practicality || 7,
        overall: Math.round(((data.analysis.scores?.innovation || 7) + (data.analysis.scores?.methodology || 7) + (data.analysis.scores?.experiments || 7) + (data.analysis.scores?.practicality || 7)) / 4),
      },
      logicChain: data.analysis.logicChain,
      ablationInsights: data.analysis.ablationInsights,
      tensorTracking: data.analysis.tensorTracking,
      challengerQuestions: data.analysis.challengerQuestions,
      suggestions: data.analysis.suggestions,
    },
    images: data.images || { images: [], pdfUrl: null }
  };
}

function PaperCard({ paper, onClick, isSelected, index }: { paper: Paper; onClick: () => void; isSelected: boolean; index: number }) {
  const statusMap = {
    pending: { label: '等待中', color: '#FF9800' },
    analyzing: { label: '分析中', color: '#2196F3' },
    completed: { label: '已完成', color: '#4CAF50' },
    failed: { label: '失败', color: '#F44336' },
  };
  const status = statusMap[paper.status];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={onClick}
      className={`list-item ${isSelected ? 'active' : ''}`}
    >
      <div className="flex items-start gap-3">
        <div className="icon-box icon-box-red flex-shrink-0">
          <FileText className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-[#333] truncate leading-snug line-clamp-2">{paper.title}</h4>
          <p className="text-xs text-[#999] truncate mt-1.5">
            {(paper.authors || []).slice(0, 2).join(', ')}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs font-medium" style={{ color: status.color }}>{status.label}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ScoreBar({ label, value, color, delay }: { label: string; value: number; color: string; delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-center gap-3"
    >
      <span className="text-sm text-[#666] w-20">{label}</span>
      <div className="flex-1 h-3 score-bar-bg rounded-full">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value * 10}%` }}
          transition={{ duration: 0.6, delay: delay + 0.2 }}
          className="h-full rounded-full"
          style={{ background: color }}
        />
      </div>
      <span className="text-sm text-[#333] font-semibold w-8 text-right">{value}</span>
    </motion.div>
  );
}

// 论文图片展示
function PaperImages({ images }: { images: PaperImages }) {
  if (!images.images || images.images.length === 0) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="card p-6"
    >
      <h3 className="text-lg font-semibold text-[#333] mb-4 flex items-center gap-2">
        <div className="icon-box icon-box-red">
          <FileImage className="w-4 h-4" />
        </div>
        论文图表与数据
      </h3>
      
      {/* PDF 链接 */}
      {images.pdfUrl && (
        <div className="mb-4 p-4 bg-gradient-to-r from-[#E63E3E]/5 to-[#8B5CF6]/5 rounded-lg border border-[#E63E3E]/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#333]">完整论文 PDF</p>
              <p className="text-xs text-[#666]">共 {images.totalPages || '多'} 页</p>
            </div>
            <a 
              href={images.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#E63E3E] text-white text-sm rounded-lg hover:bg-[#c42f2f] transition-colors"
            >
              查看 PDF
            </a>
          </div>
        </div>
      )}
      
      {/* 提取的图片 */}
      {images.images && images.images.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {images.images.slice(0, 4).map((img: any, i: number) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="rounded-lg overflow-hidden bg-[#f5f5f5]"
            >
              <img 
                src={img.url} 
                alt={img.alt || `Figure ${i+1}`}
                className="w-full h-auto"
              />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-[#f5f5f5] rounded-lg">
          <FileImage className="w-12 h-12 mx-auto mb-3 text-[#ccc]" />
          <p className="text-[#666] text-sm">
            点击上方"查看 PDF"按钮<br/>查看论文中的完整图表和数据
          </p>
        </div>
      )}
    </motion.div>
  );
}

// 详细分析面板
function AnalysisPanel({ paper, images }: { paper: Paper; images: PaperImages }) {
  if (!paper.analysis) return null;
  const { analysis } = paper;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {/* 标题区域 */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8">
        <h2 className="text-xl font-bold text-[#333] mb-3 line-clamp-2">{paper.title}</h2>
        <p className="text-[#666] mb-3">{(paper.authors || []).join(', ')}</p>
        <div className="flex items-center gap-4 text-sm text-[#999]">
          <span>{paper.publishedDate}</span>
          {paper.categories?.map(cat => (
            <span key={cat} className="tag">{cat}</span>
          ))}
          {images.pdfUrl && (
            <a 
              href={images.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#E63E3E] hover:underline flex items-center gap-1"
            >
              查看 PDF →
            </a>
          )}
        </div>
      </motion.div>

      {/* 中文摘要 */}
      {analysis.abstract_zh && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-4 flex items-center gap-2">
            <div className="icon-box icon-box-purple"><FileText className="w-4 h-4" /></div>
            中文摘要
          </h3>
          <p className="text-[#666] leading-relaxed text-justify">{analysis.abstract_zh}</p>
        </motion.div>
      )}

      {/* 论文图片 */}
      <PaperImages images={images} />

      {/* 评分 */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card p-6">
        <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
          <div className="icon-box icon-box-red"><Target className="w-4 h-4" /></div>
          综合评分
        </h3>
        <div className="space-y-4">
          <ScoreBar label="创新性" value={analysis.scores.novelty} color="#E63E3E" delay={0.3} />
          <ScoreBar label="方法论" value={analysis.scores.methodology} color="#8B5CF6" delay={0.35} />
          <ScoreBar label="实验" value={analysis.scores.experiments} color="#3B82F6" delay={0.4} />
          <ScoreBar label="实用性" value={analysis.scores.practicality} color="#10B981" delay={0.45} />
          <div className="pt-4 border-t border-[#eee] mt-4">
            <ScoreBar label="总体评分" value={analysis.scores.overall} color="linear-gradient(90deg, #E63E3E, #8B5CF6)" delay={0.5} />
          </div>
        </div>
      </motion.div>

      {/* 研究背景 */}
      {analysis.researchBackground && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-4 flex items-center gap-2">
            <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.05))', color: '#3B82F6' }}><BookOpen className="w-4 h-4" /></div>
            研究背景
          </h3>
          <p className="text-[#666] leading-relaxed text-justify">{analysis.researchBackground}</p>
        </motion.div>
      )}

      {/* 逻辑链条 */}
      {analysis.logicChain && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
            <div className="icon-box icon-box-purple"><GitBranch className="w-4 h-4" /></div>
            逻辑链条
          </h3>
          <div className="space-y-4">
            {[
              { label: '背景', content: analysis.logicChain.background, color: '#3B82F6' },
              { label: '挑战', content: analysis.logicChain.challenge, color: '#F44336' },
              { label: '方法', content: analysis.logicChain.method, color: '#8B5CF6' },
              { label: '效果', content: analysis.logicChain.expectedEffect, color: '#10B981' },
            ].map((step, i) => (
              <motion.div 
                key={step.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-start gap-4 p-4 rounded-lg"
                style={{ background: `${step.color}08` }}
              >
                <div className="px-3 py-1 rounded-lg text-xs font-medium text-white flex-shrink-0" style={{ background: step.color }}>{step.label}</div>
                <p className="text-[#666] leading-relaxed">{step.content}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 核心创新点 */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card p-6">
        <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
          <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(255, 152, 0, 0.1), rgba(255, 152, 0, 0.05))', color: '#FF9800' }}><Lightbulb className="w-4 h-4" /></div>
          核心创新点
        </h3>
        <ul className="space-y-3">
          {(analysis.innovationPoints || []).map((point, i) => (
            <motion.li 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
              className="flex items-start gap-3 p-4 bg-[#fafafa] rounded-lg"
            >
              <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[#E63E3E] to-[#FF9800] flex items-center justify-center text-xs text-white flex-shrink-0 font-bold">{i + 1}</span>
              <span className="text-[#666] leading-relaxed">{point}</span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* 方法论 */}
      {analysis.methodology && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-4 flex items-center gap-2">
            <div className="icon-box icon-box-purple"><Beaker className="w-4 h-4" /></div>
            方法论详解
          </h3>
          <p className="text-[#666] leading-relaxed text-justify mb-4">{analysis.methodology}</p>
          {analysis.methodologySteps && (analysis.methodologySteps || []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {analysis.methodologySteps.map((step, i) => (
                <span key={i} className="px-4 py-2 bg-[#f5f5f5] rounded-full text-sm text-[#666]">
                  {i + 1}. {step}
                </span>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* 实验结果 */}
      {analysis.experimentResults && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-4 flex items-center gap-2">
            <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))', color: '#10B981' }}><TrendingUp className="w-4 h-4" /></div>
            实验结果
          </h3>
          <p className="text-[#666] leading-relaxed text-justify">{analysis.experimentResults}</p>
        </motion.div>
      )}

      {/* 消融实验 */}
      {analysis.ablationInsights && (analysis.ablationInsights || []).length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
            <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))', color: '#10B981' }}><FlaskConical className="w-4 h-4" /></div>
            消融实验洞察
          </h3>
          <div className="space-y-3">
            {analysis.ablationInsights.map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 + i * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-lg bg-[#f8f9fa]"
              >
                <span className="text-sm font-semibold text-[#333] px-3 py-1 bg-white rounded border border-[#eee]">{item.component}</span>
                <span className="text-sm text-[#666]">→ {item.conclusion}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 表格分析 */}
      {analysis.tableAnalysis && (analysis.tableAnalysis || []).length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
            <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(139, 92, 246, 0.05))', color: '#8B5CF6' }}><FileImage className="w-4 h-4" /></div>
            表格数据分析
          </h3>
          <div className="space-y-4">
            {analysis.tableAnalysis.map((table, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 + i * 0.1 }}
                className="p-4 rounded-lg bg-[#f8f9fa]"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-semibold text-[#333]">{table.table}</span>
                  <span className="text-xs text-[#999]">{table.page}</span>
                </div>
                <p className="text-sm text-[#666]">{table.analysis}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* 痛点 */}
      {(analysis.painPoints || []).length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
            <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(244, 67, 54, 0.1), rgba(244, 67, 54, 0.05))', color: '#F44336' }}><AlertTriangle className="w-4 h-4" /></div>
            局限性
          </h3>
          <ul className="space-y-3">
            {(analysis.painPoints || []).map((point, i) => (
              <motion.li 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.0 + i * 0.1 }}
                className="flex items-start gap-3 text-[#666]"
              >
                <span className="w-2 h-2 rounded-full bg-[#F44336] mt-2 flex-shrink-0" />{point}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* 批判性挑战 */}
      {analysis.challengerQuestions && (analysis.challengerQuestions || []).length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.0 }} className="card p-6">
          <h3 className="text-lg font-semibold text-[#333] mb-5 flex items-center gap-2">
            <div className="icon-box" style={{ background: 'linear-gradient(135deg, rgba(230, 62, 62, 0.1), rgba(230, 62, 62, 0.05))', color: '#E63E3E' }}><MessageCircle className="w-4 h-4" /></div>
            批判性思考
          </h3>
          <div className="space-y-3">
            {analysis.challengerQuestions.map((q, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.1 + i * 0.1 }}
                className="flex items-start gap-3 p-4 rounded-lg border-l-4 border-[#E63E3E] bg-[#fff5f5]"
              >
                <AlertTriangle className="w-4 h-4 text-[#E63E3E] flex-shrink-0 mt-0.5" />
                <p className="text-[#666] leading-relaxed">{q}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

function exportReport(paper: Paper, images: PaperImages) {
  if (!paper.analysis) return;
  const { analysis } = paper;
  const report = `# ${paper.title}

## 基本信息
- **作者**: ${(paper.authors || []).join(', ')}
- **发表日期**: ${paper.publishedDate || 'N/A'}
- **链接**: ${paper.url || 'N/A'}
- **分类**: ${paper.categories?.join(', ') || 'N/A'}

${analysis.abstract_zh ? `## 中文摘要\n${analysis.abstract_zh}` : ''}

## 综合评分
- 创新性: ${analysis.scores.novelty}/10
- 方法论: ${analysis.scores.methodology}/10
- 实验: ${analysis.scores.experiments}/10
- 实用性: ${analysis.scores.practicality}/10
- **总体: ${analysis.scores.overall}/10**

${analysis.researchBackground ? `## 研究背景\n${analysis.researchBackground}` : ''}

${analysis.logicChain ? `## 逻辑链条
- 背景: ${analysis.logicChain.background}
- 挑战: ${analysis.logicChain.challenge}
- 方法: ${analysis.logicChain.method}
- 预期效果: ${analysis.logicChain.expectedEffect}` : ''}

## 核心创新点
${(analysis.innovationPoints || []).map((p, i) => `${i + 1}. ${p}`).join('\n')}

${analysis.methodology ? `## 方法论\n${analysis.methodology}` : ''}

${analysis.experimentResults ? `## 实验结果\n${analysis.experimentResults}` : ''}

${analysis.ablationInsights?.length ? `## 消融实验\n${analysis.ablationInsights.map(i => `- ${i.component}: ${i.conclusion}`).join('\n')}` : ''}

## 局限性
${(analysis.painPoints || []).map(p => `- ${p}`).join('\n')}

${analysis.challengerQuestions?.length ? `## 批判性思考\n${analysis.challengerQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n')}` : ''}

---
Generated by ScholarFlow (智研流)`;

  const blob = new Blob([report], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${paper.title?.slice(0, 30) || 'paper'}-analysis.md`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ScholarFlow() {
  const [url, setUrl] = useState('');
  const [papers, setPapers] = useState<Paper[]>([]);
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [paperImages, setPaperImages] = useState<PaperImages>({ images: [], pdfUrl: null });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (selectedPaper) {
      const updated = papers.find(p => p.id === selectedPaper.id);
      if (updated) setSelectedPaper(updated);
    }
  }, [papers]);

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const newPaper: Paper = { 
      id: Date.now().toString(), 
      title: `分析中: ${file.name}...`, 
      authors: [], 
      abstract: '', 
      url: undefined, 
      status: 'analyzing', 
      createdAt: Date.now() 
    };
    
    setPapers(prev => [newPaper, ...prev]);
    setSelectedPaper(newPaper);
    setPaperImages({ images: [], pdfUrl: null });
    setUrl('');
    setIsAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('http://localhost:3001/api/analyze-file', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) throw new Error('Upload failed');
      
      const result = await response.json();
      setPapers(prev => prev.map(p => 
        p.id === newPaper.id 
          ? { ...p, ...result.paper, analysis: result.analysis, status: 'completed' as const } 
          : p
      ));
      setPaperImages(result.images);
    } catch (error) {
      console.error(error);
      setPapers(prev => prev.map(p => 
        p.id === newPaper.id ? { ...p, status: 'failed' as const } : p
      ));
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!url.trim()) return;
    let inputUrl = url.trim().replace(/^https?:\/+/, 'https://');
    if (!inputUrl.includes('arxiv.org') && !inputUrl.includes('/')) {
      inputUrl = `arxiv.org/abs/${inputUrl}`;
    }
    if (!inputUrl.startsWith('http')) {
      inputUrl = `https://${inputUrl}`;
    }
    
    const newPaper: Paper = { id: Date.now().toString(), title: '分析中...', authors: [], abstract: '', url: inputUrl, status: 'analyzing', createdAt: Date.now() };
    setPapers(prev => [newPaper, ...prev]);
    setSelectedPaper(newPaper);
    setPaperImages({ images: [], pdfUrl: null });
    setUrl('');
    setIsAnalyzing(true);
    
    try {
      const result = await analyzePaper(inputUrl);
      setPapers(prev => prev.map(p => p.id === newPaper.id ? { ...p, ...result.paper, analysis: result.analysis, status: 'completed' as const } : p));
      setPaperImages(result.images);
    } catch (error) {
      console.error(error);
      setPapers(prev => prev.map(p => p.id === newPaper.id ? { ...p, status: 'failed' as const } : p));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDelete = (id: string) => {
    setPapers(prev => prev.filter(p => p.id !== id));
    if (selectedPaper?.id === id) { setSelectedPaper(null); setPaperImages({ images: [], pdfUrl: null }); }
  };

  const copyUrl = () => {
    if (selectedPaper?.url) { navigator.clipboard.writeText(selectedPaper.url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-black relative">
      <div className="bg-pattern" />
      <header className="bg-white border-b border-[#f0f0f0] px-6 py-4 relative shadow-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
            <motion.div whileHover={{ scale: 1.1, rotate: 5 }} className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E63E3E] to-[#ff6b6b] flex items-center justify-center shadow-lg"><Sparkles className="w-5 h-5 text-white" /></motion.div>
            <h1 className="text-xl font-bold text-[#333]">ScholarFlow</h1>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-sm text-[#999]">深度论文分析平台</motion.div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-[#333] mb-3">深度论文分析</h2>
          <p className="text-[#666] mb-6">输入论文链接，AI 将生成详细的中文摘要、研究背景、方法论和图表解读</p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex gap-3 max-w-xl mx-auto items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#999] pointer-events-none" style={{ zIndex: 1 }} />
              <input type="text" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSubmit()} placeholder="输入 arXiv ID 或链接" className="input w-full" style={{ paddingLeft: '48px' }} />
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".pdf,.docx,.md,.txt"
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary px-4 py-3 flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                上传
              </motion.div>
            </label>
            <motion.button onClick={handleSubmit} disabled={isAnalyzing || !url.trim()} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary px-6 py-3 flex items-center gap-2">
              {isAnalyzing ? <><Loader2 className="w-4 h-4 animate-spin" />分析中</> : <><Brain className="w-4 h-4" />开始分析</>}
            </motion.button>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-3">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[#333]">论文库</h3>
                <span className="text-xs text-[#999] bg-[#f5f5f5] px-2 py-1 rounded-full">{papers.length}</span>
              </div>
              <div className="space-y-2 max-h-[600px] overflow-y-auto">
                <AnimatePresence>
                  {papers.length === 0 ? (
                    <div className="text-center py-8 text-[#999] text-sm">暂无论文</div>
                  ) : (
                    papers.map((paper, index) => (<PaperCard key={paper.id} paper={paper} isSelected={selectedPaper?.id === paper.id} onClick={() => setSelectedPaper(paper)} index={index} />))
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>

          <div className="col-span-9">
            {selectedPaper ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-[#999]">共 {papers.length} 篇论文</span>
                  <div className="flex gap-2">
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={copyUrl} className="p-2 rounded-lg bg-white shadow-sm hover:bg-[#f5f5f5]">{copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-[#666]" />}</motion.button>
                    {selectedPaper.analysis && <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => exportReport(selectedPaper, paperImages)} className="p-2 rounded-lg bg-white shadow-sm hover:bg-[#f5f5f5]"><Download className="w-4 h-4 text-[#666]" /></motion.button>}
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleDelete(selectedPaper.id)} className="p-2 rounded-lg bg-white shadow-sm hover:bg-[#fee]"><Trash2 className="w-4 h-4 text-[#F44336]" /></motion.button>
                  </div>
                </div>
                {selectedPaper.status === 'analyzing' ? (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card p-16 text-center">
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }} className="w-12 h-12 mx-auto mb-4 rounded-full border-4 border-[#E63E3E] border-t-transparent" />
                    <p className="text-[#666]">AI 正在深度分析论文...</p>
                    <p className="text-[#999] text-sm mt-2">提取摘要、背景、方法论和图表</p>
                  </motion.div>
                ) : selectedPaper.analysis ? (
                  <AnalysisPanel paper={selectedPaper} images={paperImages} />
                ) : selectedPaper.status === 'failed' ? (
                  <div className="card p-8 text-center text-[#F44336]">分析失败</div>
                ) : null}
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-16 text-center">
                <Brain className="w-16 h-16 mx-auto mb-4 text-[#e0e0e0]" />
                <p className="text-[#999]">选择一篇论文查看分析结果</p>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
