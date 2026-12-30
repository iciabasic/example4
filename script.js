// 지역 탭과 필터: 조건에 맞는 여행지 카드만 표시
const tabs = document.querySelectorAll(".tab");
const cards = document.querySelectorAll(".card");

// 현재 선택한 조건 (지역 탭과 필터를 함께 적용)
let region = "all";
let selected = { theme: [], season: [] };

// 선택이 없으면 모두 통과, 있으면 하나라도 일치해야 통과
const matches = (values, wanted) =>
  wanted.length === 0 || wanted.some((value) => values.split(" ").includes(value));

function showCards() {
  cards.forEach((card) => {
    card.hidden = !(
      (region === "all" || card.dataset.region === region) &&
      matches(card.dataset.themes, selected.theme) &&
      matches(card.dataset.seasons, selected.season)
    );
  });
  document.querySelector(".no-result").hidden = [...cards].some((card) => !card.hidden);
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    region = tab.dataset.filter;
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    showCards();
  });
});

// 정렬 Dropdown
const sort = document.querySelector(".sort");
const sortToggle = sort.querySelector(".sort-toggle");
const sortMenu = sort.querySelector(".sort-menu");
const sortOptions = sortMenu.querySelectorAll("button");
const cardList = document.querySelector(".cards");

// 지역순은 지역 탭의 순서를 따름
const regions = [...tabs].map((tab) => tab.dataset.filter);
const byRank = (a, b) => a.dataset.rank - b.dataset.rank;
const cardName = (card) => card.querySelector("h3").textContent;
const sorters = {
  recommend: byRank,
  name: (a, b) => cardName(a).localeCompare(cardName(b), "ko"),
  region: (a, b) =>
    regions.indexOf(a.dataset.region) - regions.indexOf(b.dataset.region) || byRank(a, b),
};

function sortCards(key) {
  cardList.append(...[...cards].sort(sorters[key]));
}

function toggleSortMenu(open) {
  sortMenu.hidden = !open;
  sortToggle.setAttribute("aria-expanded", String(open));
}

sortToggle.addEventListener("click", () => toggleSortMenu(sortMenu.hidden));

sortOptions.forEach((option) => {
  option.addEventListener("click", () => {
    sortOptions.forEach((o) => o.setAttribute("aria-pressed", String(o === option)));
    sortToggle.textContent = `정렬: ${option.textContent}`;
    sortCards(option.dataset.sort);
    toggleSortMenu(false);
    sortToggle.focus();
  });
});

// 바깥 영역 클릭, ESC 키, 포커스가 벗어나면 닫기
document.addEventListener("click", (event) => {
  if (!sort.contains(event.target)) toggleSortMenu(false);
});
sort.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !sortMenu.hidden) {
    toggleSortMenu(false);
    sortToggle.focus();
  }
});
sort.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !sort.contains(event.relatedTarget)) toggleSortMenu(false);
});

sortCards("recommend"); // 처음에는 추천순

// dialog의 바깥 영역을 클릭하면 닫기 (안에서 드래그하다 밖에서 놓은 경우는 제외)
function closeOnOutsideClick(dialog) {
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (event) => {
    pressedOutside = event.target === dialog;
  });
  dialog.addEventListener("click", (event) => {
    if (pressedOutside && event.target === dialog) dialog.close();
  });
}

// 필터 Drawer (ESC 키는 dialog가 기본으로 처리)
const drawer = document.querySelector(".drawer");
const filterForm = drawer.querySelector("form");
const filterButton = document.querySelector(".filter-open");

filterButton.addEventListener("click", () => {
  // 적용하지 않고 닫았던 선택은 버리고, 적용된 조건을 다시 표시
  filterForm.querySelectorAll("input").forEach((input) => {
    input.checked = selected[input.name].includes(input.value);
  });
  drawer.showModal();
});

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(filterForm);
  selected = { theme: data.getAll("theme"), season: data.getAll("season") };

  const count = selected.theme.length + selected.season.length;
  filterButton.textContent = count ? `필터 (${count})` : "필터";

  showCards();
  drawer.close();
});

drawer.querySelector(".drawer-close").addEventListener("click", () => drawer.close());
closeOnOutsideClick(drawer);

