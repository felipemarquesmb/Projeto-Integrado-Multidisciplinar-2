document.addEventListener('DOMContentLoaded', () => {
  const favoritos = JSON.parse(localStorage.getItem('favoritos')) || [];
  const container = document.getElementById('lista-favoritos');
  const msgVazio = document.getElementById('msg-vazio');

  if (favoritos.length === 0) {
    if (container) container.style.display = 'none';
    if (msgVazio) msgVazio.style.display = 'block';
    return;
  }

  if (msgVazio) msgVazio.style.display = 'none';
  if (container) {
    container.style.display = 'grid';
    container.innerHTML = favoritos.map(movie => {
      const poster = getPosterUrl(movie.poster_path);
      const year = movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';
      const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

      return `
        <a href="../filme/filme.html?id=${movie.id}" class="movie-card">
          <div class="movie-poster">
            <img src="${poster}" alt="${movie.title}" loading="lazy">
            <div class="movie-rating"><i class="fas fa-star"></i> ${rating}</div>
          </div>
          <div class="movie-info">
            <h3 class="movie-title">${movie.title}</h3>
            <p class="movie-year">${year}</p>
          </div>
        </a>
      `;
    }).join('');
  }
});