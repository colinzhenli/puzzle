"use client";

import { useState } from "react";

const algorithmSteps = [
  {
    no: "01",
    title: "预处理",
    body: "计算所有拼片总面积 A；记录每条有向边的长度、方向、所属拼片及其内侧。预先建立边长索引和候选变换表。",
    formula: "A = 所有拼片面积之和",
  },
  {
    no: "02",
    title: "选择起始边并定姿",
    body: "枚举拼片的一条有向边 e₀，把起点放到矩形左下角 (0,0)，方向对齐 +x，拼片内部朝上。一次边对齐唯一确定整块拼片的旋转和平移。",
    formula: "",
  },
  {
    no: "03",
    title: "扩展底边",
    body: "当前端点为 c，枚举下一条有向边 e。将 e 的起点放到 c，并沿 +x 对齐；随后放入整块拼片并执行剪枝。底边累计长度记为 s。",
    formula: "",
  },
  {
    no: "04",
    title: "枚举第一次转弯",
    body: "每到一条外边的端点，DFS 都尝试“继续走底边”或“在此转向 +y”。若转弯，则当前累计长度成为 W，并由总面积计算 H。",
    formula: "W = 底边累计长度，H = A / W",
  },
  {
    no: "05",
    title: "走完其余三边",
    body: "矩形尺寸确定后，右边必须累计到 H，顶边必须累计到 W，左边必须累计到 H。小于目标就继续，大于目标立即回溯，恰好等于目标时强制转弯。",
    formula: "右边走 H，顶边走 W，左边走 H",
  },
  {
    no: "06",
    title: "严格验收",
    body: "全部拼片获得位姿后，检查所有拼片位于矩形内、任意两片内部不重叠。由于矩形面积等于拼片总面积，这两项成立即不存在正面积空洞。",
    formula: "",
  },
];

const pruningRows = [
  ["生成候选边", "当前外框边被重复使用", "拒绝该候选"],
  ["推导拼片位姿", "同一拼片已有位姿，且新推导的变换与原位姿不一致", "拒绝该候选"],
  ["放入整块拼片", "新拼片与已放拼片产生正面积重叠", "回溯"],
  ["放入整块拼片", "新拼片越过当前已知的矩形内侧半平面", "回溯"],
  ["沿已定长的边前进", "累计长度超过该边目标长度 W 或 H", "回溯"],
  ["底边尝试转弯", "W、H 不在题目给定范围，或已有拼片越过新确定的右边界", "回溯"],
  ["填充剩余边长", "剩余候选边长度不可能组合出尚缺长度", "回溯"],
  ["外框闭合", "存在未定姿拼片，或最终集合校验不成立", "回溯"],
];

const optimizations = [
  {
    no: "A",
    title: "先枚举候选 W",
    body: "底边长度一定是若干外边长度之和。用子集和动态规划只保留尺寸范围内的候选 W，再计算 H=A/W，可减少大量无意义的转弯分支。",
  },
  {
    no: "B",
    title: "最少候选优先",
    body: "矩形尺寸确定后，不必机械地顺时针搜索。选择候选拼片位姿最少的未覆盖边界区间先填充，降低搜索树分支数。",
  },
  {
    no: "C",
    title: "边长可达性 DP",
    body: "为每条矩形边维护剩余长度。若未使用边的长度集合无法组合出该值，立即回溯，不必等到真正超长。",
  },
  {
    no: "D",
    title: "两级碰撞检测",
    body: "先用包围盒或空间索引排除明显不相交的拼片，再对少量候选执行精确多边形相交计算。",
  },
  {
    no: "E",
    title: "兼容关系预计算",
    body: "预先计算有向边与四个矩形方向的对齐变换、角点可行性及边长分组，搜索时直接查表。",
  },
  {
    no: "F",
    title: "记忆化与对称消除",
    body: "缓存等价的“已用边集合 + 边界覆盖状态 + 已定尺寸”；对相同拼片固定编号顺序，并统一 W≥H，避免重复搜索。",
  },
];

