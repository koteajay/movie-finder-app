// Enhanced Movie Search with Landing Page
const form = document.querySelector("#form");
const loader = document.querySelector("#loader");
const results = document.querySelector("#results");
const searchInput = document.querySelector("#text");
const themeToggle = document.querySelector("#theme-toggle");
const resultsSection = document.querySelector("#results-section");
const resultsTitle = document.querySelector("#results-title");

// Button references
const randomBtn = document.querySelector("#random-btn");
const trendingBtn = document.querySelector("#trending-btn");
const topRatedBtn = document.querySelector("#top-rated-btn");

// API Configuration
const API_KEY = "c47184553e058b7c3110d774ac2d6723";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const LOGO_BASE_URL = "https://image.tmdb.org/t/p/w45";

// Event Listeners
form.addEventListener("submit", (e) => {
  e.preventDefault();
  GetMovies();
});

if (randomBtn) randomBtn.addEventListener("click", () => GetRandomMovies());
if (trendingBtn) trendingBtn.addEventListener("click", () => GetTrendingMovies());
if (topRatedBtn) topRatedBtn.addEventListener("click", () => GetTopRatedMovies());

// Main search function
const GetMovies = async () => {
  const userSearch = searchInput.value.trim();
  
  if (!userSearch) {
    showError("Please enter a movie title to search.");
    return;
  }

  showResultsSection("Search Results");
  showLoader(true);
  clearResults();

  try {
    const config = {
      params: {
        api_key: API_KEY,
        query: userSearch,
      },
    };
    
    const res = await axios(`${BASE_URL}/search/movie`, config);
    
    if (res.data.results && res.data.results.length > 0) {
      await display(res.data.results);
    } else {
      showNoResults(`No movies found for "${userSearch}"`);
    }
    
  } catch (err) {
    console.error("Error fetching movies:", err);
    showError("Failed to fetch movies. Please check your internet connection and try again.");
  } finally {
    showLoader(false);
  }
};

// Random movies function
const GetRandomMovies = async () => {
  showResultsSection("Random Movie Recommendations");
  showLoader(true);
  clearResults();

  try {
    const randomPage = Math.floor(Math.random() * 500) + 1;
    
    const config = {
      params: {
        api_key: API_KEY,
        page: randomPage,
        sort_by: 'popularity.desc',
        'vote_count.gte': 100,
        'vote_average.gte': 6.0,
      },
    };
    
    const res = await axios(`${BASE_URL}/discover/movie`, config);
    
    if (res.data.results && res.data.results.length > 0) {
      const shuffled = res.data.results.sort(() => 0.5 - Math.random());
      const randomMovies = shuffled.slice(0, Math.floor(Math.random() * 7) + 6);
      await display(randomMovies);
    } else {
      showNoResults("No random movies found");
    }
    
  } catch (err) {
    console.error("Error fetching random movies:", err);
    showError("Failed to fetch random movies. Please try again.");
  } finally {
    showLoader(false);
  }
};

// Trending movies function
const GetTrendingMovies = async () => {
  showResultsSection("Trending Movies This Week");
  showLoader(true);
  clearResults();

  try {
    const config = {
      params: {
        api_key: API_KEY,
      },
    };
    
    const res = await axios(`${BASE_URL}/trending/movie/week`, config);
    
    if (res.data.results && res.data.results.length > 0) {
      await display(res.data.results.slice(0, 12));
    } else {
      showNoResults("No trending movies found");
    }
    
  } catch (err) {
    console.error("Error fetching trending movies:", err);
    showError("Failed to fetch trending movies. Please try again.");
  } finally {
    showLoader(false);
  }
};

// Top rated movies function
const GetTopRatedMovies = async () => {
  showResultsSection("Top Rated Movies");
  showLoader(true);
  clearResults();

  try {
    const config = {
      params: {
        api_key: API_KEY,
        sort_by: 'vote_average.desc',
        'vote_count.gte': 1000,
        page: 1,
      },
    };
    
    const res = await axios(`${BASE_URL}/discover/movie`, config);
    
    if (res.data.results && res.data.results.length > 0) {
      await display(res.data.results.slice(0, 12));
    } else {
      showNoResults("No top rated movies found");
    }
    
  } catch (err) {
    console.error("Error fetching top rated movies:", err);
    showError("Failed to fetch top rated movies. Please try again.");
  } finally {
    showLoader(false);
  }
};