// 상세 정보 Modal: 카드를 클릭하면 열기
const details = {
  "경복궁": {
    description: "1395년에 세워진 조선의 법궁(으뜸 궁궐)입니다. 넓은 마당과 전각, 연못이 어우러져 서울 도심에서 옛 왕궁의 모습을 만날 수 있습니다. 화요일은 정기 휴궁일입니다.",
    sights: ["광화문과 수문장 교대의식", "국가 행사를 치르던 근정전", "연못 위의 누각 경회루", "후원의 정자 향원정"],
    season: "봄(4~5월)과 가을(10~11월). 꽃과 단풍이 궁궐 풍경과 잘 어울립니다.",
  },
  "경포해변": {
    description: "강릉을 대표하는 동해안 해변입니다. 고운 백사장 뒤로 솔숲이 이어지고, 바로 곁에 잔잔한 경포호가 있어 바다와 호수를 함께 즐길 수 있습니다.",
    sights: ["백사장과 솔숲 산책로", "경포호 둘레길", "호수를 내려다보는 누각 경포대", "가까운 거리의 오죽헌"],
    season: "해수욕은 여름(7~8월), 경포호 벚꽃은 봄(4월 초)이 좋습니다.",
  },
  "설악산": {
    description: "속초, 인제, 양양, 고성에 걸친 산으로, 유네스코 생물권보전지역입니다. 뾰족한 바위 봉우리와 깊은 계곡이 이어져 계절마다 다른 풍경을 보여 줍니다.",
    sights: ["케이블카로 오르는 권금성", "거대한 바위 봉우리 울산바위", "계곡과 암벽이 어우러진 비선대", "설악산 자락의 사찰 신흥사"],
    season: "단풍이 드는 가을(9월 말~10월). 산불 조심 기간에는 일부 탐방로가 통제될 수 있습니다.",
  },
  "도담삼봉": {
    description: "단양팔경 가운데 하나로, 남한강 한가운데 세 개의 바위 봉우리가 솟아 있습니다. 가운데 봉우리 곁의 정자가 강물과 어우러져 한 폭의 그림 같은 풍경을 만듭니다.",
    sights: ["세 개의 바위 봉우리와 정자", "무지개 모양의 바위 석문", "남한강 유람선", "단양강 잔도와 만천하스카이워크"],
    season: "신록이 싱그러운 5~6월, 단풍이 드는 10월. 이른 아침에는 물안개를 볼 수도 있습니다.",
  },
  "전주 한옥마을": {
    description: "수백 채의 한옥이 모여 있는 전통 마을입니다. 골목을 걸으며 한복 체험과 전통 공예를 즐기고, 전주의 다양한 먹거리를 맛볼 수 있습니다.",
    sights: ["태조 이성계의 어진을 모신 경기전", "로마네스크 양식의 전동성당", "마을이 내려다보이는 오목대", "남부시장과 전주 음식"],
    season: "걷기 좋은 봄(4~5월)과 가을(9~10월).",
  },
  "감천문화마을": {
    description: "한국전쟁 때 피란민이 모여 살며 만들어진 산비탈 마을입니다. 계단식으로 늘어선 색색의 집과 골목 곳곳의 예술 작품이 눈길을 끕니다. 주민이 사는 곳이니 조용히 둘러보세요.",
    sights: ["마을 전체가 보이는 전망대", "어린 왕자와 사막여우 조형물", "골목 벽화와 설치 미술", "작은 공방과 카페"],
    season: "날씨가 온화한 봄과 가을. 해 질 무렵의 풍경도 아름답습니다.",
  },
  "동궁과 월지": {
    description: "신라 왕궁의 별궁 터로, 문무왕 때인 674년에 연못을 만들었습니다. 발굴 조사 뒤 복원한 누각이 연못에 비치는 야경으로 유명합니다.",
    sights: ["연못에 비치는 누각 야경", "연못을 한 바퀴 도는 산책로", "가까운 첨성대", "월정교와 국립경주박물관"],
    season: "봄(4월)과 가을(10월). 해가 진 직후에 방문하면 좋습니다.",
  },
  "성산일출봉": {
    description: "바닷속 화산 폭발로 만들어진 화산체로, 유네스코 세계자연유산에 속합니다. 정상까지 계단을 따라 오르면 넓은 분화구와 제주 동쪽 바다를 볼 수 있습니다.",
    sights: ["정상의 분화구", "일출 명소로 알려진 정상 전망", "해녀의 물질 공연", "가까운 광치기해변"],
    season: "유채꽃이 피는 봄(3~4월)과 하늘이 맑은 가을(9~10월).",
  },
};

