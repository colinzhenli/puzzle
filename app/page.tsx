"use client";

import { useState } from "react";

const steps = [
  {
    number: "01",
    kicker: "固定规范",
    title: "从左下角选择第一条外边",
    copy: "枚举“哪一块拼片的哪一条边”落在矩形底边起点。把这条边对齐到 +x 方向后，这块拼片的旋转和平移就被唯一确定。",
    note: "一个边—边对齐，直接确定一个刚体变换。",
  },
  {
    number: "02",
    kicker: "沿外框搜索",
    title: "依次接出完整底边",
    copy: "DFS 只枚举下一条共线、同向、首尾相接的拼片外边。每加入一条边，就把对应拼片放入全局坐标系，并立刻做越界与重叠检查。",
    note: "底边累计长度就是候选宽度 W。",
  },
  {
    number: "03",
    kicker: "面积锁高",
    title: "宽度一旦确定，高度不再枚举",
    copy: "所有拼片总面积 A 是常数。底边到达第一个直角转弯时得到 W，于是矩形高度由 H = A / W 唯一确定。",
    note: "面积约束把二维尺寸搜索降成一维边界搜索。",
  },
  {
    number: "04",
    kicker: "闭合边环",
    title: "继续走完右、上、左三条边",
    copy: "方向严格按 +x、+y、−x、−y 变化，且只允许在拼片边的端点转 90°。题设保证每片至少贡献一条外边，因此边环走完时，所有拼片的位置都已确定。",
    note: "不需要再猜内部缝怎样一一配对。",
  },
  {
    number: "05",
    kicker: "严格验收",
    title: "用集合关系确认真正完成拼接",
    copy: "最后验证所有拼片都在矩形内、任意两片内部不重叠、拼片并集与目标矩形完全相等。三个条件同时成立，才返回答案。",
    note: "边界闭合只是候选；精确并集校验才是证书。",
  },
];