// Display movies function
const display = async (movies) => {
  clearResults();
  
  try {
    const providers = await Promise.all(
      movies.map(movie => getProvider(movie.id))
    );

    movies.forEach((movie, index) => {
      const provider = providers[index];
      const year = movie.release_date ? movie.release_date.split("-")[0] : "N/A";
      const overview = movie.overview 
        ? (movie.overview.length > 100 ? movie.overview.substring(0, 100) + "..." : movie.overview)
        : "No description available";

      const providerHtml = createProviderHtml(provider);
      
      const card = document.createElement("div");
      card.className = "movie-card";

      card.innerHTML = `
        <div class="movie-poster">
          <img src="${movie.poster_path ? IMAGE_BASE_URL + movie.poster_path : 'https://via.placeholder.com/300x450?text=No+Image'}" 
               alt="${movie.title}"
               onerror="this.src='https://via.placeholder.com/300x450?text=No+Image'" />
        </div>
        <div class="movie-info">
          <div class="movie-title" title="${movie.title}">${movie.title}</div>
          <div class="movie-meta">
            <span class="year">${year}</span>
            <span class="rating">⭐ ${movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}</span>
            <span class="quality">HD</span>
          </div>
          <div class="movie-overview" title="${movie.overview || 'No description available'}">${overview}</div>
          ${providerHtml}
        </div>
      `;

      // Add click handler for movie details (optional)
      card.addEventListener('click', () => {
        console.log('Movie clicked:', movie.title);
        // You can add modal or redirect to movie details here
      });

      results.appendChild(card);
    });

    // Animate cards in
    setTimeout(() => {
      const cards = results.querySelectorAll('.movie-card');
      cards.forEach((card, index) => {
        setTimeout(() => {
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          card.style.transition = 'all 0.5s ease';
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        }, index * 100);
      });
    }, 100);

  } catch (error) {
    console.error("Error displaying movies:", error);
    showError("Error displaying movie results.");
  }
};

// Get provider information
const getProvider = async (movieId) => {
  try {
    const config = {
      params: {
        api_key: API_KEY,
      },
    };
    
    const res = await axios(`${BASE_URL}/movie/${movieId}/watch/providers`, config);
    const indianData = res.data.results?.IN;

    if (!indianData || !indianData.flatrate || indianData.flatrate.length === 0) {
      return [];
    }

    return indianData.flatrate.map(provider => ({
      name: provider.provider_name,
      logo: LOGO_BASE_URL + provider.logo_path,
    }));
    
  } catch (error) {
    console.error(`Error fetching providers for movie ${movieId}:`, error);
    return [];
  }
};

// Create provider HTML
const createProviderHtml = (providers) => {
  if (!Array.isArray(providers) || providers.length === 0) {
    return '<div class="no-providers">No streaming info available</div>';
  }

  let providerHtml = '<div class="provider-logos">';
  providers.forEach(provider => {
    providerHtml += `
      <img src="${provider.logo}" 
           alt="${provider.name}" 
           title="Available on ${provider.name}"
           onerror="this.style.display='none'" />
    `;
  });
  providerHtml += "</div>";
  
  return providerHtml;
};

// Utility functions
const showResultsSection = (title) => {
  if (resultsSection) {
    resultsSection.style.display = "block";
    if (resultsTitle) {
      resultsTitle.textContent = title;
    }
    // Smooth scroll to results
    setTimeout(() => {
      resultsSection.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  }
};

const showLoader = (show) => {
  if (loader) {
    loader.style.display = show ? "block" : "none";
  }
};

const clearResults = () => {
  if (results) {
    results.innerHTML = "";
  }
};

const showError = (message) => {
  if (results) {
    results.innerHTML = `
      <div class="error-message">
        <div style="font-size: 3rem; margin-bottom: 1rem;">😞</div>
        <p>${message}</p>
      </div>
    `;
  }
};

const showNoResults = (message) => {
  if (results) {
    results.innerHTML = `
      <div class="no-results">
        <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
        <p>${message}</p>
        <p style="font-size: 0.9rem; opacity: 0.7; margin-top: 1rem;">
          Try searching for something else or explore our recommendations above
        </p>
      </div>
    `;
  }
};

// Theme Toggle Functionality
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
      themeToggle.textContent = "☀️";
      try {
        localStorage.setItem("theme", "light");
      } catch (e) {
        console.warn("Could not save theme preference:", e);
      }
    } else {
      themeToggle.textContent = "🌙";
      try {
        localStorage.setItem("theme", "dark");
      } catch (e) {
        console.warn("Could not save theme preference:", e);
      }
    }
  });
}