function BoundaryWalkDiagram() {
  return (
    <svg viewBox="0 0 860 560" role="img" aria-labelledby="walk-title walk-desc">
      <title id="walk-title">外框定姿 DFS 的边界行走过程</title>
      <desc id="walk-desc">拼片外边从左下角开始沿底边排列，在一个边端点尝试转向右边，宽度确定后由面积得到高度。</desc>
      <defs>
        <filter id="piece-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#17384b" floodOpacity=".13" />
        </filter>
        <marker id="arrow-blue" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="#17384b" />
        </marker>
        <marker id="arrow-orange" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="#ed684f" />
        </marker>
      </defs>

      <rect x="74" y="52" width="696" height="434" rx="18" fill="#fff" stroke="#d8e0e3" strokeWidth="2" />
      <path d="M124 436H720V104H124Z" fill="#f8faf9" stroke="#bfcbd0" strokeWidth="2" strokeDasharray="8 8" />

      <g filter="url(#piece-shadow)">
        <path d="M124 436H278L340 290L124 320Z" fill="#e9866f" stroke="#fff" strokeWidth="5" />
        <path d="M278 436H470L430 270L340 290Z" fill="#e5b659" stroke="#fff" strokeWidth="5" />
        <path d="M470 436H720V315L430 270Z" fill="#55bca8" stroke="#fff" strokeWidth="5" />
        <path d="M720 315V104H520L430 270Z" fill="#7088d7" stroke="#fff" strokeWidth="5" />
        <path d="M520 104H124V320L340 290L430 270Z" fill="#a983cc" stroke="#fff" strokeWidth="5" />
      </g>

      <g className="piece-letters">
        <text x="217" y="365">P₁</text>
        <text x="372" y="382">P₂</text>
        <text x="578" y="357">P₃</text>
        <text x="588" y="208">P₄</text>
        <text x="294" y="196">P₅</text>
      </g>

      <g fill="none" stroke="#ed684f" strokeWidth="9" strokeLinecap="round">
        <path d="M124 436H270" />
        <path d="M286 436H462" />
        <path d="M478 436H707" markerEnd="url(#arrow-orange)" />
      </g>
      <path d="M720 420V124" fill="none" stroke="#17384b" strokeWidth="8" strokeLinecap="round" markerEnd="url(#arrow-blue)" />

      <g className="edge-lengths">
        <path d="M124 470V484H278V470M278 470V484H470V470M470 470V484H720V470" />
        <text x="201" y="512">ℓ₁</text>
        <text x="374" y="512">ℓ₂</text>
        <text x="595" y="512">ℓ₃</text>
        <text x="374" y="543">s = ℓ₁ + ℓ₂ + ℓ₃ = W</text>
      </g>

      <g className="start-label">
        <circle cx="124" cy="436" r="10" />
        <path d="M124 420V390H63" />
        <rect x="18" y="344" width="151" height="45" rx="10" />
        <text x="93" y="372">起点 (0,0)</text>
      </g>

      <g className="turn-label">
        <circle cx="720" cy="436" r="12" />
        <path d="M734 436H805V390" />
        <rect x="660" y="345" width="176" height="45" rx="10" />
        <text x="748" y="373">枚举：在此转弯</text>
      </g>

      <g className="height-label">
        <path d="M755 104H780V436H755" />
        <rect x="650" y="62" width="186" height="34" rx="8" />
        <text x="743" y="84">H = A / W</text>
      </g>
    </svg>
  );
}

function SearchTreeDiagram() {
  return (
    <svg viewBox="0 0 900 300" role="img" aria-labelledby="tree-title tree-desc">
      <title id="tree-title">继续或转弯形成的 DFS 搜索树</title>
      <desc id="tree-desc">底边每到一个边端点就尝试继续和转弯，错误尺寸或几何冲突被剪除，正确分支继续搜索。</desc>
      <defs>
        <marker id="tree-arrow" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto">
          <path d="M0 0L9 4.5L0 9Z" fill="#9cabb1" />
        </marker>
      </defs>
      <g className="tree-paths" fill="none" stroke="#aebbc0" strokeWidth="3">
        <path d="M80 150H195" markerEnd="url(#tree-arrow)" />
        <path d="M235 150C315 150 315 72 390 72" markerEnd="url(#tree-arrow)" />
        <path d="M235 150C315 150 315 228 390 228" markerEnd="url(#tree-arrow)" />
        <path d="M430 72H595" markerEnd="url(#tree-arrow)" />
        <path d="M635 72H795" markerEnd="url(#tree-arrow)" />
        <path d="M430 228H595" markerEnd="url(#tree-arrow)" />
      </g>
      <g className="tree-main">
        <g transform="translate(60 150)"><circle r="30" /><text y="5">e₀</text></g>
        <g transform="translate(215 150)"><circle r="30" /><text y="5">e₁</text></g>
        <g transform="translate(410 72)"><circle r="30" /><text y="5">继续</text></g>
        <g transform="translate(615 72)"><circle r="30" /><text y="5">e₂</text></g>
        <g transform="translate(815 72)"><circle r="34" className="success" /><text y="5" className="success-text">继续</text></g>
        <g transform="translate(410 228)"><circle r="30" /><text y="5">转弯</text></g>
      </g>
      <g className="tree-pruned">
        <g transform="translate(615 228)">
          <circle r="30" />
          <path d="M603 216L627 240M627 216L603 240" />
          <text x="48" y="-6">W=s，H=A/W</text>
          <text x="48" y="14">尺寸或越界失败</text>
        </g>
      </g>
      <g className="tree-branch-labels">
        <text x="298" y="94">沿 +x</text>
        <text x="298" y="218">转向 +y</text>
      </g>
    </svg>
  );
}

