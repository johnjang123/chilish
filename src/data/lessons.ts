import { SectionNode, UnitNode, LessonNode, Question, Badge } from '../types';

// Topic databases for English and Chinese units (50 topics each)
const ENGLISH_TOPICS = [
  // Section 1
  { title: "첫 만남과 인사", subtitle: "Greetings & Meet", word: "Hello", target: "Hello, nice to meet you.", korean: "안녕하세요, 만나서 반갑습니다.", options: ["nice", "to", "Hello", "meet", "you", "good", "morning"] },
  { title: "자기소개하기", subtitle: "Self Introduction", word: "name", target: "My name is John.", korean: "제 이름은 존입니다.", options: ["My", "is", "name", "John", "I", "am", "Sam"] },
  { title: "숫자와 시간", subtitle: "Numbers & Time", word: "time", target: "What time is it now?", korean: "지금 몇 시인가요?", options: ["What", "is", "time", "it", "now", "clock", "hour"] },
  { title: "가족과 친구", subtitle: "Family & Friends", word: "family", target: "I love my family.", korean: "저는 제 가족을 사랑합니다.", options: ["I", "love", "my", "family", "father", "mother", "friend"] },
  { title: "일상 음식", subtitle: "Daily Food", word: "apple", target: "This is a delicious apple.", korean: "이것은 맛있는 사과입니다.", options: ["This", "is", "a", "delicious", "apple", "banana", "sweet"] },
  { title: "색상과 날씨", subtitle: "Colors & Weather", word: "sunny", target: "It is sunny today.", korean: "오늘은 날씨가 화창합니다.", options: ["It", "is", "sunny", "today", "rainy", "blue", "yellow"] },
  { title: "학교와 공부", subtitle: "School & Study", word: "book", target: "I read books every day.", korean: "저는 매일 책을 읽습니다.", options: ["I", "read", "books", "every", "day", "write", "school"] },
  { title: "취미와 게임", subtitle: "Hobbies & Games", word: "game", target: "Do you like playing games?", korean: "당신은 게임하는 것을 좋아하나요?", options: ["Do", "you", "like", "playing", "games", "sport", "hobby"] },
  { title: "옷과 패션", subtitle: "Clothes & Fashion", word: "shirt", target: "I want to buy a shirt.", korean: "저는 셔츠를 사고 싶습니다.", options: ["I", "want", "to", "buy", "a", "shirt", "pant"] },
  { title: "감정과 상태", subtitle: "Feelings & States", word: "happy", target: "I am very happy today.", korean: "저는 오늘 매우 행복합니다.", options: ["I", "am", "very", "happy", "today", "sad", "angry"] },

  // Section 2
  { title: "아침 루틴", subtitle: "Morning Routine", word: "wake", target: "I wake up at seven.", korean: "저는 7시에 일어납니다.", options: ["I", "wake", "up", "at", "seven", "morning", "sleep"] },
  { title: "카페와 주문", subtitle: "Cafe & Ordering", word: "coffee", target: "I would like a hot coffee.", korean: "따뜻한 커피 한 잔 주세요.", options: ["I", "would", "like", "a", "hot", "coffee", "tea"] },
  { title: "대중교통 이용", subtitle: "Public Transit", word: "subway", target: "Where is the subway station?", korean: "지하철역은 어디에 있나요?", options: ["Where", "is", "the", "subway", "station", "bus", "train"] },
  { title: "길 묻고 답하기", subtitle: "Asking Directions", word: "left", target: "Turn left at the corner.", korean: "모퉁이에서 왼쪽으로 도세요.", options: ["Turn", "left", "at", "the", "corner", "right", "straight"] },
  { title: "쇼핑과 결제", subtitle: "Shopping & Payment", word: "price", target: "How much is this bag?", korean: "이 가방은 얼마인가요?", options: ["How", "much", "is", "this", "bag", "cost", "money"] },
  { title: "전화 통화", subtitle: "Phone Calls", word: "phone", target: "Who is speaking, please?", korean: "전화 거신 분은 누구신가요?", options: ["Who", "is", "speaking", "please", "call", "me", "hello"] },
  { title: "저녁 약속", subtitle: "Dinner Plans", word: "dinner", target: "Let us have dinner together.", korean: "우리 함께 저녁 먹어요.", options: ["Let", "us", "have", "dinner", "together", "lunch", "food"] },
  { title: "가사 노동", subtitle: "Household Chores", word: "clean", target: "I need to clean my room.", korean: "저는 방을 청소해야 합니다.", options: ["I", "need", "to", "clean", "my", "room", "wash", "house"] },
  { title: "반려동물 돌보기", subtitle: "Pets", word: "dog", target: "My dog is very friendly.", korean: "제 강아지는 매우 친근합니다.", options: ["My", "dog", "is", "very", "friendly", "cat", "cute"] },
  { title: "건강과 운동", subtitle: "Health & Exercise", word: "exercise", target: "I exercise three times a week.", korean: "저는 일주일에 세 번 운동합니다.", options: ["I", "exercise", "three", "times", "a", "week", "run", "healthy"] },

  // Section 3
  { title: "공항과 탑승", subtitle: "Airport & Boarding", word: "passport", target: "Please show me your passport.", korean: "여권을 보여주시기 바랍니다.", options: ["Please", "show", "me", "your", "passport", "ticket", "airport"] },
  { title: "기내 서비스", subtitle: "In-flight Service", word: "water", target: "Can I have some water, please?", korean: "물 좀 주실 수 있나요?", options: ["Can", "I", "have", "some", "water", "please", "blanket"] },
  { title: "호텔 체크인", subtitle: "Hotel Check-in", word: "room", target: "I want to check in now.", korean: "지금 체크인하고 싶습니다.", options: ["I", "want", "to", "check", "in", "now", "hotel"] },
  { title: "식당 예약", subtitle: "Restaurant Reservation", word: "table", target: "I want to reserve a table.", korean: "테이블을 예약하고 싶습니다.", options: ["I", "want", "to", "reserve", "a", "table", "menu"] },
  { title: "렌터카와 길찾기", subtitle: "Car Rental", word: "car", target: "I want to rent a compact car.", korean: "소형차를 렌트하고 싶습니다.", options: ["I", "want", "to", "rent", "a", "compact", "car", "drive"] },
  { title: "직장 첫날", subtitle: "First Day at Work", word: "work", target: "Nice to meet my new colleagues.", korean: "새로운 동료들을 만나서 반가워요.", options: ["Nice", "to", "meet", "my", "new", "colleagues", "boss", "job"] },
  { title: "이메일 작성", subtitle: "Writing Emails", word: "email", target: "I sent you an email yesterday.", korean: "어제 당신에게 이메일을 보냈습니다.", options: ["I", "sent", "you", "an", "email", "yesterday", "write"] },
  { title: "회의 참석", subtitle: "Attending Meetings", word: "meeting", target: "Let us start the meeting now.", korean: "이제 회의를 시작하겠습니다.", options: ["Let", "us", "start", "the", "meeting", "now", "agree"] },
  { title: "프레젠테이션", subtitle: "Presentations", word: "slide", target: "Please look at the next slide.", korean: "다음 슬라이드를 봐주세요.", options: ["Please", "look", "at", "the", "next", "slide", "chart"] },
  { title: "동료와의 대화", subtitle: "Chatting with Peers", word: "lunch", target: "What do you want for lunch?", korean: "점심으로 무엇을 먹고 싶나요?", options: ["What", "do", "you", "want", "for", "lunch", "eat", "coffee"] },

  // Section 4
  { title: "영화와 음악", subtitle: "Movies & Music", word: "movie", target: "I like watching action movies.", korean: "저는 액션 영화 보는 것을 좋아해요.", options: ["I", "like", "watching", "action", "movies", "song", "music"] },
  { title: "도서와 독서", subtitle: "Books & Reading", word: "library", target: "Where is the nearest library?", korean: "가장 가까운 도서관은 어디인가요?", options: ["Where", "is", "the", "nearest", "library", "book", "read"] },
  { title: "스포츠와 규칙", subtitle: "Sports & Rules", word: "soccer", target: "Do you want to play soccer?", korean: "축구 하러 갈래요?", options: ["Do", "you", "want", "to", "play", "soccer", "tennis", "game"] },
  { title: "최신 뉴스", subtitle: "Current News", word: "news", target: "Did you watch the morning news?", korean: "아침 뉴스를 보셨나요?", options: ["Did", "you", "watch", "the", "morning", "news", "paper"] },
  { title: "환경과 날씨", subtitle: "Environment & Climate", word: "earth", target: "We must protect our planet.", korean: "우리는 지구를 보호해야 합니다.", options: ["We", "must", "protect", "our", "planet", "green", "nature"] },
  { title: "과학과 문명", subtitle: "Science & Civilization", word: "science", target: "Science makes our lives better.", korean: "과학은 우리의 삶을 더 유익하게 합니다.", options: ["Science", "makes", "our", "lives", "better", "tech", "future"] },
  { title: "역사적인 장소", subtitle: "Historical Sites", word: "history", target: "This temple has a long history.", korean: "이 사원은 오랜 역사를 가지고 있습니다.", options: ["This", "temple", "has", "a", "long", "history", "old"] },
  { title: "예술과 박물관", subtitle: "Art & Museums", word: "art", target: "I enjoy visiting art galleries.", korean: "저는 미술관 방문하는 것을 즐깁니다.", options: ["I", "enjoy", "visiting", "art", "galleries", "paint", "museum"] },
  { title: "트렌드와 SNS", subtitle: "Trends & Social Media", word: "social", target: "Do you use social media often?", korean: "SNS를 자주 사용하시나요?", options: ["Do", "you", "use", "social", "media", "often", "post", "internet"] },
  { title: "건강한 삶", subtitle: "Healthy Living", word: "life", target: "Drinking water is good for health.", korean: "물을 마시는 것은 건강에 좋습니다.", options: ["Drinking", "water", "is", "good", "for", "health", "live"] },

  // Section 5
  { title: "관용 표현 1", subtitle: "Idioms Part 1", word: "piece", target: "This exam is a piece of cake.", korean: "이 시험은 식은 죽 먹기입니다.", options: ["This", "exam", "is", "a", "piece", "of", "cake", "easy"] },
  { title: "관용 표현 2", subtitle: "Idioms Part 2", word: "weather", target: "I feel under the weather today.", korean: "저는 오늘 몸 상태가 좋지 않습니다.", options: ["I", "feel", "under", "the", "weather", "today", "sick", "well"] },
  { title: "비즈니스 협상", subtitle: "Business Negotiation", word: "deal", target: "We reached a final agreement.", korean: "우리는 최종 합의에 도달했습니다.", options: ["We", "reached", "a", "final", "agreement", "deal", "price"] },
  { title: "문제 해결", subtitle: "Problem Solving", word: "solution", target: "We need to find a quick solution.", korean: "우리는 빠른 해결책을 찾아야 합니다.", options: ["We", "need", "to", "find", "a", "quick", "solution", "solve"] },
  { title: "의사 소통 갈등", subtitle: "Resolving Conflicts", word: "sorry", target: "I apologize for the mistake.", korean: "실수에 대해 사과드립니다.", options: ["I", "apologize", "for", "the", "mistake", "sorry", "understand"] },
  { title: "꿈과 목표", subtitle: "Dreams & Goals", word: "dream", target: "I will achieve my goals.", korean: "저는 제 목표를 달성할 것입니다.", options: ["I", "will", "achieve", "my", "goals", "dream", "success"] },
  { title: "인생의 교훈", subtitle: "Life Lessons", word: "learn", target: "We learn something new every day.", korean: "우리는 매일 새로운 것을 배웁니다.", options: ["We", "learn", "something", "new", "every", "day", "lesson"] },
  { title: "미래 전망", subtitle: "Future Outlook", word: "future", target: "The future belongs to the dreamers.", korean: "미래는 꿈꾸는 사람들의 것입니다.", options: ["The", "future", "belongs", "to", "the", "dreamers", "believe"] },
  { title: "글로벌 비즈니스", subtitle: "Global Business", word: "global", target: "We are expanding our business globally.", korean: "우리는 사업을 전 세계적으로 확장하고 있습니다.", options: ["We", "are", "expanding", "our", "business", "globally", "world"] },
  { title: "최종 마스터 테스트", subtitle: "Final Language Test", word: "test", target: "I can speak English fluently now.", korean: "저는 이제 영어를 유창하게 말할 수 있습니다.", options: ["I", "can", "speak", "English", "fluently", "now", "well", "talk"] }
];