// Load saved theme
window.addEventListener("load", () => {
  try {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light" && themeToggle) {
      document.body.classList.add("light-mode");
      themeToggle.textContent = "☀️";
    }
  } catch (e) {
    console.warn("Could not load theme preference:", e);
  }

  // Load trending movies on page load
  setTimeout(() => {
    GetTrendingMovies();
  }, 1000);
});

// Keyboard support
if (searchInput) {
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      GetMovies();
    }
  });
}

// Add some interactive effects
document.addEventListener('DOMContentLoaded', () => {
  // Simplified parallax effect (less aggressive to avoid layout issues)
  let ticking = false;
  
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero-gradient');
        if (hero && scrolled < window.innerHeight) {
          // More subtle parallax effect
          hero.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  });

  // Add hover effects to buttons
  const buttons = document.querySelectorAll('.action-btn');
  buttons.forEach(button => {
    button.addEventListener('mouseenter', () => {
      button.style.transform = 'translateY(-3px)';
    });
    
    button.addEventListener('mouseleave', () => {
      button.style.transform = 'translateY(0)';
    });
  });

  // Enhanced button loading states with shorter duration
  const addLoadingState = (button, originalText) => {
    button.disabled = true;
    button.innerHTML = `
      <span class="icon">
        <span>⏳</span>
      </span>
      <span>Loading...</span>
    `;
    
    setTimeout(() => {
      button.disabled = false;
      button.innerHTML = originalText;
    }, 1000); // Reduced from 2000ms
  };

  // Enhanced button interactions
  if (randomBtn) {
    const originalText = randomBtn.innerHTML;
    randomBtn.addEventListener('click', () => {
      addLoadingState(randomBtn, originalText);
    });
  }

  if (trendingBtn) {
    const originalText = trendingBtn.innerHTML;
    trendingBtn.addEventListener('click', () => {
      addLoadingState(trendingBtn, originalText);
    });
  }

  if (topRatedBtn) {
    const originalText = topRatedBtn.innerHTML;
    topRatedBtn.addEventListener('click', () => {
      addLoadingState(topRatedBtn, originalText);
    });
  }
});

// Add search suggestions (bonus feature)
const addSearchSuggestions = () => {
  const suggestions = [
    "Avengers", "Spider-Man", "Batman", "Inception", "Interstellar",
    "The Matrix", "Titanic", "Avatar", "Star Wars", "Harry Potter",
    "Lord of the Rings", "Joker", "Black Panther", "Wonder Woman",
    "Iron Man", "Captain America", "Thor", "Guardians of the Galaxy"
  ];

  if (searchInput) {
    searchInput.addEventListener('focus', () => {
      const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
      if (!searchInput.value) {
        searchInput.placeholder = `Try searching for "${randomSuggestion}"...`;
      }
    });

    searchInput.addEventListener('blur', () => {
      searchInput.placeholder = "Search for any movie...";
    });
  }
};

// Initialize search suggestions
addSearchSuggestions();

// Add movie genre filters (bonus feature)
const addGenreFilters = async () => {
  try {
    const config = {
      params: {
        api_key: API_KEY,
      },
    };
    
    const res = await axios(`${BASE_URL}/genre/movie/list`, config);
    const genres = res.data.genres;
    
    // You can use this to create genre filter buttons
    console.log("Available genres:", genres);
    
  } catch (error) {
    console.error("Error fetching genres:", error);
  }
};

// Initialize genre filters
addGenreFilters();