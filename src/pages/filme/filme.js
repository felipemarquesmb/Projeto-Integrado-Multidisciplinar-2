let notaSelecionada = 0;
let movieIdAtual = null;

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    document.getElementById('filme-titulo').textContent = 'Filme não encontrado';
    return;
  }

  movieIdAtual = id;

  const movie = await getMovieDetails(id);

  if (!movie || movie.success === false) {
    document.getElementById('filme-titulo').textContent = 'Erro ao carregar o filme';
    return;
  }

 
  document.getElementById('filme-titulo').textContent = movie.title || 'Sem título';
  document.getElementById('filme-ano').textContent = movie.release_date ? movie.release_date.substring(0, 4) : 'N/A';

  const runtime = movie.runtime || 0;
  const horas = Math.floor(runtime / 60);
  const minutos = runtime % 60;
  document.getElementById('filme-duracao').textContent = runtime ? `${horas}h ${minutos}min` : 'N/A';

  document.getElementById('filme-nota').innerHTML = `<i class="fas fa-star"></i> ${(movie.vote_average || 0).toFixed(1)}`;
  document.getElementById('filme-generos').textContent = formatGenres(movie.genres);
  document.getElementById('filme-sinopse').textContent = movie.overview || 'Sinopse não disponível.';

  
  const posterEl = document.getElementById('filme-poster');
  posterEl.src = getPosterUrl(movie.poster_path);
  posterEl.alt = movie.title;
  posterEl.onerror = function() {
    this.src = 'https://via.placeholder.com/300x450?text=Sem+Poster';
  };

  document.getElementById('filme-diretor').textContent = 'Informação de direção disponível em breve';
  document.getElementById('filme-elenco').innerHTML = `
    <div class="ator">Elenco principal<span>Disponível em breve</span></div>
  `;

  
  const semelhantes = await getSimilarMovies(id);
  const containerSem = document.getElementById('filmes-semelhantes');
  if (containerSem && semelhantes.length > 0) {
    containerSem.innerHTML = semelhantes.slice(0, 6).map(m => `
      <a href="filme.html?id=${m.id}" class="movie-card">
        <img src="${getPosterUrl(m.poster_path)}" alt="${m.title}"
             onerror="this.src='https://via.placeholder.com/300x450?text=Sem+Poster'">
        <div class="info">${m.title}</div>
      </a>
    `).join('');
  }

  salvarNoHistorico(movie);

  
  iniciarEstrelas();
  carregarAvaliacaoSalva(id);
  document.getElementById('btn-enviar-avaliacao')?.addEventListener('click', salvarAvaliacao);

  // Favoritar
  atualizarBotaoFavorito(id);
  document.getElementById('btn-favoritar')?.addEventListener('click', () => toggleFavorito(id, movie));
});


function iniciarEstrelas() {
  const estrelas = document.querySelectorAll('#estrelas i');

  estrelas.forEach(estrela => {
    estrela.addEventListener('mouseenter', () => {
      destacarEstrelas(parseInt(estrela.dataset.value), true);
    });
    estrela.addEventListener('mouseleave', () => {
      destacarEstrelas(notaSelecionada, false);
    });
    estrela.addEventListener('click', () => {
      notaSelecionada = parseInt(estrela.dataset.value);
      destacarEstrelas(notaSelecionada, false);
      document.getElementById('nota-texto').textContent =
        `Você selecionou ${notaSelecionada} estrela${notaSelecionada > 1 ? 's' : ''}`;
    });
  });
}

function destacarEstrelas(qtd, isHover = false) {
  document.querySelectorAll('#estrelas i').forEach(estrela => {
    const valor = parseInt(estrela.dataset.value);
    estrela.classList.remove('ativa', 'hover', 'fas');
    estrela.classList.add('far');

    if (valor <= qtd) {
      estrela.classList.remove('far');
      estrela.classList.add('fas');
      estrela.classList.add(isHover ? 'hover' : 'ativa');
    }
  });
}


function salvarAvaliacao() {
  if (notaSelecionada === 0) {
    alert('Selecione uma nota de 1 a 5 estrelas.');
    return;
  }

  const comentario = document.getElementById('comentario').value.trim();
  const avaliacao = {
    movieId: movieIdAtual,
    nota: notaSelecionada,
    comentario: comentario,
    data: new Date().toLocaleString('pt-BR')
  };

  let avaliacoes = JSON.parse(localStorage.getItem('avaliacoes')) || {};
  avaliacoes[movieIdAtual] = avaliacao;
  localStorage.setItem('avaliacoes', JSON.stringify(avaliacoes));

  document.getElementById('msg-sucesso').style.display = 'block';
  setTimeout(() => {
    document.getElementById('msg-sucesso').style.display = 'none';
  }, 3000);

  mostrarAvaliacaoSalva(avaliacao);
}

function carregarAvaliacaoSalva(id) {
  const avaliacoes = JSON.parse(localStorage.getItem('avaliacoes')) || {};
  const avaliacao = avaliacoes[id];
  if (!avaliacao) return;

  notaSelecionada = avaliacao.nota;
  destacarEstrelas(notaSelecionada);
  document.getElementById('comentario').value = avaliacao.comentario || '';
  document.getElementById('nota-texto').textContent =
    `Você avaliou com ${avaliacao.nota} estrela${avaliacao.nota > 1 ? 's' : ''}`;
  mostrarAvaliacaoSalva(avaliacao);
}

function mostrarAvaliacaoSalva(avaliacao) {
  const box = document.getElementById('minha-avaliacao');
  box.style.display = 'block';

  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += i <= avaliacao.nota
      ? '<i class="fas fa-star"></i> '
      : '<i class="far fa-star"></i> ';
  }
  document.getElementById('estrelas-readonly').innerHTML = html;
  document.getElementById('comentario-salvo').textContent = avaliacao.comentario || 'Sem comentário.';
  document.getElementById('data-avaliacao').textContent = `Avaliado em: ${avaliacao.data}`;
}


function getFavoritos() {
  return JSON.parse(localStorage.getItem('favoritos')) || [];
}

function toggleFavorito(id, movie) {
  let favoritos = getFavoritos();
  const index = favoritos.findIndex(f => String(f.id) === String(id));

  if (index >= 0) {
    favoritos.splice(index, 1);
  } else {
    favoritos.push({
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average
    });
  }

  localStorage.setItem('favoritos', JSON.stringify(favoritos));
  atualizarBotaoFavorito(id);
}

function atualizarBotaoFavorito(id) {
  const favoritos = getFavoritos();
  const esta = favoritos.some(f => String(f.id) === String(id));
  const btn = document.getElementById('btn-favoritar');
  const texto = document.getElementById('texto-favoritar');

  if (esta) {
    btn.classList.add('favoritado');
    texto.textContent = 'Remover dos favoritos';
  } else {
    btn.classList.remove('favoritado');
    texto.textContent = 'Favoritar';
  }
}


function salvarNoHistorico(movie) {
  let historico = JSON.parse(localStorage.getItem('historico')) || [];
  historico = historico.filter(m => String(m.id) !== String(movie.id));
  historico.unshift({
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average
  });
  historico = historico.slice(0, 20);
  localStorage.setItem('historico', JSON.stringify(historico));
}