function PieceDefs({ prefix }: { prefix: string }) {
  return (
    <defs>
      <linearGradient id={`${prefix}-a`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ff9a62" />
        <stop offset="1" stopColor="#ef5d52" />
      </linearGradient>
      <linearGradient id={`${prefix}-b`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffcf6f" />
        <stop offset="1" stopColor="#f29d49" />
      </linearGradient>
      <linearGradient id={`${prefix}-c`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5ed6c2" />
        <stop offset="1" stopColor="#27a9a2" />
      </linearGradient>
      <linearGradient id={`${prefix}-d`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#91a8ff" />
        <stop offset="1" stopColor="#6874db" />
      </linearGradient>
      <linearGradient id={`${prefix}-e`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#d59cf5" />
        <stop offset="1" stopColor="#9b62d1" />
      </linearGradient>
      <filter id={`${prefix}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="12" stdDeviation="12" floodColor="#14253e" floodOpacity=".18" />
      </filter>
      <filter id={`${prefix}-glow`} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <pattern id={`${prefix}-grain`} width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="3" r="1.1" fill="#fff" opacity=".22" />
        <circle cx="13" cy="10" r=".8" fill="#fff" opacity=".14" />
      </pattern>
      <marker id={`${prefix}-arrow`} markerWidth="12" markerHeight="12" refX="9" refY="5" orient="auto">
        <path d="M0,0 L10,5 L0,10 Z" fill="#15344a" />
      </marker>
      <marker id={`${prefix}-arrowMint`} markerWidth="12" markerHeight="12" refX="9" refY="5" orient="auto">
        <path d="M0,0 L10,5 L0,10 Z" fill="#62e2c5" />
      </marker>
    </defs>
  );
}

function PuzzlePieces({ prefix, muted = false }: { prefix: string; muted?: boolean }) {
  const pieceClass = muted ? "puzzle-piece muted" : "puzzle-piece";
  return (
    <g className="puzzle-assembly">
      <g filter={`url(#${prefix}-shadow)`}>
        <path className={pieceClass} d="M110 100H360L420 310L110 260Z" fill={`url(#${prefix}-a)`} />
        <path className={pieceClass} d="M360 100H730V250L420 310Z" fill={`url(#${prefix}-b)`} />
        <path className={pieceClass} d="M730 250V500H510L420 310Z" fill={`url(#${prefix}-c)`} />
        <path className={pieceClass} d="M510 500H260L420 310Z" fill={`url(#${prefix}-d)`} />
        <path className={pieceClass} d="M260 500H110V260L420 310Z" fill={`url(#${prefix}-e)`} />
      </g>
      {[
        "M110 100H360L420 310L110 260Z",
        "M360 100H730V250L420 310Z",
        "M730 250V500H510L420 310Z",
        "M510 500H260L420 310Z",
        "M260 500H110V260L420 310Z",
      ].map((d) => (
        <path key={d} d={d} fill={`url(#${prefix}-grain)`} pointerEvents="none" />
      ))}
      <g className="piece-labels" aria-hidden="true">
        <text x="240" y="205">A</text>
        <text x="545" y="202">B</text>
        <text x="595" y="382">C</text>
        <text x="395" y="445">D</text>
        <text x="218" y="370">E</text>
      </g>
    </g>
  );
}

function HeroDiagram() {
  return (
    <svg className="hero-svg" viewBox="0 0 840 620" role="img" aria-labelledby="hero-title hero-desc">
      <title id="hero-title">五块不规则拼片拼成矩形</title>
      <desc id="hero-desc">五块颜色不同的多边形共同组成矩形，外框边按顺时针方向高亮。</desc>
      <PieceDefs prefix="hero" />
      <rect x="58" y="45" width="724" height="522" rx="38" fill="#f4f1e8" opacity=".58" />
      <path d="M86 75H754V535H86Z" fill="none" stroke="#d9d4c8" strokeWidth="2" strokeDasharray="7 9" />
      <PuzzlePieces prefix="hero" />
      <g className="hero-boundary" fill="none" stroke="#15344a" strokeWidth="8" strokeLinecap="round">
        <path d="M110 500H714" markerEnd="url(#hero-arrow)" />
        <path d="M730 482V118" markerEnd="url(#hero-arrow)" />
        <path d="M712 100H128" markerEnd="url(#hero-arrow)" />
        <path d="M110 118V482" markerEnd="url(#hero-arrow)" />
      </g>
      <g className="hero-corners">
        <circle cx="110" cy="500" r="13" />
        <circle cx="730" cy="500" r="13" />
        <circle cx="730" cy="100" r="13" />
        <circle cx="110" cy="100" r="13" />
      </g>
      <g className="hero-callout">
        <path d="M72 502H35V458" />
        <rect x="18" y="394" width="188" height="60" rx="16" />
        <text x="38" y="420">规范化起点</text>
        <text x="38" y="441" className="small">左下角 · 沿 +x 出发</text>
      </g>
      <g className="hero-tag">
        <rect x="584" y="52" width="170" height="38" rx="19" />
        <circle cx="607" cy="71" r="6" />
        <text x="622" y="77">一条有序外边环</text>
      </g>
    </svg>
  );
}

function JunctionDiagram() {
  return (
    <svg viewBox="0 0 900 390" className="wide-svg" role="img" aria-labelledby="junction-title junction-desc">
      <title id="junction-title">长边对多条短边形成 T 形接缝</title>
      <desc id="junction-desc">一条长边可以同时与两条短边贴合，因此只寻找整边一一匹配会漏掉正确拼法。</desc>
      <defs>
        <linearGradient id="j-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffbd78" />
          <stop offset="1" stopColor="#f47459" />
        </linearGradient>
        <linearGradient id="j-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#83dfce" />
          <stop offset="1" stopColor="#2eaba5" />
        </linearGradient>
        <linearGradient id="j-right" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b5a2f4" />
          <stop offset="1" stopColor="#766bd9" />
        </linearGradient>
        <filter id="j-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#16344b" floodOpacity=".14" />
        </filter>
        <marker id="j-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="#1a4358" />
        </marker>
      </defs>
      <rect x="32" y="30" width="836" height="328" rx="28" fill="#f8f5ed" stroke="#e2ddd0" />
      <g filter="url(#j-shadow)">
        <path d="M180 85H710L660 205H235Z" fill="url(#j-top)" stroke="#fff" strokeWidth="5" />
        <path d="M235 205H445V315H150Z" fill="url(#j-left)" stroke="#fff" strokeWidth="5" />
        <path d="M445 205H660L750 315H445Z" fill="url(#j-right)" stroke="#fff" strokeWidth="5" />
      </g>
      <path d="M235 205H660" stroke="#e9434f" strokeWidth="8" strokeLinecap="round" />
      <circle cx="445" cy="205" r="11" fill="#fff" stroke="#e9434f" strokeWidth="5" />
      <path d="M445 172V112" stroke="#1a4358" strokeWidth="2.5" markerEnd="url(#j-arrow)" />
      <g className="svg-note">
        <rect x="352" y="55" width="190" height="54" rx="14" />
        <text x="447" y="78">T 形接点</text>
        <text x="447" y="98" className="small">长边 = 短边 1 + 短边 2</text>
      </g>
      <g className="bracket" fill="none" stroke="#1a4358" strokeWidth="2.5">
        <path d="M242 232V246H437V232" />
        <path d="M453 232V246H653V232" />
      </g>
      <text x="340" y="273" className="length-label">ℓ₁</text>
      <text x="553" y="273" className="length-label">ℓ₂</text>
      <g className="warning-mark">
        <circle cx="804" cy="80" r="28" />
        <path d="M794 70L814 90M814 70L794 90" />
      </g>
      <text x="804" y="123" className="warning-text">不是整边一一配对</text>
    </svg>
  );
}

function StageDiagram({ step }: { step: number }) {
  const completed = (n: number) => step >= n;
  return (
    <svg viewBox="0 0 900 640" className="stage-svg" role="img" aria-labelledby="stage-title stage-desc">
      <title id="stage-title">外框 DFS 的五步过程</title>
      <desc id="stage-desc">随着步骤推进，矩形底边、尺寸公式、四边环路和最终验证依次出现。</desc>
      <PieceDefs prefix="stage" />
      <rect x="45" y="38" width="810" height="550" rx="34" fill="#eef3ef" />
      <rect x="76" y="68" width="748" height="490" rx="24" fill="#fbfaf5" stroke="#d7ded7" strokeWidth="2" />
      <g transform="translate(35 24) scale(.95)">
        <PuzzlePieces prefix="stage" muted={!completed(1)} />
      </g>

      <g className={`stage-start ${completed(0) ? "visible" : ""}`}>
        <circle cx="139.5" cy="499" r="22" fill="#fff" stroke="#e44f55" strokeWidth="5" />
        <circle cx="139.5" cy="499" r="7" fill="#e44f55" />
        <path d="M139 538V581H267" fill="none" stroke="#173e54" strokeWidth="3" />
        <rect x="268" y="555" width="190" height="52" rx="16" fill="#173e54" />
        <text x="363" y="578" fill="#fff" textAnchor="middle" fontWeight="750">选择起点边 e₀</text>
        <text x="363" y="596" fill="#bfe7dc" textAnchor="middle" fontSize="14">对齐到 +x 方向</text>
      </g>

      <g className={`stage-bottom ${completed(1) ? "visible" : ""}`}>
        <path d="M140 499H710" stroke="#ff735f" strokeWidth="12" strokeLinecap="round" />
        <path d="M156 528V544H694V528" fill="none" stroke="#173e54" strokeWidth="3" />
        <rect x="342" y="530" width="166" height="42" rx="20" fill="#fff" stroke="#ccd9d4" />
        <text x="425" y="557" textAnchor="middle" fontWeight="800" fill="#173e54">候选宽度 W</text>
      </g>

      <g className={`stage-area ${completed(2) ? "visible" : ""}`}>
        <rect x="590" y="86" width="212" height="106" rx="20" fill="#173e54" />
        <text x="696" y="118" textAnchor="middle" fill="#bfe7dc" fontSize="15" fontWeight="700">总面积不变</text>
        <text x="696" y="153" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="820">H = A / W</text>
        <text x="696" y="177" textAnchor="middle" fill="#aebfca" fontSize="13">高度被唯一锁定</text>
        <path d="M757 212V482" stroke="#173e54" strokeWidth="3" />
        <path d="M747 224L757 208L767 224M747 470L757 486L767 470" fill="none" stroke="#173e54" strokeWidth="3" />
        <text x="782" y="355" fill="#173e54" fontSize="20" fontWeight="800">H</text>
      </g>

      <g className={`stage-loop ${completed(3) ? "visible" : ""}`} fill="none" stroke="#173e54" strokeWidth="8" strokeLinecap="round">
        <path d="M140 499H696" markerEnd="url(#stage-arrow)" />
        <path d="M729 483V135" markerEnd="url(#stage-arrow)" />
        <path d="M710 119H158" markerEnd="url(#stage-arrow)" />
        <path d="M139 137V477" markerEnd="url(#stage-arrow)" />
      </g>
      <g className={`stage-directions ${completed(3) ? "visible" : ""}`}>
        <text x="425" y="96">−x</text>
        <text x="425" y="535">+x</text>
        <text x="104" y="312">−y</text>
        <text x="748" y="312">+y</text>
      </g>

      <g className={`stage-valid ${completed(4) ? "visible" : ""}`}>
        <rect x="82" y="66" width="744" height="494" rx="24" fill="#dff8ed" opacity=".22" stroke="#29a87f" strokeWidth="4" />
        <g transform="translate(577 454)">
          <circle cx="70" cy="53" r="48" fill="#fff" stroke="#29a87f" strokeWidth="5" filter="url(#stage-shadow)" />
          <path d="M46 53L62 69L94 36" fill="none" stroke="#29a87f" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <g className="validation-chips">
          <g transform="translate(103 83)"><rect width="138" height="36" rx="18" /><text x="69" y="24">全部在框内</text></g>
          <g transform="translate(250 83)"><rect width="138" height="36" rx="18" /><text x="69" y="24">内部不重叠</text></g>
          <g transform="translate(397 83)"><rect width="178" height="36" rx="18" /><text x="89" y="24">并集 = 目标矩形</text></g>
        </g>
      </g>
    </svg>
  );
}

function SearchTreeDiagram() {
  return (
    <svg viewBox="0 0 1000 520" className="tree-svg" role="img" aria-labelledby="tree-title tree-desc">
      <title id="tree-title">深度优先搜索与安全剪枝</title>
      <desc id="tree-desc">搜索树中一条绿色路径通向可行解，其他分支分别因重叠、越界、尺寸超限和位姿冲突而被安全剪除。</desc>
      <defs>
        <filter id="tree-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#173e54" floodOpacity=".12" />
        </filter>
        <linearGradient id="tree-good" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#62dfbc" />
          <stop offset="1" stopColor="#25a77f" />
        </linearGradient>
      </defs>
      <rect x="22" y="25" width="956" height="465" rx="32" fill="#f8f5ed" />
      <g className="tree-lines" fill="none" strokeLinecap="round">
        <path className="good" d="M108 255C185 255 185 150 270 150S355 255 445 255S530 145 620 145S710 252 800 252" />
        <path d="M108 255C190 255 188 370 270 370" />
        <path d="M270 150C355 150 352 75 440 75" />
        <path d="M445 255C530 255 528 365 615 365" />
        <path d="M620 145C710 145 708 68 800 68" />
        <path d="M620 145C710 145 708 160 800 160" />
      </g>
      <g filter="url(#tree-shadow)" className="tree-nodes">
        <g transform="translate(108 255)">
          <circle r="48" fill="#173e54" />
          <text y="-4" fill="#bfe7dc">起点</text>
          <text y="20" fill="#fff" className="node-strong">e₀</text>
        </g>
        <g transform="translate(270 150)">
          <circle r="40" fill="#fff" stroke="#2db18b" strokeWidth="5" />
          <text y="7" className="node-strong">+ e₁</text>
        </g>
        <g transform="translate(445 255)">
          <circle r="40" fill="#fff" stroke="#2db18b" strokeWidth="5" />
          <text y="7" className="node-strong">+ e₂</text>
        </g>
        <g transform="translate(620 145)">
          <circle r="40" fill="#fff" stroke="#2db18b" strokeWidth="5" />
          <text y="7" className="node-strong">+ e₃</text>
        </g>
        <g transform="translate(800 252)">
          <circle r="53" fill="url(#tree-good)" />
          <path d="M777 252L793 268L826 230" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        </g>
      </g>
      <g className="pruned-nodes">
        <g transform="translate(270 370)">
          <circle r="34" />
          <path d="M257 357L283 383M283 357L257 383" />
          <text y="59">正面积重叠</text>
        </g>
        <g transform="translate(440 75)">
          <circle r="34" />
          <path d="M427 62L453 88M453 62L427 88" />
          <text y="-48">越出固定半平面</text>
        </g>
        <g transform="translate(615 365)">
          <circle r="34" />
          <path d="M602 352L628 378M628 352L602 378" />
          <text y="59">边长超过 W / H</text>
        </g>
        <g transform="translate(800 68)">
          <circle r="30" />
          <path d="M789 57L811 79M811 57L789 79" />
          <text x="58" y="6">重复使用边</text>
        </g>
        <g transform="translate(800 160)">
          <circle r="30" />
          <path d="M789 149L811 171M811 149L789 171" />
          <text x="58" y="6">位姿推导冲突</text>
        </g>
      </g>
      <g className="tree-legend">
        <path d="M70 451H120" className="good" />
        <text x="132" y="457">可能属于真解：继续深入</text>
        <path d="M402 451H452" />
        <text x="464" y="457">数学上不可能：立即剪枝</text>
      </g>
    </svg>
  );
}

const code = `search(prefix, usedPieces, poses):
  if 外框已闭合:
      return exactValidate(poses)

  for edge in 所有能接到当前端点的未用外边:
      pose ← align(edge, 当前边界方向)

      if overlap(pose, poses): continue
      if outsideKnownHalfPlanes(pose): continue
      if sideLengthExceedsTarget(prefix): continue
      if poseConflicts(edge.piece, pose): continue

      if 底边刚结束:
          W ← bottomLength(prefix)
          H ← totalArea / W
          if (W, H) 不满足尺寸范围: continue

      if search(prefix + edge, …): return solution

  return failure`;

export default function Home() {
  const [step, setStep] = useState(0);

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="返回顶部">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>PUZZLE / MATH</span>
        </a>
        <nav aria-label="页面导航">
          <a href="#idea">核心观察</a>
          <a href="#walkthrough">算法演示</a>
          <a href="#guarantee">完备性</a>
        </nav>
        <span className="mode-chip"><i /> 精确几何模式</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow">QUESTION 2 · MATHEMATICAL SOLVER</div>
          <h1>沿着外框走，<br />把拼图<em>完整</em>找出来。</h1>
          <p className="hero-lead">
            一个利用题设特殊条件的完备算法：每块拼片至少有一条边位于目标矩形外边，
            因而真正的答案一定对应一条包含全部拼片的有序外边环。
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#walkthrough">看 5 步演示 <span>↓</span></a>
            <div className="guarantee-mini">
              <strong>只要</strong>
              <span>枚举完整 + 剪枝可靠<br />DFS 就不会漏掉可行解</span>
            </div>
          </div>
        </div>
        <div className="hero-art">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <HeroDiagram />
        </div>
      </section>

      <section className="assumption-strip" aria-label="算法假设">
        <span>算法前提</span>
        <p>精确多边形坐标</p><i />
        <p>只允许平移与旋转</p><i />
        <p>目标是无缝无重叠的矩形</p><i />
        <p>每片至少一条完整边在外框上</p>
      </section>

      <section className="section challenge" id="idea">
        <div className="section-heading two-col">
          <div>
            <span className="section-no">01 / 为什么换思路</span>
            <h2>内部接缝，不一定是<br />“整条边对整条边”</h2>
          </div>
          <div className="section-intro">
            <p>
              如果普通 DFS 只寻找“等长整边配对”，遇到一条长边同时贴住两条短边时，
              正确答案会被直接漏掉。
            </p>
            <div className="insight-pill">外框不会有 T 形接缝，因此更适合作为搜索主线</div>
          </div>
        </div>
        <div className="diagram-card junction-card">
          <JunctionDiagram />
          <div className="diagram-caption">
            <span>易漏解的内部结构</span>
            <p>红线是同一条长边，却由下方两条短边共同覆盖。</p>
          </div>
        </div>
      </section>

      <section className="section core-observation">
        <div className="observation-card">
          <div className="observation-number">∮</div>
          <div>
            <span className="section-no">核心观察</span>
            <h2>把答案看成一条绕矩形一周的边环。</h2>
          </div>
          <p>
            从左下角沿 <b>+x</b> 出发，方向只会依次变为
            <b> +y → −x → −y</b>。每选中一条外边，
            它所属拼片的全局位姿就被确定。
          </p>
        </div>
      </section>

      <section className="section walkthrough" id="walkthrough">
        <div className="section-heading">
          <span className="section-no">02 / 可交互算法演示</span>
          <h2>外框 DFS，五步确定所有拼片</h2>
          <p>点击步骤，观察搜索信息如何从一条起始边扩展成完整的几何证书。</p>
        </div>

        <div className="walkthrough-shell">
          <div className="step-rail" role="tablist" aria-label="算法步骤">
            {steps.map((item, index) => (
              <button
                type="button"
                role="tab"
                aria-selected={step === index}
                className={step === index ? "active" : step > index ? "done" : ""}
                onClick={() => setStep(index)}
                key={item.number}
              >
                <span>{item.number}</span>
                <div>
                  <small>{item.kicker}</small>
                  <strong>{item.title}</strong>
                </div>
              </button>
            ))}
          </div>
          <div className="stage-panel">
            <StageDiagram step={step} />
            <div className="stage-copy" aria-live="polite">
              <div className="stage-copy-top">
                <span>{steps[step].number}</span>
                <small>{steps[step].kicker}</small>
              </div>
              <h3>{steps[step].title}</h3>
              <p>{steps[step].copy}</p>
              <div className="stage-note"><i />{steps[step].note}</div>
              <div className="stage-controls">
                <button type="button" onClick={() => setStep((step + 4) % 5)} aria-label="上一步">←</button>
                <span>{step + 1} / 5</span>
                <button type="button" onClick={() => setStep((step + 1) % 5)} aria-label="下一步">→</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section pruning">
        <div className="section-heading two-col">
          <div>
            <span className="section-no">03 / DFS 怎样变快</span>
            <h2>剪掉“不可能”，<br />保留“不确定”</h2>
          </div>
          <p className="section-intro">
            关键不在于剪枝越多越好，而在于每次剪枝都能证明：
            当前前缀不可能扩展成任何合法矩形。
          </p>
        </div>
        <div className="diagram-card tree-card">
          <SearchTreeDiagram />
        </div>
        <div className="prune-grid">
          <article className="safe-card">
            <div className="card-icon check">✓</div>
            <div>
              <span>可靠剪枝 · 可以保证完备</span>
              <h3>被剪掉的分支，数学上必无解</h3>
              <ul>
                <li>已放拼片出现正面积重叠</li>
                <li>拼片越过已经确定的矩形半平面</li>
                <li>某一边累计长度超过 W 或 H</li>
                <li>同一拼片被推导出互相冲突的位姿</li>
                <li>总面积与候选尺寸或题目范围矛盾</li>
              </ul>
            </div>
          </article>
          <article className="unsafe-card">
            <div className="card-icon cross">×</div>
            <div>
              <span>启发式剪枝 · 可能漏解</span>
              <h3>速度更快，但不能再承诺一定找到</h3>
              <ul>
                <li>每条边只保留评分最高的 Top-K 候选</li>
                <li>贪心地只尝试“当前看起来最好”的拼片</li>
                <li>因为局部轮廓“不像矩形”就提前删除</li>
                <li>设定硬性搜索节点数或超时上限</li>
                <li>使用小于输入误差的过紧数值容差</li>
              </ul>
            </div>
          </article>
        </div>
      </section>

      <section className="section guarantee" id="guarantee">
        <div className="section-heading">
          <span className="section-no">04 / 为什么一定能找到</span>
          <h2>完备性的四步逻辑</h2>
        </div>
        <div className="proof-flow">
          {[
            ["真解一定有外框边环", "把任意正确拼法平移、旋转到“左下角从 +x 出发”的规范位置。"],
            ["正确边环一定在枚举中", "候选生成器遍历每块拼片、每条边及其可行朝向，不遗漏下一条外边。"],
            ["真解前缀不会被可靠剪枝", "正确拼法没有越界、重叠、长度超限或位姿冲突，所以每个前缀都能存活。"],
            ["闭环后严格验证通过", "所有拼片都已被定姿，且其并集恰好等于候选矩形，算法返回可行解。"],
          ].map(([title, text], index) => (
            <article key={title}>
              <div className="proof-index">{index + 1}</div>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
              {index < 3 && <span className="proof-arrow" aria-hidden="true">→</span>}
            </article>
          ))}
        </div>
        <div className="theorem">
          <span>结论</span>
          <p>
            <b>有限搜索空间</b> + <b>完整候选生成</b> + <b>可靠剪枝</b> + <b>无超时截断</b>
            <strong> ⇒ 有解必能找到；无解最终会穷尽并报告失败。</strong>
          </p>
        </div>
      </section>

      <section className="section validator">
        <div className="section-heading two-col">
          <div>
            <span className="section-no">05 / 最终几何证书</span>
            <h2>闭合不等于完成，<br />还要检查三个集合条件</h2>
          </div>
          <div className="formula-stack">
            <div><span>框内</span><code>T(Pᵢ) ⊆ R</code></div>
            <div><span>不重叠</span><code>int T(Pᵢ) ∩ int T(Pⱼ) = ∅</code></div>
            <div><span>无空洞</span><code>area((⋃ T(Pᵢ)) △ R) = 0</code></div>
          </div>
        </div>
        <div className="code-card">
          <div className="code-topbar">
            <span><i /><i /><i /></span>
            <strong>boundary_dfs.pseudo</strong>
            <em>核心伪代码</em>
          </div>
          <pre><code>{code}</code></pre>
        </div>
      </section>

      <section className="takeaway">
        <span className="section-no">一句话记住</span>
        <h2>不是“猜内部怎么贴”，而是“枚举外框怎么走”。</h2>
        <p>
          题设把每块拼片都暴露在矩形边界上，所以边界顺序足以确定全部位姿；
          DFS 负责不漏分支，可靠剪枝负责让它尽可能快。
        </p>
        <a href="#top">回到开头 ↑</a>
      </section>

      <footer>
        <span>RECTANGULAR PUZZLE · EXACT SOLVER</span>
        <p>面向 E 题第 2 问的数学算法示意</p>
      </footer>
    </main>
  );
}