function InteractiveStage({ step }: { step: number }) {
  const visible = (minimum: number) => step >= minimum ? "visible" : "";
  const piece = (minimum: number) => step >= minimum ? "shown" : "muted";

  return (
    <svg viewBox="0 0 900 640" role="img" aria-labelledby="interactive-title interactive-desc">
      <title id="interactive-title">可交互的外框 DFS 演示</title>
      <desc id="interactive-desc">从面积预处理、第一块拼片定姿、底边扩展、第一次转弯，到走完外框并完成校验。</desc>
      <defs>
        <filter id="interactive-shadow" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#17384b" floodOpacity=".14" />
        </filter>
        <marker id="interactive-blue-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="#18384a" />
        </marker>
        <marker id="interactive-orange-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto">
          <path d="M0 0L10 5L0 10Z" fill="#e8674f" />
        </marker>
      </defs>

      <rect x="43" y="40" width="814" height="548" rx="24" fill="#f5f7f6" stroke="#dbe2e5" strokeWidth="2" />
      <rect x="91" y="91" width="718" height="430" rx="14" fill="#fff" stroke="#cbd6da" strokeWidth="2" strokeDasharray="8 8" />

      <g filter="url(#interactive-shadow)">
        <path className={`stage-piece ${piece(1)}`} data-min="1" d="M126 486H280L340 322L126 342Z" fill="#e9866f" stroke="#fff" strokeWidth="5" />
        <path className={`stage-piece ${piece(2)}`} data-min="2" d="M280 486H474L430 300L340 322Z" fill="#e5b659" stroke="#fff" strokeWidth="5" />
        <path className={`stage-piece ${piece(2)}`} data-min="2" d="M474 486H774V330L430 300Z" fill="#55bca8" stroke="#fff" strokeWidth="5" />
        <path className={`stage-piece ${piece(4)}`} data-min="4" d="M774 330V126H540L430 300Z" fill="#7088d7" stroke="#fff" strokeWidth="5" />
        <path className={`stage-piece ${piece(4)}`} data-min="4" d="M540 126H126V342L340 322L430 300Z" fill="#a983cc" stroke="#fff" strokeWidth="5" />
      </g>

      <g className={`stage-layer ${visible(0)}`} data-min="0">
        <rect x="302" y="52" width="296" height="66" rx="14" fill="#18384a" />
        <text x="450" y="78" fill="#b8ddd4" textAnchor="middle" fontSize="12" fontWeight="800">预处理总面积</text>
        <text x="450" y="103" fill="#fff" textAnchor="middle" fontSize="20" fontWeight="850">A = 所有拼片面积之和</text>
      </g>

      <g className={`stage-layer ${visible(1)}`} data-min="1">
        <circle cx="126" cy="486" r="13" fill="#fff" stroke="#e8674f" strokeWidth="5" />
        <circle cx="126" cy="486" r="4" fill="#e8674f" />
        <path d="M126 464V414H58" fill="none" stroke="#18384a" strokeWidth="2.5" />
        <rect x="19" y="369" width="156" height="45" rx="10" fill="#fff" stroke="#dbe2e5" />
        <text x="97" y="397" fill="#18384a" textAnchor="middle" fontSize="12" fontWeight="800">第一条边从这里出发</text>
      </g>

      <g className={`stage-layer ${visible(2)}`} data-min="2">
        <path d="M126 486H752" fill="none" stroke="#e8674f" strokeWidth="10" strokeLinecap="round" markerEnd="url(#interactive-orange-arrow)" />
        <circle cx="774" cy="486" r="12" fill="#fff" stroke="#e8674f" strokeWidth="5" />
        <path d="M681 538H774V503" fill="none" stroke="#18384a" strokeWidth="2.5" />
        <rect x="512" y="523" width="168" height="42" rx="10" fill="#fff" stroke="#dbe2e5" />
        <text x="596" y="549" fill="#18384a" textAnchor="middle" fontSize="12" fontWeight="800">继续 +x 或在此转弯</text>
      </g>

      <g className={`stage-layer ${visible(3)}`} data-min="3">
        <path d="M126 541V557H774V541" fill="none" stroke="#18384a" strokeWidth="2.5" />
        <text x="450" y="582" fill="#18384a" textAnchor="middle" fontSize="16" fontWeight="850">W = 底边累计长度</text>
        <path d="M818 126H834V486H818" fill="none" stroke="#18384a" strokeWidth="2.5" />
        <rect x="655" y="69" width="181" height="39" rx="9" fill="#fff" stroke="#dbe2e5" />
        <text x="745" y="94" fill="#18384a" textAnchor="middle" fontSize="15" fontWeight="850">H = A / W</text>
      </g>

      <g className={`stage-layer ${visible(4)}`} data-min="4" fill="none" stroke="#18384a" strokeWidth="8" strokeLinecap="round">
        <path d="M126 486H748" markerEnd="url(#interactive-blue-arrow)" />
        <path d="M774 464V148" markerEnd="url(#interactive-blue-arrow)" />
        <path d="M748 126H152" markerEnd="url(#interactive-blue-arrow)" />
        <path d="M126 148V462" markerEnd="url(#interactive-blue-arrow)" />
      </g>

      <g className={`stage-layer ${visible(5)}`} data-min="5">
        <rect x="91" y="91" width="718" height="430" rx="14" fill="#e4f5ee" opacity=".2" stroke="#289f84" strokeWidth="4" />
        <circle cx="700" cy="424" r="52" fill="#fff" stroke="#289f84" strokeWidth="5" filter="url(#interactive-shadow)" />
        <path d="M674 424L692 442L727 400" fill="none" stroke="#289f84" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
        <g className="stage-checks">
          <g transform="translate(112 106)"><rect width="112" height="35" rx="17" /><text x="56" y="23">全部在框内</text></g>
          <g transform="translate(234 106)"><rect width="112" height="35" rx="17" /><text x="56" y="23">拼片不重叠</text></g>
          <g transform="translate(356 106)"><rect width="142" height="35" rx="17" /><text x="71" y="23">所有拼片已放置</text></g>
        </g>
      </g>
    </svg>
  );
}

