// ==================== API 설정 ====================

// TMDB API 설정
const API_CONFIG = {
    baseURL: 'https://api.themoviedb.org/3',
    imageBaseURL: 'https://image.tmdb.org/t/p',
    apiKey: 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1Y2JmMmUzZjZjYWQyZTU2MGJlNzAwYTZiMTk2OTM1YyIsIm5iZiI6MTc2NzY4NTU1NS4yMDEsInN1YiI6IjY5NWNiZGIzY2Y3NGVmMTVlNmRkMDU4MSIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.VqZhzR5LyTPzaP0g8VR8jYujU5_atWugYTAynCs2hC4'
};

// ==================== DOM 요소 선택 ====================

// 주요 DOM 요소들
const movieGrid = document.getElementById('movieGrid');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const header = document.querySelector('.header');

// ==================== 유틸리티 함수 ====================

/**
 * 평점을 포맷팅 (소수점 1자리)
 * @param {number} rating - 평점
 * @returns {string} - 포맷팅된 평점
 */
function formatRating(rating) {
    return rating.toFixed(1);
}

/**
 * 이미지 URL 생성
 * @param {string} path - 이미지 경로
 * @param {string} size - 이미지 크기 (w500, original 등)
 * @returns {string} - 완전한 이미지 URL
 */
function getImageURL(path, size = 'w500') {
    if (!path) {
        // 이미지가 없을 경우 기본 플레이스홀더
        return 'https://via.placeholder.com/500x750/2a2a2a/ffffff?text=No+Poster';
    }
    return `${API_CONFIG.imageBaseURL}/${size}${path}`;
}

/**
 * 로딩 상태 표시/숨김
 * @param {boolean} isLoading - 로딩 중 여부
 */
function setLoading(isLoading) {
    if (isLoading) {
        loadingSpinner.style.display = 'flex';
        movieGrid.style.display = 'none';
        errorMessage.style.display = 'none';
    } else {
        loadingSpinner.style.display = 'none';
        movieGrid.style.display = 'grid';
    }
}

/**
 * 에러 메시지 표시
 * @param {boolean} show - 표시 여부
 */
function showError(show) {
    if (show) {
        errorMessage.style.display = 'block';
        loadingSpinner.style.display = 'none';
        movieGrid.style.display = 'none';
    } else {
        errorMessage.style.display = 'none';
    }
}

// ==================== API 호출 함수 ====================

/**
 * 인기 영화 데이터 가져오기
 * @param {number} page - 페이지 번호 (기본값: 1)
 * @param {string} language - 언어 코드 (기본값: 'ko-KR')
 * @param {string} region - 지역 코드 (기본값: 'KR')
 * @returns {Promise<Array>} - 영화 데이터 배열
 */
async function fetchPopularMovies(page = 1, language = 'ko-KR', region = 'KR') {
    try {
        // 쿼리 파라미터 구성
        const params = new URLSearchParams({
            language: language,
            page: page.toString(),
            region: region
        });

        const url = `${API_CONFIG.baseURL}/movie/popular?${params.toString()}`;
        console.log('API 요청 URL:', url);

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${API_CONFIG.apiKey}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log('API 응답 데이터:', data);
        return data.results || [];
    } catch (error) {
        console.error('API 호출 오류:', error);
        throw error;
    }
}

// ==================== UI 렌더링 함수 ====================

/**
 * 영화 카드 HTML 생성
 * @param {Object} movie - 영화 데이터
 * @param {number} rank - 순위
 * @returns {string} - 카드 HTML
 */
function createMovieCard(movie, rank) {
    const imageURL = getImageURL(movie.poster_path);
    const rating = formatRating(movie.vote_average);

    return `
        <div class="movie-card">
            <div class="movie-image-container">
                <!-- 순위 배지 -->
                <div class="rank-badge">#${rank}</div>
                
                <!-- 영화 포스터 -->
                <img 
                    src="${imageURL}" 
                    alt="${movie.title}"
                    class="movie-image"
                    loading="lazy"
                >
            </div>
            
            <!-- 영화 정보 -->
            <div class="movie-info">
                <h3 class="movie-title">${movie.title}</h3>
                <div class="movie-rating">
                    <span class="rating-icon">⭐</span>
                    <span>${rating}</span>
                </div>
            </div>
        </div>
    `;
}

/**
 * 영화 그리드 렌더링
 * @param {Array} movies - 영화 데이터 배열
 */
function renderMovieGrid(movies) {
    // 그리드 초기화
    movieGrid.innerHTML = '';

    // 각 영화에 대해 카드 생성 (TOP 20만 표시)
    movies.slice(0, 20).forEach((movie, index) => {
        const rank = index + 1;
        const cardHTML = createMovieCard(movie, rank);
        movieGrid.innerHTML += cardHTML;
    });
}

// ==================== 메인 로직 ====================

/**
 * 인기 영화 데이터 로드 및 표시
 */
async function loadPopularMovies() {
    try {
        // 로딩 시작
        setLoading(true);
        showError(false);

        // API 호출
        const movies = await fetchPopularMovies();

        // 데이터 확인
        if (!movies || movies.length === 0) {
            throw new Error('데이터가 없습니다');
        }

        // 그리드 렌더링
        renderMovieGrid(movies);

        // 로딩 종료
        setLoading(false);

        console.log(`${movies.length}개의 영화 데이터 로드 완료`);
    } catch (error) {
        console.error('데이터 로드 실패:', error);
        // API 호출 실패 시 모든 UI 숨김 (빈 화면 유지)
        loadingSpinner.style.display = 'none';
        movieGrid.style.display = 'none';
        errorMessage.style.display = 'none';
    }
}

// ==================== 스크롤 이벤트 ====================

/**
 * 스크롤 시 헤더 스타일 변경
 */
function handleScroll() {
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
}

// 스크롤 이벤트 리스너 (throttle 적용)
let scrollTimeout;
window.addEventListener('scroll', () => {
    if (scrollTimeout) {
        clearTimeout(scrollTimeout);
    }
    scrollTimeout = setTimeout(handleScroll, 10);
});

// ==================== 초기화 ====================

/**
 * 앱 초기화
 */
function initApp() {
    console.log('🎬 Netflix-Style 인기 영화 순위 앱 시작');
    console.log('API 설정:', API_CONFIG);

    // 인기 영화 데이터 로드
    loadPopularMovies();
}

// DOM 로드 완료 후 앱 초기화
document.addEventListener('DOMContentLoaded', initApp);

// ==================== 개발자 도구용 함수 ====================

// 전역 함수로 노출 (디버깅용)
window.reloadData = loadPopularMovies;
window.API_CONFIG = API_CONFIG;

console.log('💡 개발자 도구 팁:');
console.log('  - window.reloadData() : 데이터 다시 로드');
console.log('  - window.API_CONFIG : API 설정 확인');