const modal = document.querySelector(".modal");
const find = (selector) => modal.querySelector(selector);

cards.forEach((card) => {
  card.addEventListener("click", () => {
    const name = card.querySelector("h3").textContent;
    const image = card.querySelector("img");
    const info = details[name];

    find(".modal-image").src = image.getAttribute("src");
    find(".modal-image").alt = image.alt;
    find(".modal-region").textContent = card.querySelector(".region").textContent;
    find("#modal-title").textContent = name;
    find(".modal-description").textContent = info.description;
    find(".modal-sights").replaceChildren(
      ...info.sights.map((sight) => {
        const item = document.createElement("li");
        item.textContent = sight;
        return item;
      })
    );
    find(".modal-season").textContent = info.season;

    modal.showModal();
    find(".modal-scroll").scrollTop = 0;
  });
});

// 닫기: 닫기 버튼, 바깥 영역 클릭 (ESC 키는 dialog가 기본으로 처리)
find(".modal-close").addEventListener("click", () => modal.close());

closeOnOutsideClick(modal);

// 관심 여행지 하트 버튼과 Toast 알림
const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer); // 연달아 누르면 마지막 알림부터 다시 3초
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}

cards.forEach((card) => {
  const like = document.createElement("button");
  like.type = "button";
  like.className = "like";
  like.setAttribute("aria-label", `${cardName(card)} 관심 여행지`);
  like.setAttribute("aria-pressed", "false");
  like.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.7-9.5-9.3C1 8.3 3.2 4.5 7 4.5c2.1 0 3.8 1.1 5 2.9 1.2-1.8 2.9-2.9 5-2.9 3.8 0 6 3.800 4.5 7.200C19.500 16.300 12 21 12 21z"/></svg>';

  like.addEventListener("click", (event) => {
    event.stopPropagation(); // 상세 정보 Modal은 열지 않음
    const liked = like.getAttribute("aria-pressed") !== "true";
    like.setAttribute("aria-pressed", String(liked));
    showToast(liked ? "관심 여행지에 추가되었습니다." : "관심 여행지에서 제거되었습니다.");
  });

  card.append(like);
});

// 여행자 후기 Carousel: 화살표를 누르면 카드 한 개씩 이동
const track = document.querySelector(".carousel-track");
const prevButton = document.querySelector(".carousel-button.prev");
const nextButton = document.querySelector(".carousel-button.next");
let reviewIndex = 0;
let scrollTimer;

const reviewStep = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
const lastIndex = () => Math.round((track.scrollWidth - track.clientWidth) / reviewStep());

function updateArrows() {
  prevButton.disabled = reviewIndex <= 0;
  nextButton.disabled = reviewIndex >= lastIndex();
}

function moveReview(direction) {
  reviewIndex = Math.min(Math.max(reviewIndex + direction, 0), lastIndex());
  track.scrollTo({ left: reviewIndex * reviewStep() });
  updateArrows();
}

prevButton.addEventListener("click", () => moveReview(-1));
nextButton.addEventListener("click", () => moveReview(1));

// 손가락으로 넘긴 경우에도 현재 위치를 맞춤
track.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => {
    reviewIndex = Math.round(track.scrollLeft / reviewStep());
    updateArrows();
  }, 150);
});

window.addEventListener("resize", () => {
  reviewIndex = Math.min(reviewIndex, lastIndex());
  track.scrollTo({ left: reviewIndex * reviewStep(), behavior: "instant" });
  updateArrows();
});

updateArrows();

// 도움말 Tooltip: 마우스를 올리거나 키보드로 포커스하면 표시
const helpIcon = document.querySelector(".help-icon");
const tooltip = document.querySelector(".tooltip");
const showTooltip = (show) => tooltip.classList.toggle("show", show);

helpIcon.addEventListener("mouseenter", () => showTooltip(true));
helpIcon.addEventListener("mouseleave", () => showTooltip(false));
helpIcon.addEventListener("focus", () => {
  if (helpIcon.matches(":focus-visible")) showTooltip(true);
});
helpIcon.addEventListener("blur", () => showTooltip(false));