const pseudoCode = `A ← 所有拼片面积之和

DFS(当前边, 当前端点, 已放拼片):
  如果四条矩形边均已闭合:
      检查全部拼片是否都在框内、互不重叠
      通过则返回答案，否则回溯

  枚举一条能接到当前端点的拼片外边:
      将这条边对齐到当前矩形边
      同时放入它所属的整块拼片

      如果边被重复使用: 跳过
      如果同一拼片的位置与之前冲突: 跳过
      如果拼片重叠或越出已知边界: 跳过
      如果当前边长度超限: 跳过
      如果剩余边长已无法补齐: 跳过

      如果当前仍在底边:
          递归尝试“继续向右”

          W ← 当前底边累计长度
          H ← A / W
          如果 W、H 合法:
              递归尝试“在此转向上方”

      否则如果当前边长度恰好达到目标:
          强制转向下一条矩形边并递归
      否则:
          沿当前方向继续递归

      撤销本次放置

  所有候选均失败时返回无解`;

export default function Home() {
  const [step, setStep] = useState(0);

  return (
    <main>
      <header className="site-header">
        <a href="#top" className="site-title">矩形拼图 · 外框定姿 DFS</a>
        <nav aria-label="页面导航">
          <a href="#algorithm">完整算法</a>
          <a href="#pruning">剪枝条件</a>
          <a href="#optimization">优化方法</a>
        </nav>
      </header>

      <section className="intro" id="top">
        <div>
          <span className="label">E 题第 2 问 · 精确几何</span>
          <h1>外框定姿 DFS</h1>
          <p>
            每次选择一条外框边，同时确定它所属整块拼片的位姿。
            底边第一次转弯确定 W，由总面积得到 H；随后走完右、上、左三边，
            在搜索过程中持续执行几何与长度剪枝。
          </p>
        </div>
        <div className="state-box">
          <span>DFS 每一步记录</span>
          <dl>
            <div><dt>方向</dt><dd>正在走底、右、上还是左边</dd></div>
            <div><dt>端点</dt><dd>下一条外框边从哪里开始</dd></div>
            <div><dt>拼片</dt><dd>已经放好的拼片位置</dd></div>
            <div><dt>尺寸</dt><dd>第一次转弯后确定 W 和 H</dd></div>
          </dl>
        </div>
      </section>

      <section className="algorithm section" id="algorithm">
        <div className="section-title">
          <span>01</span>
          <div>
            <h2>完整算法</h2>
            <p>从输入预处理到最终验收，DFS 始终操作“有向外边 + 整块拼片位姿”。</p>
          </div>
        </div>

        <div className="interactive-shell">
          <div className="interactive-rail" role="tablist" aria-label="算法步骤">
            {algorithmSteps.map((item, index) => (
              <button
                type="button"
                role="tab"
                aria-selected={step === index}
                className={step === index ? "active" : step > index ? "done" : ""}
                onClick={() => setStep(index)}
                data-body={item.body}
                data-formula={item.formula}
                key={item.no}
              >
                <span>{item.no}</span>
                <div>
                  <small>STEP {item.no}</small>
                  <strong>{item.title}</strong>
                </div>
              </button>
            ))}
          </div>
          <div className="interactive-main">
            <div className="interactive-visual">
              <InteractiveStage step={step} />
            </div>
            <div className="interactive-copy" aria-live="polite">
              <span>{algorithmSteps[step].no}</span>
              <h3>{algorithmSteps[step].title}</h3>
              <p>{algorithmSteps[step].body}</p>
              {algorithmSteps[step].formula && <div>{algorithmSteps[step].formula}</div>}
              <nav aria-label="切换算法步骤">
                <button type="button" onClick={() => setStep((step + 5) % 6)} aria-label="上一步">←</button>
                <small>{step + 1} / 6</small>
                <button type="button" onClick={() => setStep((step + 1) % 6)} aria-label="下一步">→</button>
              </nav>
            </div>
          </div>
        </div>

        <div className="code-panel">
          <div className="code-header">
            <strong>外框定姿 DFS 伪代码</strong>
            <span>完整搜索流程</span>
          </div>
          <pre><code>{pseudoCode}</code></pre>
        </div>
      </section>

      <section className="section pruning" id="pruning">
        <div className="section-title">
          <span>02</span>
          <div>
            <h2>剪枝条件</h2>
            <p>以下条件均为必要条件；剪掉这些分支不会排除正确解。</p>
          </div>
        </div>

        <div className="pruning-table">
          <div className="table-row table-head">
            <span>触发时机</span>
            <span>判定条件</span>
            <span>处理</span>
          </div>
          {pruningRows.map(([when, condition, action], index) => (
            <div className="table-row" key={condition}>
              <span><b>{String(index + 1).padStart(2, "0")}</b>{when}</span>
              <span>{condition}</span>
              <span><i />{action}</span>
            </div>
          ))}
        </div>

        <div className="validation">
          <div>
            <span>最终校验 1</span>
            <strong>全部在框内</strong>
            <p>所有拼片位于候选矩形内。</p>
          </div>
          <div>
            <span>最终校验 2</span>
            <strong>拼片不重叠</strong>
            <p>任意两块拼片内部没有正面积重叠。</p>
          </div>
          <div>
            <span>面积条件</span>
            <strong>A = W × H</strong>
            <p>框内且不重叠时，面积相等保证没有正面积空洞。</p>
          </div>
        </div>
      </section>

      <section className="section optimization" id="optimization">
        <div className="section-title">
          <span>03</span>
          <div>
            <h2>优化方法</h2>
            <p>不改变候选集合，只调整候选生成、判定顺序与重复状态处理。</p>
          </div>
        </div>

        <div className="optimization-grid">
          {optimizations.map((item) => (
            <article key={item.no}>
              <span>{item.no}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>

        <div className="implementation-order">
          <h3>推荐判定顺序</h3>
          <ol>
            <li><span>1</span>查表生成边对齐变换</li>
            <li><span>2</span>重复边与位姿一致性</li>
            <li><span>3</span>边长超限与剩余长度可达性</li>
            <li><span>4</span>包围盒快速碰撞</li>
            <li><span>5</span>精确多边形相交与半平面检查</li>
            <li><span>6</span>递归并记录等价状态</li>
          </ol>
        </div>
      </section>

      <footer>
        <span>外框定姿 DFS</span>
        <p>输入为精确多边形坐标，只允许平移与旋转。</p>
      </footer>
    </main>
  );
}
