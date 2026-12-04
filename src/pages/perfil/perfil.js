document.addEventListener('DOMContentLoaded', async () => {
  const favoritos = JSON.parse(localStorage.getItem('favoritos')) || [];
  const avaliacoes = JSON.parse(localStorage.getItem('avaliacoes')) || {};
  const historico = JSON.parse(localStorage.getItem('historico')) || [];

  document.getElementById('stat-favoritos').textContent = favoritos.length;
  document.getElementById('stat-avaliados').textContent = Object.keys(avaliacoes).length;
  document.getElementById('stat-historico').textContent = historico.length;

  
  const listaHistorico = document.getElementById('lista-historico');
  const msgHistorico = document.getElementById('msg-historico-vazio');

  if (historico.length === 0) {
    listaHistorico.style.display = 'none';
    msgHistorico.style.display = 'block';
  } else {
    listaHistorico.innerHTML = historico.slice(0, 8).map(m => criarCard(m)).join('');
  }

 
  const listaAvaliados = document.getElementById('lista-avaliados');
  const msgAvaliados = document.getElementById('msg-avaliados-vazio');
  const idsAvaliados = Object.keys(avaliacoes);

  if (idsAvaliados.length === 0) {
    listaAvaliados.style.display = 'none';
    msgAvaliados.style.display = 'block';
  } else {
    const cards = [];
    for (const id of idsAvaliados.slice(0, 10)) {
      try {
        const movie = await getMovieDetails(id);
        if (movie && movie.id) {
          cards.push(criarCard(movie, avaliacoes[id].nota));
        }
      } catch (e) {
        console.error(e);
      }
    }
    listaAvaliados.innerHTML = cards.join('') || '<p class="msg-vazio">Erro ao carregar avaliações.</p>';
  }

  
  const listaFavoritos = document.getElementById('lista-favoritos-perfil');
  const msgFavoritos = document.getElementById('msg-favoritos-vazio');

  if (favoritos.length === 0) {
    listaFavoritos.style.display = 'none';
    msgFavoritos.style.display = 'block';
  } else {
    listaFavoritos.innerHTML = favoritos.slice(0, 8).map(m => criarCard(m)).join('');
  }
});

function criarCard(movie, notaUser = null) {
  const poster = getPosterUrl(movie.poster_path);
  const year = movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';
  const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : 'N/A';

  return `
    <a href="../filme/filme.html?id=${movie.id}" class="movie-card">
      <img src="${poster}" alt="${movie.title || ''}" loading="lazy"
           onerror="this.src='https://via.placeholder.com/300x450?text=Sem+Poster'">
      <div class="info">
        <div>${movie.title || 'Sem título'}</div>
        <div style="color:#a0a0b0; font-size:0.8rem;">${year} • ⭐ ${rating}</div>
        ${notaUser ? `<div class="nota-user">Sua nota: ${notaUser} ★</div>` : ''}
      </div>
    </a>
  `;
}