// ==========================
// API SETUP
// ==========================
const apiKey = "3cd4e6ad937853a550dc4c44c1c92a6f";  // <-- Replace with your TMDb API key
const baseUrl = "https://api.themoviedb.org/3";

// Emotion to TMDb genre mapping
const emotionGenreMap = {
    Happy: 35,          // Comedy
    Sad: 18,            // Drama
    Romantic: 10749,    // Romance
    Thriller: 53,       // Thriller
    Motivated: 28,      // Action
    Adventurous: 12,    // Adventure
    Chill: 16,          // Animation
    MindBlown: 878,     // Sci-Fi
    Lonely: 9648,       // Mystery
    Nostalgic: 36,      // History
    Angry: 80,          // Crime
    Curious: 14,        // Fantasy
    Inspired: 99,       // Documentary
    Fearful: 27,        // Horror
    Confused: 10751,    // Family
    Excited: 53         // Thriller
};

// References
const stickers = document.querySelectorAll('.sticker-box');
const moviesGrid = document.getElementById('movies-grid');
const seeMoreBtn = document.getElementById('see-more-btn');
const surpriseBtn = document.getElementById('surprise-btn');

let currentMovies = [];
let displayedCount = 0;

// ==========================
// FUNCTION: Fetch Movies by Genre
// ==========================
async function fetchMoviesByGenre(genreId, count=20) {
    try {
        const url = `${baseUrl}/discover/movie?api_key=${apiKey}&with_genres=${genreId}&sort_by=popularity.desc`;
        const res = await fetch(url);
        const data = await res.json();
        return data.results.slice(0, count).map(movie => ({
            title: movie.title,
            poster: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
            link: `https://www.themoviedb.org/movie/${movie.id}`
        }));
    } catch(err) {
        console.error("Error fetching movies:", err);
        return [];
    }
}

// ==========================
// FUNCTION: Display Movies
// ==========================
function displayMovies(movies, start=0, count=10) {
    moviesGrid.innerHTML = "";
    const slice = movies.slice(start, start+count);
    slice.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.innerHTML = `<a href="${movie.link}" target="_blank">
                            <img src="${movie.poster}" alt="${movie.title}">
                            <p>${movie.title}</p>
                          </a>`;
        moviesGrid.appendChild(card);
    });
    displayedCount = slice.length;
    if (movies.length > displayedCount) seeMoreBtn.style.display = 'block';
    else seeMoreBtn.style.display = 'none';
}

// ==========================
// STICKER CLICK
// ==========================
stickers.forEach(sticker => {
    sticker.addEventListener('click', async () => {
        const emotion = sticker.dataset.emotion;
        const genreId = emotionGenreMap[emotion];
        currentMovies = await fetchMoviesByGenre(genreId, 20);
        displayMovies(currentMovies);
        document.getElementById('movies-section').scrollIntoView({behavior:"smooth"});
    });
});

// ==========================
// SEE MORE BUTTON
// ==========================
seeMoreBtn.addEventListener('click', () => {
    const remaining = currentMovies.slice(displayedCount, displayedCount + 10);
    remaining.forEach(movie => {
        const card = document.createElement('div');
        card.className = 'movie-card';
        card.innerHTML = `<a href="${movie.link}" target="_blank">
                            <img src="${movie.poster}" alt="${movie.title}">
                            <p>${movie.title}</p>
                          </a>`;
        moviesGrid.appendChild(card);
    });
    displayedCount += remaining.length;
    if (displayedCount >= currentMovies.length) seeMoreBtn.style.display = 'none';
});

// ==========================
// SURPRISE ME BUTTON
// ==========================
surpriseBtn.addEventListener('click', async () => {
    // Flatten all genres and pick random
    const genreIds = Object.values(emotionGenreMap);
    const randomGenre = genreIds[Math.floor(Math.random() * genreIds.length)];
    const movies = await fetchMoviesByGenre(randomGenre, 20);
    const randomMovie = movies[Math.floor(Math.random() * movies.length)];
    currentMovies = [randomMovie];
    displayMovies(currentMovies, 0, 1);
    document.getElementById('movies-section').scrollIntoView({behavior:"smooth"});
});
// References for poll
const pollSelect = document.getElementById('poll-select');
const pollMoviesContainer = document.getElementById('poll-movies');
const voteBtn = document.getElementById('vote-btn');
const pollResult = document.getElementById('poll-result');

let pollOptions = [];      // Movies for poll
let selectedMovie = null;  // Movie user selects

// Function to display poll movies and dropdown
function loadPoll(movies) {
    pollMoviesContainer.innerHTML = '';
    pollSelect.innerHTML = '<option value="">-- Select Movie --</option>'; // reset dropdown
    pollOptions = movies.slice(0, 5); // top 5 for poll

    pollOptions.forEach(movie => {
        // Poster cards
        const div = document.createElement('div');
        div.className = 'poll-movie';
        div.innerHTML = `<img src="${movie.poster}" alt="${movie.title}"><p>${movie.title}</p>`;

        div.addEventListener('click', () => {
            document.querySelectorAll('.poll-movie').forEach(m => m.classList.remove('selected'));
            div.classList.add('selected');
            selectedMovie = movie.title;
            pollSelect.value = movie.title; // sync dropdown
        });

        pollMoviesContainer.appendChild(div);

        // Dropdown options
        const option = document.createElement('option');
        option.value = movie.title;
        option.text = movie.title;
        pollSelect.appendChild(option);
    });

    // Sync dropdown with poster click
    pollSelect.addEventListener('change', () => {
        selectedMovie = pollSelect.value;
        document.querySelectorAll('.poll-movie').forEach(m => m.classList.remove('selected'));
        const card = Array.from(document.querySelectorAll('.poll-movie'))
                     .find(c => c.querySelector('p').innerText === selectedMovie);
        if (card) card.classList.add('selected');
    });
}

// Load poll on page load
(async function initPoll() {
    const genreIds = Object.values(emotionGenreMap);
    let allMovies = [];

    for (let i = 0; i < 5; i++) {
        const randomGenre = genreIds[Math.floor(Math.random() * genreIds.length)];
        const movies = await fetchMoviesByGenre(randomGenre, 5); // fetch 5 movies per genre
        allMovies.push(...movies);
    }

    allMovies = allMovies.sort(() => 0.5 - Math.random()).slice(0, 5);
    loadPoll(allMovies);
})();

// Vote button logic with shareable link
voteBtn.addEventListener('click', () => {
    if (!selectedMovie) {
        alert('Please select a movie first!');
        return;
    }
    pollResult.innerHTML = `You voted for: <b>${selectedMovie}</b>`;

    // Generate shareable link
    const baseUrl = window.location.href.split('#')[0]; // current page
    const shareUrl = `${baseUrl}?pollVote=${encodeURIComponent(selectedMovie)}`;
    pollResult.innerHTML += `<br><a href="${shareUrl}" target="_blank" style="color:#e50914;">Share your vote</a>`;
});