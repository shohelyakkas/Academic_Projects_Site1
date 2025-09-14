// ChatGPT Conversation Links:
// 1. https://chatgpt.com/share/67ff1853-f6b4-8003-aaf6-a2682012de14
// 2.https://chatgpt.com/share/67fdd44a-9de8-8003-8851-00119e79e59a
// Add as many links as needed

// PokeAPI - https://pokeapi.co/

document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("search-input");
    const searchButton = document.getElementById("search-button");
    const toggleFavourites = document.getElementById("toggle-favourites");
    const loadingIndicator = document.getElementById("loading");
    const pokemonDetails = document.getElementById("pokemon-details");
    const modal = document.getElementById("pokemon-modal");
    const closeModal = document.getElementById("close-modal");
  
    let favourites = JSON.parse(localStorage.getItem("favourites")) || [];
    let showingFavourites = false;
  
    async function fetchPokemon(query) {
      try {
        loadingIndicator.classList.remove("hidden");
        pokemonDetails.innerHTML = "";
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query.toLowerCase()}`);
        if (!response.ok) throw new Error(`<span style="color: red; font-weight: bold; font-size: 20px;">X</span> Pokémon not found!`);
        const data = await response.json();
        displayPokemon(data);
      } catch (error) {
        pokemonDetails.innerHTML = `<p style="text-align: center;">${error.message}</p>`;
      } finally {
        loadingIndicator.classList.add("hidden");
      }
    }
  
    function displayPokemon(pokemon, isFavouriteView = false) {
      const { name, id, sprites, types, abilities } = pokemon;
    
      const imageUrl = sprites.other?.["official-artwork"]?.front_default || sprites.front_default || "fallback-image.png";
    
      const card = document.createElement("div");
      card.classList.add("pokemon-card");
      card.innerHTML = `
        <h2>${name}</h2>
        <img src="${imageUrl}" alt="${name}" />
        <p>ID: ${id}</p>
        <p>Type: ${types.map(t => t.type.name).join(", ")}</p>
        <p>Abilities: ${abilities.map(a => a.ability.name).join(", ")}</p>
        <button class="more-info" data-id="${id}">More Info</button>
        ${isFavouriteView ? "" : `<button class="favourite-btn" data-id="${id}" data-name="${name}" data-image="${imageUrl}">⭐ Add to Favourites</button>`}
      `;
      pokemonDetails.appendChild(card);
    }
    function openModal(id) {
      fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
        .then(response => response.json())
        .then(pokemon => {
          document.getElementById("modal-name").textContent = pokemon.name;
          document.getElementById("modal-id").textContent = `#${pokemon.id}`;
          document.getElementById("modal-img").src = pokemon.sprites.other?.["official-artwork"]?.front_default|| pokemon.sprites.front_default || "fallback-image.png";
          document.getElementById("modal-height").innerHTML = `Height: ${pokemon.height / 10} m`;
          document.getElementById("modal-weight").innerHTML = `Weight: ${pokemon.weight / 10} kg`;
          document.getElementById("modal-abilities").innerHTML = `Abilities: ${pokemon.abilities.map(a => a.ability.name).join(", ")}`;

          const statsContainer = document.getElementById("modal-stats");
          statsContainer.innerHTML = "";
          pokemon.stats.forEach(stat => {
            statsContainer.innerHTML += `${stat.stat.name}: ${stat.base_stat}<br>`;
          });
          modal.classList.remove("hidden");
        })
        .catch(() => alert("Failed to load additional details."));
    }
    function closeModalHandler() {
      modal.classList.add("hidden");
    }

    function toggleFavourite(id, name, image) {
        const index = favourites.findIndex(fav => fav.id === id);
      
        if (index > -1) {
          alert("Already in favourites!");
          return;
        }
        if (favourites.length >= 6) {
          alert("You can only have 6 favourite Pokémon!");
          return;
        }
        favourites.push({ id, name, image });
        alert(`${name} added to favourites!`);
        localStorage.setItem("favourites", JSON.stringify(favourites));
      }
 
  function displayFavourites() {
    pokemonDetails.innerHTML = "";
    if (favourites.length === 0) {
      pokemonDetails.innerHTML = `<p style="text-align: center;">No favourites saved!</p>`;
      return;
    }
    favourites.forEach(fav => {
      fetch(`https://pokeapi.co/api/v2/pokemon/${fav.id}`)
        .then(response => response.json())
        .then(data => displayPokemon(data, true)) // Pass "true" to hide the add button
        .catch(() => {
          pokemonDetails.innerHTML += `<p style="color:red;">Failed to load data for ID ${fav.id}</p>`;
        });
    });
  }

    searchButton.addEventListener("click", () => {
      const query = searchInput.value.trim();
      if (query) {
        fetchPokemon(query);
        toggleFavourites.textContent = "View Favourites";
        showingFavourites = false; // Make sure we're back in search mode
      }
    });

    toggleFavourites.addEventListener("click", () => {
      showingFavourites = !showingFavourites;
    
      if (showingFavourites) {
        displayFavourites();
        toggleFavourites.textContent = "Back to Search";
        searchInput.style.display = "none";
        searchButton.style.display = "none";
      } else {
        fetchPokemon(searchInput.value.trim()); // Show previous search again
        toggleFavourites.textContent = "View Favourites";
        searchInput.style.display = "inline-block";
        searchButton.style.display = "inline-block";
      }
    });
  
    pokemonDetails.addEventListener("click", event => {
      if (event.target.classList.contains("more-info")) {
        const id = event.target.getAttribute("data-id");
        openModal(id);
      } else if (event.target.classList.contains("favourite-btn")) {
        const id = event.target.getAttribute("data-id");
        const name = event.target.getAttribute("data-name");
        const image = event.target.getAttribute("data-image");
        toggleFavourite(id, name, image);
      }
    });
    closeModal.addEventListener("click", closeModalHandler);
    modal.addEventListener("click", event => {
      if (event.target === modal) closeModalHandler();
    });
  
    updateFavouriteButtons();
  }); 
  