const CHINESE_TOPICS = [
  // Section 1
  { title: "첫 만남과 인사", subtitle: "Greetings", word: "你好", target: "你好，很高兴认识你。", korean: "안녕하세요, 만나서 반갑습니다. (Nǐ hǎo, hěn gāoxìng rènshí nǐ.)", options: ["你好", "很高兴", "认识", "你", "再见", "谢谢"] },
  { title: "자기소개하기", subtitle: "Self Introduction", word: "名字", target: "我叫王明。", korean: "제 이름은 왕명입니다. (Wǒ jiào Wáng Míng.)", options: ["我", "叫", "王明", "是", "韩国人", "老师"] },
  { title: "숫자와 시간", subtitle: "Numbers & Time", word: "几点", target: "现在几点？", korean: "지금 몇 시인가요? (Xiànzài jǐ diǎn?)", options: ["现在", "几点", "八点", "了", "明天", "什么时候"] },
  { title: "가족과 친구", subtitle: "Family & Friends", word: "家人", target: "我爱我的家人。", korean: "저는 제 가족을 사랑합니다. (Wǒ ài wǒ de jiārén.)", options: ["我", "爱", "我的", "家人", "爸爸", "妈妈", "朋友"] },
  { title: "일상 음식", subtitle: "Daily Food", word: "米饭", target: "我想吃米饭。", korean: "저는 밥을 먹고 싶습니다. (Wǒ xiǎng chī mǐfàn.)", options: ["我", "想", "吃", "米饭", "面条", "喝茶", "苹果"] },
  { title: "색상과 날씨", subtitle: "Colors & Weather", word: "晴天", target: "今天是晴天。", korean: "오늘은 화창한 날씨입니다. (Jīntiān shì qíngtiān.)", options: ["今天", "是", "晴天", "下雨", "红色", "蓝色", "的天"] },
  { title: "학교와 공부", subtitle: "School & Study", word: "看书", target: "我每天看书。", korean: "저는 매일 책을 읽습니다. (Wǒ měitiān kànshū.)", options: ["我", "每天", "看书", "写字", "学习", "学校", "汉语"] },
  { title: "취미와 게임", subtitle: "Hobbies & Games", word: "喜欢", target: "你喜欢玩游戏吗？", korean: "당신은 게임하는 것을 좋아하나요? (Nǐ xǐhuān wán yóuxì ma?)", options: ["你", "喜欢", "玩游戏", "吗", "运动", "唱歌", "听音乐"] },
  { title: "옷과 패션", subtitle: "Clothes & Fashion", word: "衣服", target: "我想买一件衣服。", korean: "저는 옷을 한 벌 사고 싶습니다. (Wǒ xiǎng mǎi yī jiàn yīfú.)", options: ["我", "想买", "一件", "衣服", "裤子", "鞋子", "好看"] },
  { title: "감정과 상태", subtitle: "Feelings & States", word: "高兴", target: "我今天很高兴。", korean: "저는 오늘 매우 기쁩니다. (Wǒ jīntiān hěn gāoxìng.)", options: ["我", "今天", "很高兴", "难过", "生气", "累", "了"] },

  // Section 2
  { title: "아침 루틴", subtitle: "Morning Routine", word: "起床", target: "我早上七点起床。", korean: "저는 아침 7시에 일어납니다. (Wǒ zǎoshang qī diǎn qǐchuáng.)", options: ["我", "早上", "七点", "起床", "睡觉", "吃饭", "刷牙"] },
  { title: "카페와 주문", subtitle: "Cafe & Ordering", word: "咖啡", target: "我要一杯热咖啡。", korean: "따뜻한 커피 한 잔 주세요. (Wǒ yào yī bēi rè kāfēi.)", options: ["我", "要", "一杯", "热咖啡", "冰水", "绿茶", "请"] },
  { title: "대중교통 이용", subtitle: "Public Transit", word: "地铁站", target: "地铁站在哪里？", korean: "지하철역은 어디에 있나요? (Dìtiězhàn zài nǎlǐ?)", options: ["地铁站", "在", "哪里", "公交车", "火车站", "怎么走"] },
  { title: "길 묻고 답하기", subtitle: "Asking Directions", word: "往左", target: "在路口往左拐。", korean: "교차로에서 왼쪽으로 도세요. (Zài lùkǒu wǎng zuǒ guǎi.)", options: ["在路口", "往左", "拐", "往右", "一直走", "前方"] },
  { title: "쇼핑과 결제", subtitle: "Shopping & Payment", word: "多少钱", target: "这个包多少钱？", korean: "이 가방은 얼마인가요? (Zhège bāo duōshǎo qián?)", options: ["这个包", "多少钱", "便宜点", "买单", "太贵了", "付钱"] },
  { title: "전화 통화", subtitle: "Phone Calls", word: "喂", target: "喂，请问您是哪位？", korean: "여보세요, 실례지만 누구신가요? (Wéi, qǐngwèn nín shì nǎ wèi?)", options: ["喂", "请问", "您是", "哪位", "打电话", "手机", "找谁"] },
  { title: "저녁 약속", subtitle: "Dinner Plans", word: "晚饭", target: "我们一起吃晚饭吧。", korean: "우리 같이 저녁 먹어요. (Wǒmen yīqǐ chī wǎnfàn ba.)", options: ["我们", "一起", "吃晚饭", "吧", "中午", "火锅", "去吧"] },
  { title: "가사 노동", subtitle: "Household Chores", word: "打扫", target: "我要打扫房间。", korean: "저는 방을 청소해야 합니다. (Wǒ yào dǎsǎo fángjiān.)", options: ["我", "要", "打扫", "房间", "洗衣服", "做饭", "干净"] },
  { title: "반려동물 돌보기", subtitle: "Pets", word: "小狗", target: "我的小狗很可爱。", korean: "제 강아지는 매우 귀엽습니다. (Wǒ de xiǎogǒu hěn kě'ài.)", options: ["我的", "小狗", "很可爱", "小猫", "好玩", "喂食", "听话"] },
  { title: "건강과 운동", subtitle: "Health & Exercise", word: "运动", target: "我每个星期都运动。", korean: "저는 매주 운동을 합니다. (Wǒ měi gè xīngqī dōu yùndòng.)", options: ["我", "每个星期", "都", "运动", "跑步", "身体好", "健康"] },

  // Section 3
  { title: "공항과 탑승", subtitle: "Airport & Boarding", word: "护照", target: "请出示您的护照。", korean: "여권을 보여주시기 바랍니다. (Qǐng chūshì nín de hùzhào.)", options: ["请", "出示", "您的", "护照", "机票", "登机牌", "行李"] },
  { title: "기내 서비스", subtitle: "In-flight Service", word: "热水", target: "请给我一杯热水。", korean: "따뜻한 물 한 잔 주세요. (Qǐng gěi wǒ yī bēi rè shuǐ.)", options: ["请", "给我", "一杯", "热水", "毛毯", "饮料", "谢谢"] },
  { title: "호텔 체크인", subtitle: "Hotel Check-in", word: "入住", target: "我想现在办理入住。", korean: "지금 체크인하고 싶습니다. (Wǒ xiǎng xiànzài bànlǐ rùzhù.)", options: ["我", "想", "现在办理", "入住", "房间", "钥匙", "退房"] },
  { title: "식당 예약", subtitle: "Restaurant Reservation", word: "订位", target: "我想订一个位置。", korean: "자리를 예약하고 싶습니다. (Wǒ xiǎng dìng yīgè wèizhì.)", options: ["我", "想订", "一个", "位置", "菜单", "几位", "包房"] },
  { title: "렌터카와 길찾기", subtitle: "Car Rental", word: "租车", target: "我想租一辆小汽车。", korean: "승용차 한 대를 렌트하고 싶습니다. (Wǒ xiǎng zū yī liàng xiǎo qìchē.)", options: ["我", "想租", "一辆", "小汽车", "开车", "驾照", "还车"] },
  { title: "직장 첫날", subtitle: "First Day at Work", word: "同事", target: "很高兴认识新同事。", korean: "새로운 동료들을 만나 기쁩니다. (Hěn gāoxìng rènshí xīn tóngshì.)", options: ["很高兴", "认识", "新同事", "老板", "工作", "公司", "上班"] },
  { title: "이메일 작성", subtitle: "Writing Emails", word: "邮件", target: "我昨天给你发了邮件。", korean: "어제 당신에게 이메일을 보냈습니다. (Wǒ zuótiān gěi nǐ fāle yóujiàn.)", options: ["我", "昨天", "给你发了", "邮件", "回复", "电脑", "收到"] },
  { title: "회의 참석", subtitle: "Attending Meetings", word: "开会", target: "我们现在开始开会吧。", korean: "우리 이제 회의를 시작합시다. (Wǒmen xiànzài kāishǐ kāihuì ba.)", options: ["我们", "现在开始", "开会", "吧", "讨论", "意见", "同意"] },
  { title: "프레젠테이션", subtitle: "Presentations", word: "PPT", target: "请看下一张幻灯片。", korean: "다음 슬라이드를 봐주세요. (Qǐng kàn xià yī zhāng huàndēngpiàn.)", options: ["请看", "下一张", "幻灯片", "数据", "图表", "报告", "演示"] },
  { title: "동료와의 대화", subtitle: "Chatting with Peers", word: "午饭", target: "中午你想吃什么？", korean: "점심에 무엇을 먹고 싶나요? (Zhōngwǔ nǐ xiǎng chī shénme?)", options: ["中午", "你", "想吃什么", "火锅", "面条", "喝茶", "休息"] },

  // Section 4
  { title: "영화와 음악", subtitle: "Movies & Music", word: "电影", target: "我喜欢看动作电影。", korean: "저는 액션 영화 보는 것을 좋아해요. (Wǒ xǐhuān kàn dòngzuò diànyǐng.)", options: ["我", "喜欢看", "动作电影", "音乐", "唱歌", "明星", "好听"] },
  { title: "도서와 독서", subtitle: "Books & Reading", word: "图书馆", target: "请问最近的图书馆在哪？", korean: "가장 가까운 도서관은 어디인가요? (Qǐngwèn zuìjìn de túshūguǎn zài nǎ?)", options: ["请问", "最近的", "图书馆", "在哪", "看书", "借书", "书店"] },
  { title: "스포츠와 규칙", subtitle: "Sports & Rules", word: "踢足球", target: "你想去踢足球吗？", korean: "축구 하러 가고 싶나요? (Nǐ xiǎng qù tī zúqiú ma?)", options: ["你", "想去", "踢足球", "吗", "打篮球", "比赛", "赢了"] },
  { title: "최신 뉴스", subtitle: "Current News", word: "新闻", target: "你看早间新闻了吗？", korean: "아침 뉴스를 보셨나요? (Nǐ kàn zǎojiān xīnwén le ma?)", options: ["你", "看", "早间新闻", "了吗", "报纸", "消息", "手机"] },
  { title: "환경과 날씨", subtitle: "Environment & Climate", word: "地球", target: "我们要保护地球环境。", korean: "우리는 지구 환경을 보호해야 합니다. (Wǒmen yào bǎohù dìqiú huánjìng.)", options: ["我们", "要", "保护", "地球环境", "绿色", "森林", "垃圾分类"] },
  { title: "과학과 문명", subtitle: "Science & Civilization", word: "科学", target: "科学技术改变生活。", korean: "과학 기술은 삶을 변화시킵니다. (Kēxué jìshù gǎibiàn shēnghuó.)", options: ["科学技术", "改变", "生活", "未来", "电脑", "智能", "发展"] },
  { title: "역사적인 장소", subtitle: "Historical Sites", word: "古迹", target: "这个地方有悠久历史。", korean: "이곳은 유구한 역사를 지니고 있습니다. (Zhège dìfāng yǒu yōujiǔ lìshǐ.)", options: ["这个地方", "有", "悠久历史", "故宫", "长城", "古老", "文化"] },
  { title: "예술과 박물관", subtitle: "Art & Museums", word: "艺术", target: "我喜欢逛美术馆。", korean: "저는 미술관 관람하는 것을 좋아합니다. (Wǒ xǐhuān guàng měishùguǎn.)", options: ["我", "喜欢逛", "美术馆", "画画", "展览", "博物馆", "收藏"] },
  { title: "트렌드와 SNS", subtitle: "Trends & Social Media", word: "社交媒体", target: "你经常使用社交媒体吗？", korean: "SNS를 자주 사용하십니까? (Nǐ jīngcháng shǐyòng shèjiāo méitǐ ma?)", options: ["你", "经常", "使用", "社交媒体", "吗", "发照片", "微信", "关注"] },
  { title: "건강한 삶", subtitle: "Healthy Living", word: "喝水", target: "多喝水对身体有好处。", korean: "물을 많이 마시는 것은 건강에 좋습니다. (Duō hē shuǐ duì shēntǐ yǒu hǎochù.)", options: ["多喝水", "对身体", "有好处", "运动", "健康", "少吃糖", "睡觉"] },

  // Section 5
  { title: "관용 표현 1", subtitle: "Idioms Part 1", word: "马虎", target: "他做事总是马马虎虎。", korean: "그는 일 처리가 언제나 대충대충입니다. (Tā zuòshì zǒngshì mǎmǎhūhū.)", options: ["他", "做事", "总是", "马马虎虎", "认真", "细心", "马虎"] },
  { title: "관용 표현 2", subtitle: "Idioms Part 2", word: "泼冷水", target: "请不要给我的梦想泼冷水。", korean: "제 꿈에 찬물을 끼얹지 말아주세요. (Qǐng bùyào gěi wǒ de mèngxiǎng pō lěngshuǐ.)", options: ["请", "不要给", "我的梦想", "泼冷水", "支持", "鼓励", "相信"] },
  { title: "비즈니스 협상", subtitle: "Business Negotiation", word: "合作", target: "我们达成了最终合作。", korean: "우리는 최종 협력을 타결했습니다. (Wǒmen dáchéngle zuìzhōng hézuò.)", options: ["我们", "达成了", "最终合作", "谈判", "合同", "签字", "双赢"] },
  { title: "문제 해결", subtitle: "Problem Solving", word: "解决", target: "我们需要尽快解决问题。", korean: "우리는 신속하게 문제를 해결해야 합니다. (Wǒmen xūyào jǐnkuài jiějué wèntí.)", options: ["我们", "需要", "尽快解决", "问题", "办法", "讨论", "困难"] },
  { title: "의사 소통 갈등", subtitle: "Resolving Conflicts", word: "抱歉", target: "对这次的事情非常抱歉。", korean: "이번 일에 대해 정말 죄송합니다. (Duì zhè cì de shìqíng fēicháng bàoqiàn.)", options: ["对这次", "的事情", "非常抱歉", "原谅", "没关系", "误会", "解释"] },
  { title: "꿈과 목표", subtitle: "Dreams & Goals", word: "目标", target: "我会实现我的目标。", korean: "저는 제 목표를 이룰 것입니다. (Wǒ huì shíxiàn wǒ de mùbiāo.)", options: ["我", " would", "实现", "我的目标", "梦想", "成功", "努力"] },
  { title: "인생의 교훈", subtitle: "Life Lessons", word: "经验", target: "失败是成功之母。", korean: "실패는 성공의 어머니입니다. (Shībài shì chénggōng zhī mǔ.)", options: ["失败是", "成功之", "母", "经验", "学习", "道理", "重要"] },
  { title: "미래 전망", subtitle: "Future Outlook", word: "未来", target: "未来属于有梦想的人。", korean: "미래는 꿈을 가진 사람들의 것입니다. (Wèilái shǔyú yǒu mèngxiǎng de rén.)", options: ["未来", "属于", "有梦想", "的人", "希望", "科技", "改变"] },
  { title: "글로벌 비즈니스", subtitle: "Global Business", word: "全球", target: "我们在全球拓展业务。", korean: "우리는 글로벌 시장에서 사업을 개척하고 있습니다. (Wǒmen zài quánqiú tuòzhǎn yèwù.)", options: ["我们", "在", "全球", "拓展业务", "市场", "跨国", "合作"] },
  { title: "최종 마스터 테스트", subtitle: "Final Language Test", word: "流利", target: "我现在能说流利的汉语。", korean: "저는 이제 유창한 중국어를 할 수 있습니다. (Wǒ xiànzài néng shuō liúlì de hànyǔ.)", options: ["我", "现在", "能说", "流利的", "汉语", "很好", "表达", "流畅"] }
];

