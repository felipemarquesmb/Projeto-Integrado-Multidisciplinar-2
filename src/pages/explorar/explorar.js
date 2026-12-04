document.addEventListener('DOMContentLoaded', async () => {
  console.log('Explorar carregado');
  console.log('API_KEY disponível?', !!window.API_KEY);

  
  try {
    const iniciais = await getPopularMovies();
    console.log('Filmes iniciais:', iniciais.length);
    renderMoviesGrid('resultados-filmes', iniciais);
  } catch (err) {
    console.error('Erro ao carregar filmes iniciais:', err);
  }

 
  document.getElementById('btn-buscar')?.addEventListener('click', aplicarFiltros);
});

async function aplicarFiltros() {
  const container = document.getElementById('resultados-filmes');
  if (!container) return;

  container.innerHTML = '<p style="color:#a0a0b0; padding: 40px 0; text-align:center;">Buscando filmes...</p>';

  const filters = {
    genero: document.getElementById('filtro-genero')?.value || '',
    anoInicio: document.getElementById('ano-inicio')?.value || '',
    anoFim: document.getElementById('ano-fim')?.value || '',
    nota: document.getElementById('filtro-nota')?.value || '',
    duracao: document.getElementById('filtro-duracao')?.value || '',
    popularidade: document.getElementById('filtro-popularidade')?.value || ''
  };

  console.log('Filtros aplicados:', filters);

  try {
    const filmes = await discoverMovies(filters);
    console.log('Filmes retornados:', filmes.length);

    if (!filmes || filmes.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #a0a0b0;">
          <i class="fas fa-search" style="font-size: 2.5rem; margin-bottom: 16px; opacity: 0.5;"></i>
          <p>Nenhum filme encontrado com esses filtros.</p>
          <p style="font-size: 0.9rem; margin-top: 8px;">Tente alterar os critérios.</p>
        </div>
      `;
      return;
    }

    renderMoviesGrid('resultados-filmes', filmes);
  } catch (error) {
    console.error('Erro ao buscar filmes:', error);
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: #e50914;">
        <p>Erro ao buscar filmes. Verifique o console (F12).</p>
      </div>
    `;
  }
}

function renderMoviesGrid(containerId, movies) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = movies.map(movie => {
    const poster = getPosterUrl(movie.poster_path);
    const year = movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';
    const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

    return `
      <a href="../filme/filme.html?id=${movie.id}" class="movie-card">
        <div class="movie-poster">
          <img src="${poster}" alt="${movie.title}" loading="lazy"
               onerror="this.src='https://via.placeholder.com/300x450?text=Sem+Poster'">
          <div class="movie-rating">
            <i class="fas fa-star"></i> ${rating}
          </div>
        </div>
        <div class="movie-info">
          <h3 class="movie-title">${movie.title}</h3>
          <p class="movie-year">${year}</p>
        </div>
      </a>
    `;
  }).join('');
}