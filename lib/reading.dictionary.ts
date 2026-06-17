export interface DictionaryEntry {
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaning: string;
  contextMeaning: string;
  example: string;
}

export const DICTIONARY: Record<string, Omit<DictionaryEntry, "word">> = {
  flexible: {
    phonetic: "/ˈflek.sə.bəl/",
    partOfSpeech: "adjective",
    meaning: "linh hoạt, dễ thích nghi",
    contextMeaning:
      "Trong bài, flexible mô tả không gian thư viện có thể phục vụ nhiều mục đích khác nhau.",
    example: "A flexible study space can support both groups and individuals.",
  },
  makerspace: {
    phonetic: "/ˈmeɪ.kə.speɪs/",
    partOfSpeech: "noun",
    meaning: "không gian sáng tạo, chế tạo",
    contextMeaning:
      "Một khu vực có công cụ và thiết bị để người dùng thiết kế, sửa chữa hoặc tạo sản phẩm.",
    example: "Students used the makerspace to build a simple robot.",
  },
  isolation: {
    phonetic: "/ˌaɪ.səˈleɪ.ʃən/",
    partOfSpeech: "noun",
    meaning: "sự cô lập, cảm giác tách biệt",
    contextMeaning:
      "Trong ngữ cảnh này, isolation là cảm giác thiếu kết nối xã hội dù sống giữa thành phố đông người.",
    example: "Community activities can reduce social isolation.",
  },
  redesigned: {
    phonetic: "/ˌriː.dɪˈzaɪnd/",
    partOfSpeech: "verb/adjective",
    meaning: "được thiết kế lại",
    contextMeaning:
      "Từ này nói đến các thư viện đã thay đổi cách bố trí và dịch vụ để đáp ứng nhu cầu mới.",
    example: "The redesigned building attracted more visitors.",
  },
};
