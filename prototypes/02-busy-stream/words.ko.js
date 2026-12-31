// The Korean words of the page. Written by a language model; nobody who speaks Korean has checked them yet.
export const words = {
  code: "ko", name: "한국어", title: "Stream Ride",
  lead: "자전거로 행성을 한 바퀴 돌아요. 만나는 것들을 찍어요. 아무도 안 보면 끝이에요.",
  begin: { keys: "아무 키나 누르면 방송이 시작돼요.", gamepad: "버튼을 누르면 방송이 시작돼요.", touch: "화면을 누르면 방송이 시작돼요." },
  lessons: { pedal: "페달을 밟아요! 왼쪽, 오른쪽, 왼쪽, 오른쪽.", aim: "염소를 보여 줘요!", thanks: "후원이 왔어요. 고맙다고 하세요!", brake: "이제 브레이크!", scream: "채팅이 놀려요. 소리쳐요!" },
  how: {
    keys: { pedal: "A와 D를 번갈아", aim: "마우스로 폰 방향을 돌려요", thanks: "스페이스 또는 클릭", brake: "S를 누르고 있기", scream: "스페이스 또는 클릭" },
    gamepad: { pedal: "양쪽 숄더 버튼을 번갈아", aim: "오른쪽 스틱으로 폰 방향을 돌려요", thanks: "아래 버튼", brake: "왼쪽 스틱을 아래로", scream: "아래 버튼" },
    touch: { pedal: "왼손 엄지로 L과 R을 번갈아", aim: "오른손 엄지로 드래그", thanks: "큰 버튼", brake: "브레이크를 누르고 있기", scream: "큰 버튼" },
  },
  hands: { keys: "A와 D는 페달, S는 브레이크, 마우스는 폰 방향, 스페이스나 클릭은 소리치기와 고맙다고 하기. 게임패드도 돼요.", gamepad: "숄더 버튼은 페달, 왼쪽 스틱은 브레이크, 오른쪽 스틱은 폰 방향, 아래 버튼은 소리치기와 고맙다고 하기.", touch: "L과 R은 페달, 오른손 엄지는 폰 방향, 큰 버튼은 소리치기와 고맙다고 하기." },
  placeholder: "초기 버전이에요. 모양, 소리, 채팅은 임시예요.",
  watching: "명 시청 중", live: "LIVE", off: "OFF", tunnel: "신호 없음", empty: "보조 배터리가 모두 비었어요. 빨리 달려요!", swap: "다음 폰",
  phones: ["", "폰이 깨졌어요. 다음 폰은 낡았어요.", "또 깨졌어요. 마지막은 태블릿이에요."], rescue: (name) => `${name} 님이 보조 배터리를 던져 줬어요!`, rescued: "친구들도 데려왔어요.", away: "금방 돌아올게요", brake: "브레이크",
  voice: { scream: "소리치기", thanks: "고마워요!", enough: "이만하면 됐어" }, bubble: { scream: "으아아아!", thanks: "고마워요!", bam: "쿵!" },
  gifts: [(name) => `${name} 님이 구독권 5개를 선물했어요!`, (name) => `${name} 님이 순무 하나를 후원했어요!`, (name) => `${name} 님이 염소에게 구독권을 선물했어요!`, (name) => `${name} 님이 양말 100켤레를 후원했어요!`], sayThanks: "고맙다고 하세요!",
  acts: {
    film: { goat: "염소를 3초 동안 찍어요!", fan: "팬을 3초 동안 찍어요!", soup: "수프를 3초 동안 찍어요!", puddle: "물웅덩이를 3초 동안 찍어요!", sunset: "노을을 3초 동안 찍어요!" },
    coast: "페달 금지! 그냥 굴러가요!", puddle: "물웅덩이를 지나가요!", rain: "비다! 폰을 흔들어 물기를 털어요!", rider: "염소가 타고 싶대요. 뒤에 앉아요!",
    train: "기차다! 브레이크!", sheep: "양 떼다! 멈추거나 소리쳐요!", scooter: "팬이 따라와요. 찍어 줘요!", ufo: "저게 뭐야? 찍어요!", rocket: "로켓이다! 찍어요!",
    eat: "수프 앞에 멈춰서 먹어요!", toilet: "배에서 꾸르륵! 화장실 앞에 멈춰요!", wind: "바람이다! 반대쪽으로 밟아요!", still: "도전: 멈춰서 가만히 있어요!", fast: "도전: 최대한 빨리 달려요!",
  },
  tape: "뭔가 떨어지려고 해요. 테이프로 감아요!", tapeHow: { keys: "A와 D를 번갈아. 뒤쪽을 찍어요!", gamepad: "숄더 버튼을 번갈아. 뒤쪽을 찍어요!", touch: "L과 R을 번갈아. 뒤쪽을 찍어요!" }, mended: "평생 가겠어요!", enough: "이만하면 됐어요.", comesOff: "안 됐네요. 떨어졌어요.",
  done: "성공!", missed: "늦었어요.", lost: { toilet: "늦었어요. 이런.", scooter: "손을 흔들며 지나가요.", train: "차단기에 부딪혔어요." },
  paused: "잠시 멈췄어요. 페달을 밟으면 계속해요.", sideways: "폰을 가로로 돌려 주세요.",
  ends: { bored: "이제 아무도 안 봐요", cracked: "폰 세 개가 모두 깨졌어요", arrived: "행성 한 바퀴 완주!" },
  score: "점수", newBest: "신기록!", numbers: (ride) => `최고 ${ride.most}명, 마지막 ${ride.viewers}명 시청. ${ride.length}m 중 ${ride.metres}m, 넘어진 횟수: ${ride.falls}${ride.tape ? `, 덕트 테이프 ${ride.tape}m` : ""}.`,
  pictures: "최고의 순간", kinds: { goat: "염소", fan: "팬", soup: "수프", puddle: "물웅덩이", sunset: "노을", rider: "승객", crash: "꽈당", sheep: "양", scooter: "스쿠터", train: "기차", ufo: "UFO", rocket: "로켓", tape: "덕트 테이프", party: "결승선" },
  album: (n, all) => `앨범: ${all}장 중 ${n}장`, fresh: "새 사진", noRoom: "앨범을 저장할 공간이 없어요.",
  best: "이 기기의 최고 기록", rides: (n) => `지금까지 ${n}번 탔어요`, falls: "꽈당", noStore: "이 브라우저는 점수를 저장하지 않아요.",
  again: "다시 타기", againHow: { keys: "스페이스로 다시 타요. M은 소리를 꺼요.", gamepad: "아래 버튼으로 다시 타요.", touch: "" }, unwritten: "이 기록은 저장되지 않았어요. 서버가 답하지 않아요.",
};