interface CurriculumItem {
  word: string;
  target: string;
  korean: string;
  wordDecoys: string[];
  sentenceDecoys: string[];
  wordPieces: string[];
}

function applyEnglishVariation(topic: any, varIndex: number): CurriculumItem {
  let target = topic.target;
  let korean = topic.korean;
  let word = topic.word;
  
  const cleanTarget = target.endsWith('.') ? target.slice(0, -1) : (target.endsWith('?') ? target.slice(0, -1) : target);
  
  switch (varIndex) {
    case 1:
      target = `She said, "${cleanTarget}."`;
      korean = `그녀는 "${korean}"라고 말했습니다.`;
      break;
    case 2:
      target = `Do you think ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}?`;
      korean = `당신은 ${korean}라고 생각하나요?`;
      break;
    case 3:
      target = `I believe ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}.`;
      korean = `저는 ${korean}라고 믿습니다.`;
      break;
    case 4:
      target = `Probably, ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}.`;
      korean = `아마도, ${korean}`;
      break;
    case 5:
      target = `My friend said, "${cleanTarget}."`;
      korean = `제 친구가 "${korean}"라고 말했습니다.`;
      break;
    case 6:
      target = `Actually, ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}.`;
      korean = `사실, ${korean}`;
      break;
    case 7:
      target = `Everyone knows ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}.`;
      korean = `모두가 ${korean}라는 것을 알고 있습니다.`;
      break;
    case 8:
      target = `It is true that ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}.`;
      korean = `${korean}라는 것은 사실입니다.`;
      break;
    case 9:
      target = `We know that ${cleanTarget.charAt(0).toLowerCase() + cleanTarget.slice(1)}.`;
      korean = `우리는 ${korean}라는 것을 알고 있습니다.`;
      break;
    default:
      // Keep original
      break;
  }
  
  const wordsForPieces = target.replace(/[.,"?!"']/g, "").split(" ").filter(w => w.trim().length > 0);
  const wordPieces = Array.from(new Set([...wordsForPieces, ...topic.options])).slice(0, 10);
  
  const wordDecoys = ["Hello", "Goodbye", "Thank you", "Please", "Water", "Coffee", "Friend", "Happy", "Today", "Work"]
    .filter(w => w.toLowerCase() !== word.toLowerCase())
    .slice(0, 3);
    
  const sentenceDecoys = [
    "What is your name?",
    "Where is the bathroom?",
    "I would like to have lunch.",
    "Nice to meet you.",
    "Could you help me please?"
  ].filter(s => s.toLowerCase() !== target.toLowerCase())
    .slice(0, 3);
    
  return {
    word,
    target,
    korean,
    wordDecoys,
    sentenceDecoys,
    wordPieces
  };
}

function applyChineseVariation(topic: any, varIndex: number): CurriculumItem {
  let target = topic.target;
  let korean = topic.korean;
  let word = topic.word;
  
  let koreanText = korean;
  let pinyin = "";
  const match = korean.match(/\(([^)]+)\)/);
  if (match) {
    pinyin = match[1];
    koreanText = korean.replace(/\s*\([^)]+\)/g, "");
  }
  
  const cleanTarget = target.replace(/[。？！，“”"']/g, "");
  
  switch (varIndex) {
    case 1:
      target = `他觉得${cleanTarget}。`;
      koreanText = `그는 ${koreanText}라고 생각합니다.`;
      pinyin = `Tā juéde ${pinyin}`;
      break;
    case 2:
      target = `我听说${cleanTarget}。`;
      koreanText = `듣자하니 ${koreanText}라고 합니다.`;
      pinyin = `Wǒ tīngshuō ${pinyin}`;
      break;
    case 3:
      target = `你知道${cleanTarget}吗？`;
      koreanText = `당신은 ${koreanText}라는 것을 알고 있나요?`;
      pinyin = `Nǐ zhīdào ${pinyin} ma?`;
      break;
    case 4:
      target = `她说，"${cleanTarget}。"`;
      koreanText = `그녀는 "${koreanText}"라고 말했습니다.`;
      pinyin = `Tā shuō, "${pinyin}."`;
      break;
    case 5:
      target = `实际上，${cleanTarget}。`;
      koreanText = `사실은, ${koreanText}`;
      pinyin = `Shíjìshang, ${pinyin}`;
      break;
    case 6:
      target = `大家都知道${cleanTarget}。`;
      koreanText = `모두가 ${koreanText}라는 것을 압니다.`;
      pinyin = `Dàjiā dōu zhīdào ${pinyin}`;
      break;
    case 7:
      target = `我认为${cleanTarget}。`;
      koreanText = `제 생각에는 ${koreanText}`;
      pinyin = `Wǒ rènwéi ${pinyin}`;
      break;
    case 8:
      target = `听说，${cleanTarget}。`;
      koreanText = `듣기로는, ${koreanText}`;
      pinyin = `Tīngshuō, ${pinyin}`;
      break;
    case 9:
      target = `我的朋友说，"${cleanTarget}。"`;
      koreanText = `제 친구가 "${koreanText}"라고 말했습니다.`;
      pinyin = `Wǒ de péngyǒu shuō, "${pinyin}."`;
      break;
    default:
      // Keep original
      break;
  }
  
  const finalKorean = pinyin ? `${koreanText} (${pinyin})` : koreanText;
  
  const wordPieces = [...topic.options];
  const targetChars = target.replace(/[。？！，、]/g, "").split("");
  targetChars.forEach(char => {
    if (!wordPieces.includes(char) && wordPieces.length < 10) {
      wordPieces.push(char);
    }
  });
  
  const wordDecoys = ["你好", "谢谢", "再见", "咖啡", "热水", "睡觉", "吃饭", "学习", "老师", "학생"]
    .filter(w => w !== word)
    .slice(0, 3);
    
  const sentenceDecoys = [
    "现在几点？",
    "地铁站在哪里？",
    "这个包多少钱？",
    "我们一起吃晚饭吧。",
    "今天天气很好。"
  ].filter(s => s !== target)
    .slice(0, 3);
    
  return {
    word,
    target,
    korean: finalKorean,
    wordDecoys,
    sentenceDecoys,
    wordPieces: Array.from(new Set(wordPieces))
  };
}

export const VOCAB_DICTIONARY: Record<string, string> = {
  // English words
  "Hello": "안녕 / 안녕하세요",
  "name": "이름",
  "time": "시간",
  "family": "가족",
  "apple": "사과",
  "sunny": "화창한 날씨",
  "book": "책",
  "game": "게임",
  "shirt": "셔츠",
  "happy": "행복한",
  "wake": "일어나다/깨어나다",
  "coffee": "커피",
  "subway": "지하철",
  "left": "왼쪽",
  "price": "가격/가치",
  "phone": "전화",
  "dinner": "저녁 식사",
  "clean": "청소하다",
  "dog": "강아지/개",
  "exercise": "운동",
  "passport": "여권",
  "water": "물",
  "room": "방/객실",
  "table": "테이블/식탁",
  "car": "차/자동차",
  "work": "일하다/직장",
  "email": "이메일",
  "meeting": "회의",
  "slide": "슬라이드",
  "lunch": "점심 식사",
  "movie": "영화",
  "library": "도서관",
  "soccer": "축구",
  "news": "뉴스",
  "earth": "지구",
  "science": "과학",
  "history": "역사",
  "art": "미술/예술",
  "social": "소셜/사회적인",
  "life": "인생/삶",
  "piece": "조각",
  "weather": "날씨",
  "deal": "거래/합의",
  "solution": "해결책",
  "sorry": "미안한",
  "dream": "꿈",
  "learn": "배우다",
  "future": "미래",
  "global": "글로벌/세계적인",
  "test": "시험",

  // Chinese words
  "你好": "안녕하세요",
  "名字": "이름",
  "几点": "몇 시",
  "家人": "가족",
  "米饭": "밥",
  "晴天": "맑은 날",
  "看书": "책을 읽다",
  "喜欢": "좋아하다",
  "衣服": "옷",
  "高兴": "기쁘다/즐겁다",
  "起床": "일어나다",
  "咖啡": "커피",
  "地铁站": "지하철역",
  "往left": "왼쪽으로",
  "往左": "왼쪽으로",
  "多少钱": "얼마",
  "喂": "여보세요",
  "晚饭": "저녁 식사",
  "打扫": "청소하다",
  "小狗": "강아지",
  "运动": "운동",
  "护照": "여권",
  "热水": "따뜻한 물",
  "入住": "체크인/투숙",
  "订位": "예약",
  "租车": "렌터카",
  "同事": "동료",
  "邮件": "이메일",
  "开会": "회의하다",
  "PPT": "슬라이드/PPT",
  "午饭": "점심 식사",
  "电影": "영화",
  "图书馆": "도서관",
  "踢足球": "축구를 하다",
  "新闻": "뉴스",
  "地球": "지구",
  "科学": "과학",
  "古迹": "유적지",
  "艺术": "예술",
  "社交媒体": "소셜 미디어/SNS",
  "喝水": "물을 마시다",
  "马虎": "대충대충 하다",
  "泼冷水": "찬물을 끼얹다",
  "合作": "협력",
  "解决": "해결하다",
  "抱歉": "죄송하다",
  "目标": "목표",
  "经验": "경험",
  "未来": "미래",
  "全球": "글로벌/전 세계",
  "流利": "유창하다"
};

// Generate programmatically exactly 5 sections x 10 units x 5 lessons = 250 lessons per course
function generateCourseSections(course: 'en' | 'zh'): SectionNode[] {
  const topics = course === 'en' ? ENGLISH_TOPICS : CHINESE_TOPICS;
  const sections: SectionNode[] = [];

  const sectionNames = [
    { title: "왕기초 소통 마스터", subtitle: "기본적인 단어와 자기소개, 필수 표현을 마스터하는 첫 단추" },
    { title: "일상 생활 회화 정복", subtitle: "카페 주문, 대중교통 이용, 쇼핑 등 리얼 일상 표현" },
    { title: "여행 및 글로벌 비즈니스", subtitle: "공항, 호텔, 식당 예약과 직장 첫걸음 기초 실무" },
    { title: "학술 문화 및 토론 교양", subtitle: "영화, 도서, 과학 문명, 트렌드 토픽으로 생각 나누기" },
    { title: "원어민 수준의 고급 마스터", subtitle: "관용 표현, 비즈니스 협상 및 인생 목표 유창한 어필" }
  ];

  const shuffleArray = (arr: any[]) => {
    return [...arr].sort(() => Math.random() - 0.5);
  };

  for (let s = 1; s <= 5; s++) {
    const sName = sectionNames[s - 1];
    const sectionUnits: UnitNode[] = [];

    // 10 units per section
    for (let u = 1; u <= 10; u++) {
      const topicIndex = (s - 1) * 10 + (u - 1);
      const topic = topics[topicIndex];
      const unitNumber = topicIndex + 1;
      const unitLessons: LessonNode[] = [];

      const unitId = `sec${s}-u${u}`;

      // Generate a core 10-item curriculum for this unit using circular shifts of topics in this section
      const curriculum: CurriculumItem[] = [];
      for (let i = 0; i < 10; i++) {
        const tIndex = (s - 1) * 10 + ((u - 1 + i) % 10);
        const baseTopic = topics[tIndex];
        const item = course === 'en'
          ? applyEnglishVariation(baseTopic, i)
          : applyChineseVariation(baseTopic, i);
        curriculum.push(item);
      }

      // 5 lessons per unit
      for (let l = 1; l <= 5; l++) {
        let lessonTitle = "";
        let lessonSubtitle = "";
        let icon = "BookOpen";
        let xpReward = 15 + l * 5;
        let questions: Question[] = [];

        const isChinese = course === 'zh';

        if (l === 1) {
          lessonTitle = "어휘 훈련 (Vocabulary)";
          lessonSubtitle = `${topic.title}에 관한 핵심 단어 및 어휘 10문항 정복`;
          icon = "BookOpen";
          
          questions = curriculum.map((item, idx) => {
            const meanText = VOCAB_DICTIONARY[item.word] || item.word;
            return {
              id: `${course}_${unitId}_l${l}_q${idx}`,
              type: 'multiple-choice',
              prompt: `다음 의미에 알맞은 ${isChinese ? '중국어' : '영어'} 단어/어휘를 선택하세요.`,
              koreanMeaning: meanText,
              targetSentence: item.word,
              options: shuffleArray([item.word, ...item.wordDecoys]),
              answer: item.word,
              explanation: `'${item.word}'은(는) '${meanText}' 뜻을 가진 핵심 어휘입니다. 철자와 발음을 꼭 매칭하여 눈에 익혀 보세요!`
            };
          });

        } else if (l === 2) {
          lessonTitle = "실전 패턴 (Patterns)";
          lessonSubtitle = "다양한 문장 구조와 문장 공식의 퍼즐 조립 10문항";
          icon = "MessageCircle";
          
          questions = curriculum.map((item, idx) => ({
            id: `${course}_${unitId}_l${l}_q${idx}`,
            type: 'word-reorder',
            prompt: '제시된 단어 블록을 조립하여 올바른 표현을 완성하세요.',
            koreanMeaning: item.korean,
            targetSentence: item.target,
            options: item.wordPieces,
            answer: item.target,
            explanation: `이 문장('${item.target}')은 '${item.korean}'를 의미하는 어순 실전 패턴입니다. 각 단어 조각의 성분(주어, 동사, 보어/목적어) 어순에 맞춰 조립해 보세요.`
          }));

        } else if (l === 3) {
          lessonTitle = "상황 대화 (Dialogue)";
          lessonSubtitle = "상황별 원어민 티키타카 회화 표현 완벽 마스터 10문항";
          icon = "Coffee";
          
          questions = curriculum.map((item, idx) => ({
            id: `${course}_${unitId}_l${l}_q${idx}`,
            type: 'multiple-choice',
            prompt: '한국어 번역을 보고 알맞은 원어민 문장을 고르세요.',
            koreanMeaning: item.korean,
            targetSentence: item.target,
            options: shuffleArray([item.target, ...item.sentenceDecoys]),
            answer: item.target,
            explanation: `'${item.korean}'에 해당하는 올바른 표현은 '${item.target}'입니다. 원어민이 실생활에서 가장 빈번하고 어색하지 않게 주고받는 실전 대화 표현입니다.`
          }));

        } else if (l === 4) {
          lessonTitle = "구어 및 원어민 발음 (Pronunciation)";
          lessonSubtitle = "원어민 발음을 듣고 내 목소리로 완벽한 발음/성조 연습 10문항";
          icon = "Mic";
          
          questions = curriculum.map((item, idx) => ({
            id: `${course}_${unitId}_l${l}_q${idx}`,
            type: 'pronunciation',
            prompt: "마이크 버튼을 클릭하고 원어민 발음을 들은 후, 직접 소리내어 따라 말해 보세요.",
            koreanMeaning: item.korean,
            targetSentence: item.target,
            options: [],
            answer: item.target,
            explanation: `원어민의 강세, 인토네이션, 성조(중국어의 성조 변화)를 그대로 따라 하는 훈련입니다. '${item.target}'은 '${item.korean}' 뜻을 가집니다.`
          }));

        } else if (l === 5) {
          lessonTitle = "유닛 실전 테스트 (Test)";
          lessonSubtitle = "이 유닛에서 배운 모든 한글 번역, 단어 배열, 음성 퀴즈 10문항 종합 검정";
          icon = "Trophy";
          
          questions = curriculum.map((item, idx) => {
            // Mix of quiz types for final evaluation
            let qType: 'multiple-choice' | 'word-reorder' | 'pronunciation' = 'multiple-choice';
            let promptText = '문장에 어울리는 번역을 고르세요.';
            let opts = shuffleArray([item.target, ...item.sentenceDecoys]);
            let explanationText = `'${item.korean}'의 정답은 '${item.target}'입니다. 이 유닛에서 핵심적인 구조를 잘 복습해 보세요!`;
            
            if (idx >= 3 && idx <= 6) {
              qType = 'word-reorder';
              promptText = '단어 블록을 조립하여 올바른 표현을 만드세요.';
              opts = item.wordPieces;
              explanationText = `'${item.korean}'를 만들기 위해서는 단어 조각들을 정확하게 '${item.target}' 어순으로 배치하여 결합해야 합니다.`;
            } else if (idx >= 7) {
              qType = 'pronunciation';
              promptText = '최종 테스트: 문장을 원어민처럼 큰 목소리로 발음하세요.';
              opts = [];
              explanationText = `최종 실전 발음 검정입니다! '${item.target}' (${item.korean})를 막힘없이 자연스럽고 유창한 성조/억양으로 직접 뱉어내는 습관을 길러보세요!`;
            }
            
            return {
              id: `${course}_${unitId}_l${l}_q${idx}`,
              type: qType,
              prompt: promptText,
              koreanMeaning: item.korean,
              targetSentence: item.target,
              options: opts,
              answer: item.target,
              explanation: explanationText
            };
          });
        }

        unitLessons.push({
          id: `${unitId}-l${l}`,
          title: lessonTitle,
          subtitle: lessonSubtitle,
          icon: icon,
          xpReward: xpReward,
          questions: questions
        });
      }

      sectionUnits.push({
        id: unitId,
        number: u,
        title: `유닛 ${unitNumber}: ${topic.title}`,
        subtitle: topic.subtitle,
        lessons: unitLessons
      });
    }

    sections.push({
      id: `sec-${s}`,
      number: s,
      title: `섹션 ${s}: ${sName.title}`,
      subtitle: sName.subtitle,
      units: sectionUnits
    });
  }

  return sections;
}

export const ENGLISH_SECTIONS = generateCourseSections('en');
export const CHINESE_SECTIONS = generateCourseSections('zh');

export const BADGES: Badge[] = [
  {
    id: 'first_lesson',
    name: '배움의 시작',
    description: '첫 번째 학습 단계를 성공적으로 클리어했습니다!',
    icon: 'Award',
    color: 'from-blue-400 to-indigo-500'
  },
  {
    id: 'streak_3',
    name: '활활 불꽃',
    description: '3일 연속 로그인 및 학습 성실성을 입증하였습니다! 🔥',
    icon: 'Zap',
    color: 'from-amber-400 to-orange-500'
  },
  {
    id: 'xp_100',
    name: '칠리시 마스터',
    description: '누적 학습 경험치 100 XP를 달성했습니다. 대단해요!',
    icon: 'Sparkles',
    color: 'from-cyan-400 to-blue-600'
  },
  {
    id: 'bilingual',
    name: '양손의 마술사',
    description: '영어와 중국어 수업을 모두 최소 1개 이상 정복했습니다.',
    icon: 'Globe',
    color: 'from-violet-400 to-purple-600'
  }
];
