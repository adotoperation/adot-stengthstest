import React, { useState, useEffect } from "react";
import {
  ChevronRight,
  BarChart2,
  User,
  BookOpen,
  Activity,
  RotateCcw,
  Share2,
  ClipboardList,
  Building,
  Mail,
  Hash,
  Cloud,
  Loader2,
  Target,
  Users,
  Zap,
} from "lucide-react";

/**
 * ─────────────────────────────────────────────────────────────
 * [중요] 구글 앱스 스크립트 웹 앱 URL
 * ─────────────────────────────────────────────────────────────
 */
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzTH8BS0hWWzTrO7GrGrSD-Iqj3wFyyJQo-4Wqn-K6_qkzB8QkqudKj0e3iOv_isoMi/exec";

declare global {
  interface Window {
    tailwind: any;
  }
}

const App = () => {
  const [currentStep, setCurrentStep] = useState<string>("welcome");
  const [userInfo, setUserInfo] = useState({ branch: "", name: "", crmId: "", email: "", consent: false });
  const [answers, setAnswers] = useState<Record<number, { type: string; value: string }>>({});
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [saveStatus, setSaveStatus] = useState<string>("idle");
  const [shuffledQuestions, setShuffledQuestions] = useState<any[]>([]);

  // Tailwind CSS 로드
  useEffect(() => {
    const existingScript = document.querySelector(
      'script[src="https://cdn.tailwindcss.com"]'
    );
    if (!existingScript) {
      window.tailwind = {
        config: {
          theme: {
            extend: {
              colors: {
                indigo: { 50: "#f0f3ff", 100: "#e0e7ff", 500: "#00043a", 600: "#00043a" }
              }
            }
          }
        }
      };
      const script = document.createElement("script");
      script.src = "https://cdn.tailwindcss.com";
      document.head.appendChild(script);
    }
  }, []);

  const strengthThemes: Record<string, any> = {
    Executing: { title: "실행력", desc: "아이디어를 현실로 만드는 능력", icon: <Target className="w-5 h-5" />, color: "bg-blue-600", themes: [{ name: "Achiever", desc: "성취욕" }, { name: "Arranger", desc: "배열" }, { name: "Belief", desc: "신념" }, { name: "Consistency", desc: "공정" }, { name: "Deliberative", desc: "신중" }, { name: "Discipline", desc: "절제" }, { name: "Focus", desc: "집중" }, { name: "Responsibility", desc: "책임" }, { name: "Restorative", desc: "복원" }] },
    Influencing: { title: "영향력", desc: "타인을 설득하여 움직이는 능력", icon: <Zap className="w-5 h-5" />, color: "bg-orange-500", themes: [{ name: "Activator", desc: "주도채" }, { name: "Command", desc: "주도" }, { name: "Communication", desc: "소통" }, { name: "Competition", desc: "경쟁" }, { name: "Maximizer", desc: "최상화" }, { name: "Self-Assurance", desc: "자기 확신" }, { name: "Significance", desc: "존존" }, { name: "Woo", desc: "사교" }] },
    Relationship: { title: "관계 구축", desc: "팀 유대감을 형성하는 능력", icon: <Users className="w-5 h-5" />, color: "bg-red-500", themes: [{ name: "Adaptability", desc: "적응" }, { name: "Connectedness", desc: "연결" }, { name: "Developer", desc: "상성" }, { name: "Empathy", desc: "공감" }, { name: "Harmony", desc: "화합" }, { name: "Includer", desc: "포용" }, { name: "Individualization", desc: "개별화" }, { name: "Positivity", desc: "긍정" }, { name: "Relator", desc: "절친" }] },
    Strategic: { title: "전략적 사고", desc: "정보 분석 및 미래 설계 능력", icon: <BarChart2 className="w-5 h-5" />, color: "bg-green-600", themes: [{ name: "Analytical", desc: "분석" }, { name: "Context", desc: "회고" }, { name: "Futuristic", desc: "미래" }, { name: "Ideation", desc: "착상" }, { name: "Input", desc: "수집" }, { name: "Intellection", desc: "지적 사고" }, { name: "Learner", desc: "배움" }, { name: "Strategic", desc: "전략" }] }
  };

  const rawQuestions = [
    // 실행력 (Executing) - 15문항
    { type: "Executing", text: "나는 한 번 시작한 일은 끝까지 완수해야만 직성이 풀린다." },
    { type: "Executing", text: "나는 업무를 진행할 때 체계적인 계획과 리스트를 만드는 것을 좋아한다." },
    { type: "Executing", text: "나는 고장 나거나 잘못된 것을 바로잡을 때 에너지를 얻는다." },
    { type: "Executing", text: "나는 효율적인 진행을 위해 여러 자원과 일정을 조율하는 데 능숙하다." },
    { type: "Executing", text: "나는 명확한 규칙과 지침이 있을 때 가장 안정적으로 일한다." },
    { type: "Executing", text: "나는 바쁘게 움직이며 생산적인 하루를 보냈을 때 가장 큰 만족을 느낀다." },
    { type: "Executing", text: "나는 중요한 결정을 내리기 전에 모든 위험 요소와 변수를 신중히 검토한다." },
    { type: "Executing", text: "나는 내가 맡은 일에 대해서는 어떤 변명이 있더라도 끝까지 책임진다." },
    { type: "Executing", text: "나는 목표를 달성하기 위해 현재의 유혹을 뿌리치고 집중하는 힘이 있다." },
    { type: "Executing", text: "나는 일의 결과뿐만 아니라 그 과정이 원칙에 어긋나지 않는 것을 중시한다." },
    { type: "Executing", text: "나는 업무 마감 기한을 엄수하는 것을 최우선으로 생각한다." },
    { type: "Executing", text: "나는 복잡한 일을 작은 단계로 나누어 처리하는 데 능숙하다." },
    { type: "Executing", text: "나는 주변 환경이 깨끗하게 정리되어 있을 때 집중력이 올라간다." },
    { type: "Executing", text: "나는 한 번 정해진 루틴을 꾸준히 실천하는 힘이 있다." },
    { type: "Executing", text: "나는 업무의 품질을 높이기 위해 끝까지 세부 사항을 점검한다." },

    // 영향력 (Influencing) - 15문항
    { type: "Influencing", text: "나는 사람들이 망설이고 있을 때 먼저 행동으로 옮기라고 독려하는 편이다." },
    { type: "Influencing", text: "나는 내 의견을 명확하게 전달하여 다른 사람들의 생각을 바꾸는 것을 즐긴다." },
    { type: "Influencing", text: "나는 낯선 사람들에게 먼저 다가가 대화를 시작하는 것이 어렵지 않다." },
    { type: "Influencing", text: "나는 다수의 사람들 앞에서 발표하거나 주목을 받는 상황을 즐기는 편이다." },
    { type: "Influencing", text: "나는 평균적인 성과보다 최고의 성과를 내기 위해 끊임없이 개선을 시도한다." },
    { type: "Influencing", text: "나는 다른 사람과의 경쟁에서 이겼을 때 가장 강력한 동기부여를 받는다." },
    { type: "Influencing", text: "나는 나의 가치와 영향력이 세상에 널리 알려지기를 원한다." },
    { type: "Influencing", text: "나는 어떤 상황에서도 나 자신의 판단과 능력을 굳게 믿는다." },
    { type: "Influencing", text: "나는 사람들을 내가 원하는 방향으로 이끌어가는 카리스마가 있다는 소리를 듣는다." },
    { type: "Influencing", text: "나는 아이디어를 파는 영업이나 홍보 활동에 자신감이 있다." },
    { type: "Influencing", text: "나는 다른 사람들에게 영감을 주고 열정을 전파하는 것을 좋아한다." },
    { type: "Influencing", text: "나는 협상 상황에서 내가 원하는 결과를 이끌어내는 자신감이 있다." },
    { type: "Influencing", text: "나는 새로운 모임에서 분위기를 주도하고 대화를 이끄는 편이다." },
    { type: "Influencing", text: "나는 나의 전문성을 인정받고 사람들에게 영향력을 행사하고 싶다." },
    { type: "Influencing", text: "나는 어려운 상황에서도 팀원들을 독려하여 끝까지 목표를 완수하게 만든다." },

    // 관계 구축 (Relationship) - 15문항
    { type: "Relationship", text: "나는 상대방의 표정이나 말투만 봐도 그 사람의 기분을 금방 알아챈다." },
    { type: "Relationship", text: "나는 갈등이 생겼을 때 중재하고 화합을 이끌어내는 역할을 자처한다." },
    { type: "Relationship", text: "나는 동료나 학생의 성장을 지켜보고 도와줄 때 큰 보람을 느낀다." },
    { type: "Relationship", text: "나는 예상치 못한 변화가 닥쳐도 당황하지 않고 상황에 유연하게 적응한다." },
    { type: "Relationship", text: "나는 한 사람 한 사람이 가진 고유한 개성과 차이점을 관찰하는 것을 좋아한다." },
    { type: "Relationship", text: "나는 주변 사람들에게 긍정적이고 밝은 에너지를 준다는 이야기를 자주 듣는다." },
    { type: "Relationship", text: "나는 소수라도 깊고 신뢰할 수 있는 관계를 유지하는 것을 선호한다." },
    { type: "Relationship", text: "나는 모든 사람은 평등하며 팀에 꼭 필요한 존재라고 믿는다." },
    { type: "Relationship", text: "나는 세상의 모든 일과 사람들은 보이지 않는 끈으로 연결되어 있다고 생각한다." },
    { type: "Relationship", text: "나는 사람들이 소외받지 않도록 먼저 손을 내밀어 챙기는 편이다." },
    { type: "Relationship", text: "나는 팀원들 사이의 미묘한 감정 변화를 빠르게 눈치채고 배려한다." },
    { type: "Relationship", text: "나는 처음 만나는 사람과도 금방 공통점을 찾아 유대감을 형성한다." },
    { type: "Relationship", text: "나는 다른 사람의 이야기를 중간에 끊지 않고 끝까지 경청하는 편이다." },
    { type: "Relationship", text: "나는 팀의 화합을 위해 내 고집을 꺾고 양보할 준비가 되어 있다." },
    { type: "Relationship", text: "나는 동료들이 나에게 개인적인 고민을 털어놓을 때 진심으로 조언한다." },

    // 전략적 사고 (Strategic) - 15문항
    { type: "Strategic", text: "나는 복잡한 문제를 해결하기 위해 데이터를 분석하고 원인을 파악하는 것을 즐긴다." },
    { type: "Strategic", text: "나는 새로운 정보나 지식을 수집하고 정리하여 보관하는 습관이 있다." },
    { type: "Strategic", text: "나는 현재의 문제를 해결하기 위해 과거의 사례나 역사를 참고하는 편이다." },
    { type: "Strategic", text: "나는 5년, 10년 뒤의 미래 모습과 가능성을 상상하며 계획 세우기를 즐긴다." },
    { type: "Strategic", text: "나는 평소에 깊이 생각하기 위해 혼자만의 사색 시간을 갖는 편이다." },
    { type: "Strategic", text: "나는 새로운 것을 배우는 과정 자체에서 순수한 즐거움을 느낀다." },
    { type: "Strategic", text: "나는 사소한 것들 사이에서도 연관성을 발견하고 새로운 아이디어를 떠올린다." },
    { type: "Strategic", text: "나는 목표에 도달하기 위한 여러 경로 중 최적의 지름길을 빠르게 찾아낸다." },
    { type: "Strategic", text: "나는 어떤 주장을 할 때 논리적인 근거와 뒷받침하는 사실이 매우 중요하다." },
    { type: "Strategic", text: "나는 지적인 토론을 통해 내 생각을 정립하고 확장하는 것을 좋아한다." },
    { type: "Strategic", text: "나는 방대한 정보를 분석하여 핵심적인 통찰을 얻는 능력이 있다." },
    { type: "Strategic", text: "나는 변화하는 시장 트렌드나 미래의 변화를 예측하는 데 관심이 많다." },
    { type: "Strategic", text: "나는 문제가 발생했을 때 여러 가지 대안(Plan B)을 즉각적으로 떠올린다." },
    { type: "Strategic", text: "나는 추상적인 아이디어를 구체적인 실행 계획으로 바꾸는 것을 즐긴다." },
    { type: "Strategic", text: "나는 매일 일정한 시간을 할애하여 독서나 학습 등 지적인 자극을 얻는다." },
  ];

  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const handleStart = () => setCurrentStep("info");

  const handleInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep("consent");
  };

  const handleConsentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInfo.consent) {
      alert("동의가 필요합니다.");
      return;
    }
    setShuffledQuestions(shuffleArray(rawQuestions));
    setAnswers({});
    setCurrentQuestionIndex(0);
    setCurrentStep("test");
  };

  const handleAnswer = (val: string) => {
    const question = shuffledQuestions[currentQuestionIndex];
    setAnswers({ ...answers, [currentQuestionIndex]: { type: question.type, value: val } });
    if (currentQuestionIndex < shuffledQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      setCurrentStep("result");
    }
  };

  const calculateResult = () => {
    const scores: Record<string, number> = { Executing: 0, Influencing: 0, Relationship: 0, Strategic: 0 };
    Object.values(answers).forEach((a) => { if (a.value === "Y") scores[a.type] += 1; });
    const dominant = Object.keys(scores).reduce((a, b) => (scores[a] >= scores[b] ? a : b));
    return { dominant, scores };
  };

  const saveToSheet = async () => {
    const { dominant, scores } = calculateResult();
    const p = new URLSearchParams();
    p.append("timestamp", new Date().toLocaleString());
    p.append("branch", userInfo.branch);
    p.append("name", userInfo.name);
    p.append("crmId", userInfo.crmId);
    p.append("email", userInfo.email);
    p.append("dominant", dominant);
    p.append("Executing", String(scores.Executing));
    p.append("Influencing", String(scores.Influencing));
    p.append("Relationship", String(scores.Relationship));
    p.append("Strategic", String(scores.Strategic));
    p.append("consent", "동의함");
    try {
      await fetch(GOOGLE_SCRIPT_URL, { method: "POST", body: p, mode: "no-cors" });
      setSaveStatus("success");
    } catch (err) {
      console.error(err);
      setSaveStatus("error");
    }
  };

  useEffect(() => {
    if (currentStep === "result" && saveStatus === "idle") {
      setSaveStatus("saving");
      saveToSheet();
    }
  }, [currentStep, saveStatus]);

  const ResultView = () => {
    const { dominant, scores } = calculateResult();
    const info = strengthThemes[dominant];
    return (
      <div className="space-y-4 animate-fadeIn pb-10">
        <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-indigo-100 flex flex-col items-center text-center print:border print:shadow-none">
          <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center text-white mb-4 shadow-lg print:bg-white print:text-indigo-600 print:border">{info.icon}</div>
          <h2 className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">나의 주력 영역</h2>
          <h3 className="text-xl font-bold text-gray-900">{info.title}</h3>
          <p className="text-[11px] text-gray-500 mt-2">{info.desc}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm print:shadow-none print:border-gray-200">
          <h3 className="text-sm font-bold mb-4 flex items-center text-gray-800"><Activity className="w-4 h-4 mr-2 text-indigo-600" /> 도메인 프로필 (15점 만점)</h3>
          {Object.keys(strengthThemes).map(k => (
            <div key={k} className="mb-3">
              <div className="flex justify-between text-[11px] mb-1 font-medium">
                <span className={dominant === k ? "text-indigo-600 font-bold" : "text-gray-600"}>{strengthThemes[k].title}</span>
                <span className="text-gray-400">{scores[k]} / 15</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden print:border print:border-gray-100">
                <div className={`h-full ${k === dominant ? "bg-indigo-600" : "bg-gray-300"}`} style={{ width: `${(scores[k] / 15) * 100}%` }}></div>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm print:shadow-none print:border-gray-200">
          <h3 className="text-sm font-bold mb-4 flex items-center text-gray-800"><ClipboardList className="w-4 h-4 mr-2 text-indigo-600" /> 세부 재능 카탈로그</h3>
          <div className="grid grid-cols-1 gap-2">
            {info.themes.map((t: { name: string; desc: string }, i: number) => (
              <div key={i} className="p-2.5 bg-gray-50 rounded-xl border border-gray-100 print:bg-white print:border-gray-200">
                <h4 className="font-bold text-[11px] text-indigo-900 mb-0.5">{t.name}</h4>
                <p className="text-[10px] text-gray-600 leading-tight">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="print:hidden flex gap-3 mt-6">
          <button onClick={() => window.print()} className="flex-1 bg-gray-100 py-4 rounded-xl text-sm font-bold flex items-center justify-center hover:bg-gray-200 transition text-gray-700 shadow-sm"><Share2 className="w-4 h-4 mr-2" /> 결과 저장</button>
          <button onClick={() => window.location.reload()} className="flex-1 bg-indigo-600 text-white py-4 rounded-xl text-sm font-bold flex items-center justify-center hover:bg-indigo-700 transition shadow-lg"><RotateCcw className="w-4 h-4 mr-2" /> 처음으로</button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center print:bg-white">
      <div className="w-full max-w-md bg-white min-h-screen shadow-xl flex flex-col print:shadow-none print:w-full print:max-w-none">
        <header className="bg-indigo-600 text-white p-6 pt-10 print:bg-white print:text-black print:p-4 print:border-b-2 print:border-indigo-600">
          <h1 className="text-xl font-bold tracking-tight">강사 강점 진단 (60문항)</h1>
          <p className="text-xs opacity-80 mt-1">CliftonStrengths 34 Talent Themes</p>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          {currentStep === "welcome" && (
            <div className="h-full flex flex-col justify-center items-center text-center space-y-10 animate-fadeIn">
              <div className="bg-indigo-50 p-7 rounded-full shadow-inner"><Target className="w-14 h-14 text-indigo-600" /></div>
              <div className="space-y-4">
                <h2 className="text-2xl font-bold text-gray-900 leading-tight">나의 고유한 재능을<br />발견하는 시간</h2>
                <p className="text-sm text-gray-500 leading-relaxed max-w-[240px]">랜덤하게 제공되는 60가지 문항을 통해<br />숨겨진 역량을 정밀하게 측정합니다.</p>
              </div>
              <button onClick={handleStart} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center text-lg hover:bg-indigo-700 transition transform hover:-translate-y-1">시작하기 <ChevronRight className="ml-2 w-5 h-5" /></button>
            </div>
          )}
          {currentStep === "info" && (
            <div className="h-full flex flex-col justify-center animate-fadeIn">
              <div className="text-center mb-10">
                <div className="inline-flex p-3 bg-indigo-50 rounded-2xl mb-4"><User className="w-6 h-6 text-indigo-600" /></div>
                <h2 className="text-2xl font-bold text-gray-900">기본 정보 입력</h2>
                <p className="text-sm text-gray-500 mt-1">결과 저장을 위한 필수 정보입니다.</p>
              </div>
              <form onSubmit={handleInfoSubmit} className="space-y-6">
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center text-indigo-600 ml-1">
                      <Building className="w-4 h-4 mr-1.5" />
                      <span className="text-[11px] font-bold uppercase tracking-wider">지점명</span>
                    </div>
                    <input type="text" required placeholder="예: 성수지점" className="w-full p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-gray-50/50" value={userInfo.branch} onChange={e => setUserInfo({ ...userInfo, branch: e.target.value })} />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center text-indigo-600 ml-1">
                      <User className="w-4 h-4 mr-1.5" />
                      <span className="text-[11px] font-bold uppercase tracking-wider">성함</span>
                    </div>
                    <input type="text" required placeholder="성함을 입력하세요" className="w-full p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-gray-50/50" value={userInfo.name} onChange={e => setUserInfo({ ...userInfo, name: e.target.value })} />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center text-indigo-600 ml-1">
                      <Hash className="w-4 h-4 mr-1.5" />
                      <span className="text-[11px] font-bold uppercase tracking-wider">CRM ID</span>
                    </div>
                    <input type="text" required placeholder="CRM 아이디를 입력하세요" className="w-full p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-gray-50/50" value={userInfo.crmId} onChange={e => setUserInfo({ ...userInfo, crmId: e.target.value })} />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center text-indigo-600 ml-1">
                      <Mail className="w-4 h-4 mr-1.5" />
                      <span className="text-[11px] font-bold uppercase tracking-wider">이메일 주소</span>
                    </div>
                    <input type="email" required placeholder="example@adot.com" className="w-full p-4 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-gray-50/50" value={userInfo.email} onChange={e => setUserInfo({ ...userInfo, email: e.target.value })} />
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg mt-8 shadow-lg hover:bg-indigo-700 transition">다음 단계</button>
              </form>
            </div>
          )}
          {currentStep === "consent" && (
            <div className="h-full flex flex-col justify-center animate-fadeIn">
              <div className="text-center mb-8">
                <div className="inline-flex p-3 bg-indigo-50 rounded-2xl mb-4"><BookOpen className="w-6 h-6 text-indigo-600" /></div>
                <h2 className="text-2xl font-bold text-gray-900">약관 동의</h2>
              </div>
              <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 mb-8 text-[11px] text-gray-600 leading-relaxed shadow-inner">
                <h3 className="font-bold text-gray-800 mb-3 text-xs">개인정보 수집 및 결과 저장 안내</h3>
                <p>1. 목적: 강사별 강점 기반 교육 및 조직 매칭</p>
                <p>2. 항목: 지점, 강사명, ID, 이메일, 진단 데이터</p>
                <p>3. 보유: 서비스 이용 종료 시까지 안전하게 보관</p>
              </div>
              <label className="flex items-center p-5 border border-gray-200 rounded-2xl mb-8 cursor-pointer hover:bg-indigo-50 group transition">
                <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 mr-4 cursor-pointer" checked={userInfo.consent} onChange={e => setUserInfo({ ...userInfo, consent: e.target.checked })} />
                <span className="text-sm font-semibold text-gray-700 group-hover:text-indigo-700 transition">위의 내용에 동의합니다</span>
              </label>
              <button onClick={handleConsentSubmit} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-xl shadow-xl hover:bg-indigo-700 transition">진단 시작</button>
            </div>
          )}

          {currentStep === "test" && (
            <div className="flex flex-col h-full animate-fadeIn pt-4">
              <div className="mb-10">
                <div className="flex justify-between text-[11px] font-bold text-indigo-600 mb-2">
                  <span>정밀 진단 진행 중</span>
                  <span>{currentQuestionIndex + 1} / 60</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                  <div className="h-full bg-indigo-600 transition-all duration-300 ease-out rounded-full" style={{ width: `${((currentQuestionIndex + 1) / 60) * 100}%` }}></div>
                </div>
              </div>
              <div className="flex-1 flex flex-col justify-start pt-12">
                <h3 className="text-xl font-bold text-center mb-16 leading-snug px-2 text-gray-900">{shuffledQuestions[currentQuestionIndex].text}</h3>
                <div className="space-y-4">
                  <button onClick={() => handleAnswer("Y")} className="w-full py-5 border-2 border-indigo-100 rounded-2xl bg-indigo-50 text-indigo-700 font-bold text-xl hover:bg-indigo-100 transition transform active:scale-95 shadow-sm">그렇다</button>
                  <button onClick={() => handleAnswer("N")} className="w-full py-5 border-2 border-gray-100 rounded-2xl text-gray-500 font-medium text-xl hover:bg-gray-50 transition transform active:scale-95">아니다</button>
                </div>
              </div>
            </div>
          )}

          {currentStep === "result" && <ResultView />}
        </main>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
        ::-webkit-scrollbar { width: 0px; background: transparent; }
        @media print {
          @page { size: A4; margin: 2mm; }
          body { background: white !important; margin: 0 !important; padding: 0 !important; }
          .min-h-screen { min-height: auto !important; height: auto !important; display: block !important; }
          .max-w-md { max-width: none !important; width: 100% !important; border: none !important; box-shadow: none !important; margin: 0 auto !important; }
          .shadow-xl, .shadow-lg, .shadow-md, .shadow-sm { box-shadow: none !important; }
          .print\:hidden, .pt-4, button { display: none !important; }
          header { border-bottom: 2px solid #00043a !important; margin-bottom: 2mm !important; padding: 2mm !important; }
          main { padding: 0 3mm !important; zoom: 65%; transform-origin: top center; }
          .rounded-2xl { border: 1px solid #eee !important; padding: 8px !important; margin-bottom: 3px !important; }
          .p-8, .p-6, .p-4 { padding: 8px !important; }
          .mb-10, .mb-8, .mb-6, .mb-4 { margin-bottom: 3px !important; }
          .space-y-6 > * + * { margin-top: 3px !important; }
          .space-y-4 > * + * { margin-top: 2px !important; }
          .space-y-3 > * + * { margin-top: 1px !important; }
          h2 { font-size: 1.2rem !important; margin-bottom: 2px !important; }
          h3 { font-size: 1rem !important; margin-bottom: 4px !important; }
          p, span { font-size: 0.7rem !important; line-height: 1.2 !important; }
        }
      `}</style>
    </div>
  );
};

export default App;
