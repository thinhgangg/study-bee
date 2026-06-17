"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpenText,
  Clock3,
  FileText,
  Filter,
  GraduationCap,
  Layers3,
  Search,
  SlidersHorizontal,
  Info,
  ListTodo,
  Sparkles,
  Flame,
  Play,
} from "lucide-react";
import { StudyBeeNavbar } from "@/components/layout/StudyBeeNavbar";
import { HoneycombPattern } from "@/components/ui/honeycomb-pattern";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getReadingPracticeList } from "@/lib/reading";
import type {
  ReadingPracticeKind,
  ReadingPracticeListItem,
} from "@/lib/reading.types";
import { supabase } from "@/lib/supabase";

type KindFilter = "all" | ReadingPracticeKind;
type PassageFilter = "all" | "1" | "2" | "3";

const DIFFICULTIES = ["all", "5", "5.5", "6", "6.5", "7", "8"];

export function ReadingListPage() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState("");
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [items, setItems] = useState<ReadingPracticeListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [kind, setKind] = useState<KindFilter>("all");
  const [passage, setPassage] = useState<PassageFilter>("all");
  const [topic, setTopic] = useState("all");
  const [difficulty, setDifficulty] = useState("all");
  const [activeTab, setActiveTab] = useState<"practice" | "roadmap">("practice");
  const [selectedGroup, setSelectedGroup] = useState<number | null>(1);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setUserEmail(data.session?.user.email ?? "");
      setLoadingAuth(false);
    }

    void loadSession();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? "");
      setLoadingAuth(false);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadItems() {
      setLoading(true);
      setError("");

      try {
        const nextItems = await getReadingPracticeList();
        if (active) setItems(nextItems);
      } catch (err: unknown) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách bài đọc.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadItems();
    return () => {
      active = false;
    };
  }, []);

  const topics = useMemo(
    () => [...new Set(items.map((item) => item.topic))].sort(),
    [items],
  );

  const filteredItems = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return items.filter((item) => {
      if (kind !== "all" && item.kind !== kind) return false;
      if (
        passage !== "all" &&
        (item.kind !== "single" || item.passageNumber !== Number(passage))
      ) {
        return false;
      }
      if (topic !== "all" && item.topic !== topic) return false;
      if (difficulty !== "all" && item.difficulty !== Number(difficulty)) {
        return false;
      }
      if (!keyword) return true;

      return (
        item.title.toLowerCase().includes(keyword) ||
        item.topic.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword)
      );
    });
  }, [difficulty, items, kind, passage, searchTerm, topic]);

  function selectKind(nextKind: KindFilter) {
    setKind(nextKind);
    if (nextKind === "full_test") setPassage("all");
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.refresh();
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FFFBEB] text-gray-900">
      <HoneycombPattern />
      <StudyBeeNavbar
        userEmail={userEmail}
        loadingAuth={loadingAuth}
        showAuthActions
        onSignOut={handleSignOut}
      />

      <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-24 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-yellow-200 bg-white px-3 py-1.5 text-xs font-bold text-yellow-700 shadow-sm">
              <BookOpenText className="h-4 w-4" />
              IELTS Reading
            </div>
            <h1 className="mt-4 font-heading text-4xl font-bold tracking-tight sm:text-5xl">
              Luyện Reading theo cách của bạn
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
              Luyện từng passage để tập trung cải thiện kỹ năng, hoặc làm full đề
              để mô phỏng bài thi IELTS Reading 60 phút.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <SummaryStat icon={FileText} value={items.filter((item) => item.kind === "single").length} label="Bài lẻ" />
            <SummaryStat icon={Layers3} value={items.filter((item) => item.kind === "full_test").length} label="Full đề" />
          </div>
        </div>

        {/* Main Tab Toggle */}
        <div className="mt-8 flex gap-6 border-b border-yellow-100/60 pb-px">
          <button
            onClick={() => setActiveTab("practice")}
            className={`group relative pb-4 text-base font-bold transition-all ${
              activeTab === "practice" ? "text-gray-900" : "text-gray-400 hover:text-gray-605"
            }`}
          >
            <span className="flex items-center gap-2">
              <BookOpenText className={`h-5 w-5 transition-transform group-hover:scale-110 ${activeTab === "practice" ? "text-yellow-600" : "text-gray-400"}`} />
              Luyện Đề & Bài Lẻ
            </span>
            {activeTab === "practice" && (
              <span className="absolute bottom-0 left-0 h-1 w-full rounded-t-full bg-gray-900" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("roadmap")}
            className={`group relative pb-4 text-base font-bold transition-all ${
              activeTab === "roadmap" ? "text-gray-900" : "text-gray-400 hover:text-gray-605"
            }`}
          >
            <span className="flex items-center gap-2">
              <GraduationCap className={`h-5 w-5 transition-transform group-hover:scale-110 ${activeTab === "roadmap" ? "text-yellow-600" : "text-gray-400"}`} />
              Lộ Trình & Cẩm Nang
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 animate-pulse">
                New
              </span>
            </span>
            {activeTab === "roadmap" && (
              <span className="absolute bottom-0 left-0 h-1 w-full rounded-t-full bg-gray-900" />
            )}
          </button>
        </div>

        {activeTab === "practice" ? (
          <>
            <div className="mt-8 rounded-3xl border border-yellow-100 bg-white p-4 shadow-sm shadow-yellow-100/70 sm:p-5">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: "all" as const, label: "Tất cả" },
                    { value: "single" as const, label: "Bài lẻ" },
                    { value: "full_test" as const, label: "Full đề" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => selectKind(option.value)}
                      className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                        kind === option.value
                          ? "bg-gray-900 text-yellow-300"
                          : "bg-gray-50 text-gray-600 hover:bg-yellow-50 hover:text-gray-900"
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(260px,1fr)_180px_180px_160px]">
                  <label className="relative block">
                    <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Tìm bài đọc hoặc chủ đề..."
                      className="h-11 w-full rounded-full border border-gray-100 bg-[#FFFBEB] pl-11 pr-4 text-sm font-medium text-gray-900 outline-none transition focus:border-yellow-300 focus:bg-white focus:ring-4 focus:ring-yellow-300/20"
                    />
                  </label>

                  <FilterSelect value={passage} onValueChange={(value) => setPassage(value as PassageFilter)} disabled={kind === "full_test"}>
                    <SelectItem value="all">Tất cả Passage</SelectItem>
                    <SelectItem value="1">Passage 1</SelectItem>
                    <SelectItem value="2">Passage 2</SelectItem>
                    <SelectItem value="3">Passage 3</SelectItem>
                  </FilterSelect>

                  <FilterSelect value={topic} onValueChange={setTopic}>
                    <SelectItem value="all">Tất cả chủ đề</SelectItem>
                    {topics.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}
                  </FilterSelect>

                  <FilterSelect value={difficulty} onValueChange={setDifficulty}>
                    {DIFFICULTIES.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item === "all" ? "Tất cả band" : `Band ${item}`}
                      </SelectItem>
                    ))}
                  </FilterSelect>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-gray-500">
                {loading ? "Đang tải bài đọc..." : `${filteredItems.length} bài luyện tập`}
              </p>
              <span className="flex items-center gap-1.5 text-xs text-gray-400">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Lọc theo nhu cầu của bạn
              </span>
            </div>

            {error ? (
              <div className="mt-5 rounded-2xl border border-rose-100 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-700">{error}</div>
            ) : loading ? (
              <ReadingGridSkeleton />
            ) : filteredItems.length === 0 ? (
              <ReadingEmptyState hasFilters={Boolean(searchTerm || kind !== "all" || passage !== "all" || topic !== "all" || difficulty !== "all")} />
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredItems.map((item) => <ReadingCard key={`${item.kind}-${item.id}`} item={item} />)}
              </div>
            )}
          </>
        ) : (
          <div className="mt-8 space-y-12">
            {/* Header Banner */}
            <div className="relative overflow-hidden rounded-3xl border border-amber-200/60 bg-gradient-to-br from-amber-50 to-orange-50 p-6 shadow-sm sm:p-8">
              <div className="absolute right-0 top-0 -mr-16 -mt-16 h-48 w-48 rounded-full bg-amber-100/50 blur-3xl" />
              <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    Cấu trúc Đề thi IELTS Academic Reading
                  </span>
                  <h2 className="mt-3 font-heading text-2xl font-bold text-gray-900 sm:text-3xl">
                    Tổng quan về bài thi Reading
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600">
                    Bài thi IELTS Reading gồm <strong className="text-gray-900">3 bài đọc (Passages)</strong> với tổng cộng <strong className="text-gray-900">40 câu hỏi</strong>, làm bài trong <strong className="text-gray-900">60 phút</strong>. Mỗi câu trả lời đúng được tính 1 điểm. Số câu đúng sẽ được quy đổi sang Band điểm từ 1.0 đến 9.0.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 sm:gap-4 md:shrink-0">
                  <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-amber-100">
                    <p className="text-xs font-bold text-gray-400 uppercase">Bài đọc</p>
                    <p className="mt-1 text-2xl font-black text-amber-600">3</p>
                    <p className="text-[10px] text-gray-400 font-medium">Passages</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-amber-100">
                    <p className="text-xs font-bold text-gray-400 uppercase">Câu hỏi</p>
                    <p className="mt-1 text-2xl font-black text-amber-600">40</p>
                    <p className="text-[10px] text-gray-400 font-medium">Questions</p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-amber-100">
                    <p className="text-xs font-bold text-gray-400 uppercase">Thời gian</p>
                    <p className="mt-1 text-2xl font-black text-amber-600">60</p>
                    <p className="text-[10px] text-gray-400 font-medium">Phút</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Two Columns Layout */}
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Timeline Roadmap */}
              <div className="lg:col-span-7">
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                    <Flame className="h-4 w-4" />
                    Lộ trình khuyên dùng
                  </div>
                  <h3 className="mt-1 font-heading text-2xl font-bold text-gray-900">
                    Lộ trình học cho người mới
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Nếu mới bắt đầu luyện tập Reading, bạn nên ôn luyện các dạng bài theo thứ tự từ dễ tiếp cận đến nâng cao dưới đây:
                  </p>
                </div>

                {/* Steps Timeline */}
                <div className="relative border-l-2 border-amber-250/70 pl-6 ml-4 space-y-8">
                  {/* Step 1 */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 font-heading text-xs font-bold text-white ring-4 ring-[#FFFBEB]">
                      1
                    </span>
                    <div className="group rounded-3xl border border-yellow-100 bg-white p-5 shadow-sm transition-all hover:border-yellow-300 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">Bước 1: Cơ bản</span>
                          <h4 className="mt-1 text-base font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">
                            Sentence Completion (Điền từ vào câu)
                          </h4>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">Dễ nhất</span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-gray-500">
                        <strong className="text-gray-700">Tại sao nên học trước?</strong> Điền từ thường dễ tìm vị trí trong văn bản hơn do câu hỏi đi theo đúng trật tự bài đọc. Giúp bạn rèn luyện phản xạ tìm từ khóa (key words) cơ bản.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-50 pt-3">
                        <span className="text-[11px] font-medium text-gray-400">Bài luyện tập tiêu biểu: The Rise of Haptic Technology</span>
                        <Link
                          href="/reading/the-rise-of-haptic-technology"
                          className="inline-flex items-center gap-1 rounded-full bg-gray-950 px-3 py-1.5 text-xs font-bold text-yellow-300 hover:bg-gray-800 transition"
                        >
                          Luyện ngay <Play className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 font-heading text-xs font-bold text-white ring-4 ring-[#FFFBEB]">
                      2
                    </span>
                    <div className="group rounded-3xl border border-yellow-100 bg-white p-5 shadow-sm transition-all hover:border-yellow-300 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">Bước 2: Hệ thống thông tin</span>
                          <h4 className="mt-1 text-base font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">
                            Table / Note Completion (Điền bảng / Ghi chú)
                          </h4>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">Dễ</span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-gray-500">
                        <strong className="text-gray-700">Tại sao luyện tiếp?</strong> Tương tự như điền từ vào câu nhưng thông tin được cấu trúc hóa dưới dạng bảng biểu, ghi chú hoặc sơ đồ. Bạn cần rèn luyện kỹ năng phân tích loại từ cần điền (danh từ, số, v.v.).
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-50 pt-3">
                        <span className="text-[11px] font-medium text-gray-400">Bài luyện tập tiêu biểu: The Rise of Haptic Technology</span>
                        <Link
                          href="/reading/the-rise-of-haptic-technology"
                          className="inline-flex items-center gap-1 rounded-full bg-gray-950 px-3 py-1.5 text-xs font-bold text-yellow-300 hover:bg-gray-800 transition"
                        >
                          Luyện ngay <Play className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-amber-500 font-heading text-xs font-bold text-white ring-4 ring-[#FFFBEB]">
                      3
                    </span>
                    <div className="group rounded-3xl border border-yellow-100 bg-white p-5 shadow-sm transition-all hover:border-yellow-300 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">Bước 3: Suy luận Logic</span>
                          <h4 className="mt-1 text-base font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">
                            True / False / Not Given (Đúng / Sai / Không nhắc tới)
                          </h4>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">Trung bình</span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-gray-500">
                        <strong className="text-gray-700">Tại sao hay sai?</strong> Dạng bài này đòi hỏi tư duy phân biệt rõ ràng giữa “Sai” (thông tin bị bác bỏ hoặc trái ngược hoàn toàn trong bài) và “Không có thông tin” (thông tin không tìm thấy hoặc không đủ cơ sở để kết luận).
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-50 pt-3">
                        <span className="text-[11px] font-medium text-gray-400">Bài luyện tập tiêu biểu: The Evolution of Sleep</span>
                        <Link
                          href="/reading/the-evolution-of-sleep"
                          className="inline-flex items-center gap-1 rounded-full bg-gray-950 px-3 py-1.5 text-xs font-bold text-yellow-300 hover:bg-gray-800 transition"
                        >
                          Luyện ngay <Play className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Step 4 */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-red-500 font-heading text-xs font-bold text-white ring-4 ring-[#FFFBEB]">
                      4
                    </span>
                    <div className="group rounded-3xl border border-yellow-100 bg-white p-5 shadow-sm transition-all hover:border-yellow-300 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-700">Bước 4: Nắm ý chính</span>
                          <h4 className="mt-1 text-base font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">
                            Matching Headings (Nối tiêu đề đoạn)
                          </h4>
                        </div>
                        <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-800">Khó</span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-gray-500">
                        <strong className="text-gray-700">Mấu chốt làm bài:</strong> Không tập trung vào từng từ khóa lẻ tẻ. Bạn cần rèn luyện kỹ năng đọc lướt (Skimming) để hiểu ý khái quát toàn bộ một đoạn văn và kết nối với tiêu đề phù hợp nhất.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-50 pt-3">
                        <span className="text-[11px] font-medium text-gray-400">Bài luyện tập tiêu biểu: The History and Future of Agriculture</span>
                        <Link
                          href="/reading/the-history-and-future-of-agriculture"
                          className="inline-flex items-center gap-1 rounded-full bg-gray-950 px-3 py-1.5 text-xs font-bold text-yellow-300 hover:bg-gray-800 transition"
                        >
                          Luyện ngay <Play className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Step 5 */}
                  <div className="relative">
                    <span className="absolute -left-[35px] top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-rose-700 font-heading text-xs font-bold text-white ring-4 ring-[#FFFBEB]">
                      5
                    </span>
                    <div className="group rounded-3xl border border-yellow-100 bg-white p-5 shadow-sm transition-all hover:border-yellow-300 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-bold text-rose-700">Bước 5: Định vị chi tiết</span>
                          <h4 className="mt-1 text-base font-bold text-gray-900 group-hover:text-yellow-700 transition-colors">
                            Matching Information (Tìm thông tin đoạn)
                          </h4>
                        </div>
                        <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-bold text-rose-800">Rần khó</span>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-gray-500">
                        <strong className="text-gray-700">Thách thức lớn:</strong> Dạng bài này cực khó vì thông tin không đi theo thứ tự bài đọc. Bạn cần đọc hiểu sâu và quét thông tin thật chi tiết ở nhiều đoạn văn để tìm vị trí xuất hiện của ý đó.
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-50 pt-3">
                        <span className="text-[11px] font-medium text-gray-400">Bài luyện tập tiêu biểu: The History and Future of Agriculture</span>
                        <Link
                          href="/reading/the-history-and-future-of-agriculture"
                          className="inline-flex items-center gap-1 rounded-full bg-gray-950 px-3 py-1.5 text-xs font-bold text-yellow-300 hover:bg-gray-800 transition"
                        >
                          Luyện ngay <Play className="h-3 w-3 fill-yellow-300 text-yellow-300" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Groups Reference */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
                    <ListTodo className="h-4 w-4" />
                    Thư viện dạng bài
                  </div>
                  <h3 className="mt-1 font-heading text-2xl font-bold text-gray-900">
                    Phân loại 4 nhóm bài
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Chọn một nhóm bài dưới đây để tìm hiểu chi tiết các dạng bài cụ thể, yêu cầu và cách xử lý bẫy từ giám khảo:
                  </p>
                </div>

                <div className="space-y-4">
                  {[
                    {
                      id: 1,
                      title: "Nhóm 1: Đúng / Sai / Không có thông tin",
                      subtypes: ["True / False / Not Given", "Yes / No / Not Given"],
                      desc: "Xác định các nhận định là đúng (True/Yes), sai/đối lập (False/No), hay không được nhắc đến/không thể kiểm chứng (Not Given) so với nội dung hoặc quan điểm của tác giả.",
                      pitfall: "Lỗi phổ biến nhất là nhầm lẫn giữa False (thừa nhận ngược lại) và Not Given (bài đọc có nhắc đến từ khóa nhưng không xác thực ý kiến nhận định). Hãy trả lời dựa trên những gì bài đọc viết, KHÔNG suy diễn cá nhân.",
                      color: "border-emerald-100 bg-emerald-50/30 text-emerald-800"
                    },
                    {
                      id: 2,
                      title: "Nhóm 2: Nối thông tin (Matching)",
                      subtypes: ["Matching Headings", "Matching Information", "Matching Features", "Matching Sentence Endings"],
                      desc: "Kết nối các tiêu đề đoạn văn, các chi tiết cụ thể, các phát ngôn/đặc điểm của nhân vật hoặc hoàn thiện nửa sau của các câu dựa vào bài đọc.",
                      pitfall: "Matching Headings (tìm ý chính toàn đoạn, nên Skimming). Matching Information (tìm chi tiết cụ thể, nên Scanning). Hãy làm Matching Headings trước để định vị nhanh cấu trúc bài đọc, còn Matching Information nên làm cuối cùng.",
                      color: "border-indigo-100 bg-indigo-50/30 text-indigo-800"
                    },
                    {
                      id: 3,
                      title: "Nhóm 3: Điền từ (Completion)",
                      subtypes: ["Sentence Completion", "Summary Completion", "Note Completion", "Table Completion", "Flow-chart Completion", "Diagram Label Completion"],
                      desc: "Tìm các từ thích hợp từ bài đọc để điền vào chỗ trống của câu, đoạn văn tóm tắt, ghi chú, bảng biểu, sơ đồ tiến trình hoặc nhãn của hình vẽ.",
                      pitfall: "Luôn kiểm tra giới hạn từ cho phép (ví dụ: NO MORE THAN TWO WORDS). Chú ý sự hòa hợp ngữ pháp xung quanh ô trống (chia động từ, số ít số nhiều, giới từ đi kèm) để chọn từ có dạng chính xác nhất.",
                      color: "border-sky-100 bg-sky-50/30 text-sky-800"
                    },
                    {
                      id: 4,
                      title: "Nhóm 4: Chọn đáp án / Trả lời ngắn",
                      subtypes: ["Multiple Choice", "Short Answer Questions"],
                      desc: "Chọn phương án trả lời đúng trong số các câu trắc nghiệm A/B/C/D hoặc viết câu trả lời ngắn bằng từ ngữ lấy trực tiếp từ bài đọc.",
                      pitfall: "Đề thi cực kỳ ưu ái bẫy Paraphrase. Đừng chọn phương án chỉ vì nó chứa cụm từ giống hệt bài đọc. Các phương án sai thường lấy nguyên văn từ khóa nhưng bóp méo nghĩa, đáp án đúng sẽ dùng từ đồng nghĩa.",
                      color: "border-amber-100 bg-amber-50/30 text-amber-800"
                    }
                  ].map((group) => {
                    const isSelected = selectedGroup === group.id;
                    return (
                      <div
                        key={group.id}
                        onClick={() => setSelectedGroup(isSelected ? null : group.id)}
                        className={`cursor-pointer rounded-3xl border bg-white p-5 shadow-sm transition-all duration-350 hover:-translate-y-0.5 hover:shadow-md ${
                          isSelected ? "border-amber-400 ring-4 ring-amber-100" : "border-yellow-100"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <h4 className="font-heading text-sm font-bold text-gray-900 flex items-center gap-2">
                            <span className={`inline-block h-2.5 w-2.5 rounded-full ${
                              group.id === 1 ? "bg-emerald-500" :
                              group.id === 2 ? "bg-indigo-500" :
                              group.id === 3 ? "bg-sky-500" : "bg-amber-500"
                            }`} />
                            {group.title}
                          </h4>
                          <span className="text-xs font-semibold text-gray-400 transition-colors hover:text-gray-650">
                            {isSelected ? "Thu gọn" : "Xem chi tiết"}
                          </span>
                        </div>

                        {isSelected ? (
                          <div className="mt-4 space-y-3 border-t border-gray-150 pt-4">
                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Các dạng bài con:</p>
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {group.subtypes.map((sub, i) => (
                                  <span key={i} className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600">
                                    {sub}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div>
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Mô tả:</p>
                              <p className="mt-1 text-xs text-gray-650 leading-relaxed">{group.desc}</p>
                            </div>

                            <div className="rounded-2xl border border-amber-200/50 bg-amber-50/50 p-3">
                              <p className="text-[10px] font-bold text-amber-800 flex items-center gap-1">
                                <Info className="h-3.5 w-3.5" />
                                TRÁNH BẪY & CHIẾN THUẬT:
                              </p>
                              <p className="mt-1 text-xs text-amber-900 leading-relaxed font-medium">{group.pitfall}</p>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {group.subtypes.map((sub, i) => (
                              <span key={i} className="rounded-full bg-gray-50 px-2 py-0.5 text-[9px] font-bold text-gray-500">
                                {sub}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

function FilterSelect({ children, ...props }: React.ComponentProps<typeof Select>) {
  return (
    <Select {...props}>
      <SelectTrigger className="h-11 w-full rounded-full border-gray-100 bg-[#FFFBEB] px-4 focus:ring-yellow-300/20 text-sm font-medium text-gray-900">
        <div className="flex min-w-0 items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-yellow-600" />
          <SelectValue />
        </div>
      </SelectTrigger>
      <SelectContent position="popper" className="min-w-[var(--radix-select-trigger-width)]">{children}</SelectContent>
    </Select>
  );
}

function ReadingCard({ item }: { item: ReadingPracticeListItem }) {
  const isFullTest = item.kind === "full_test";
  const href = isFullTest ? `/reading/test/${item.slug}` : `/reading/${item.slug}`;

  return (
    <article className="group flex min-h-[300px] flex-col rounded-3xl border border-yellow-100 bg-white p-5 shadow-sm shadow-yellow-100/50 transition hover:-translate-y-0.5 hover:border-yellow-300 hover:shadow-lg hover:shadow-yellow-100/70">
      <div className="flex items-start justify-between gap-3">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${isFullTest ? "bg-gray-900 text-yellow-300" : "bg-yellow-100 text-yellow-800"}`}>
          {isFullTest ? <Layers3 className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
          {isFullTest ? "Full đề" : `Passage ${item.passageNumber ?? "-"}`}
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">Band {item.difficulty.toFixed(1)}</span>
      </div>

      <div className="mt-5 flex-1">
        <p className="text-xs font-bold uppercase tracking-wider text-yellow-700">{item.topic}</p>
        <h2 className="mt-2 font-heading text-xl font-bold leading-snug text-gray-900 line-clamp-2">{item.title}</h2>
        {item.description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">{item.description}</p>
        ) : (
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-400/0 select-none">No description provided for this IELTS practice set.</p>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 border-t border-gray-100 pt-4 text-xs font-semibold text-gray-500">
        <span className="flex items-center gap-1.5"><Clock3 className="h-4 w-4 text-yellow-600" />{item.estimatedTime} phút</span>
        <span className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4 text-yellow-600" />{item.questionCount} câu hỏi</span>
        {isFullTest && <span className="flex items-center gap-1.5"><BookOpenText className="h-4 w-4 text-yellow-600" />{item.passageCount}/3 passages</span>}
      </div>

      <Link href={href} className="mt-5 flex items-center justify-center gap-2 rounded-full bg-gray-900 px-4 py-2.5 text-sm font-bold text-yellow-300 transition hover:bg-gray-700">
        Bắt đầu luyện <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </article>
  );
}

function SummaryStat({ icon: Icon, value, label }: { icon: typeof FileText; value: number; label: string }) {
  return (
    <div className="min-w-32 rounded-2xl border border-yellow-100 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center gap-2 text-gray-400"><Icon className="h-4 w-4 text-yellow-600" /><span className="text-xs font-bold">{label}</span></div>
      <p className="mt-1 font-heading text-2xl font-bold text-gray-900">{value}</p>
    </div>
  );
}

function ReadingGridSkeleton() {
  return <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="h-72 animate-pulse rounded-3xl border border-yellow-100 bg-white/70" />)}</div>;
}

function ReadingEmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="mt-5 rounded-3xl border border-dashed border-yellow-300 bg-white/80 px-6 py-16 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-yellow-100 text-yellow-700"><BookOpenText className="h-7 w-7" /></span>
      <h2 className="mt-4 font-heading text-xl font-bold">{hasFilters ? "Không tìm thấy bài phù hợp" : "Chưa có bài Reading được xuất bản"}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">{hasFilters ? "Thử thay đổi từ khóa hoặc bộ lọc để xem thêm bài luyện tập." : "Các bài Reading sẽ xuất hiện tại đây sau khi được thêm và publish trong Supabase."}</p>
    </div>
  );
}
