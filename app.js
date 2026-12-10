const tracks = [
    { id: "last-train", title: "Last Train Home", artist: "Kabir Vale", genre: "electronic", art: 0 },
    { id: "amber-hour", title: "Amber Hour", artist: "Mira Sen", genre: "indie", art: 1 },
    { id: "violet-tides", title: "Violet Tides", artist: "Neel District", genre: "electronic", art: 2 },
    { id: "analog-days", title: "Analog Days", artist: "Kabir Vale", genre: "indie", art: 3 },
    { id: "still-roads", title: "Still Roads", artist: "Mira Sen", genre: "acoustic", art: 4 },
    { id: "red-room", title: "Red Room", artist: "Neel District", genre: "electronic", art: 5 },
];

const artists = [
    { name: "Kabir Vale", style: "Indie & electronic", art: 6 },
    { name: "Mira Sen", style: "Acoustic & indie", art: 7 },
    { name: "Neel District", style: "Electronic", art: 8 },
];

const storageKey = "spotify-cloner-saved-tracks";
let saved = new Set();

try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(stored)) {
        saved = new Set(tracks.filter(track => stored.includes(track.id)).map(track => track.id));
    }
} catch {
    // The library still works for this visit when storage is unavailable.
}

const search = document.querySelector("#search");
const filters = document.querySelector("#filters");
const trackGrid = document.querySelector("#track-grid");
const artistGrid = document.querySelector("#artist-grid");
const savedTracks = document.querySelector("#saved-tracks");
const libraryEmpty = document.querySelector("#library-empty");
const noTracks = document.querySelector("#no-tracks");
const noArtists = document.querySelector("#no-artists");
const status = document.querySelector("#catalog-status");
let genre = "all";

function element(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
}

function artwork(index, className) {
    const image = element("div", `art art-${index} ${className}`);
    image.setAttribute("aria-hidden", "true");
    return image;
}

function updateSaveButton(button, track) {
    const isSaved = saved.has(track.id);
    button.textContent = isSaved ? "♥" : "♡";
    button.setAttribute("aria-pressed", String(isSaved));
    button.setAttribute("aria-label", `Save ${track.title}`);
}

function renderLibrary() {
    const entries = tracks.filter(track => saved.has(track.id));
    savedTracks.replaceChildren(...entries.map(track => {
        const item = element("li", "saved-track");
        item.append(artwork(track.art, "saved-art"), element("span", "saved-title", track.title));
        return item;
    }));
    libraryEmpty.hidden = entries.length > 0;
}

function trackCard(track) {
    const card = element("li", "track-card");
    const info = element("div", "track-info");
    const title = element("h3", "card-title", track.title);
    const artist = element("p", "card-detail", track.artist);
    const button = element("button", "save-button");
    button.type = "button";
    updateSaveButton(button, track);
    button.addEventListener("click", () => {
        if (saved.has(track.id)) {
            saved.delete(track.id);
        } else {
            saved.add(track.id);
        }
        try {
            localStorage.setItem(storageKey, JSON.stringify([...saved]));
        } catch {
            // The current visit keeps its saved tracks in memory.
        }
        updateSaveButton(button, track);
        renderLibrary();
        status.textContent = saved.has(track.id)
            ? `${track.title} added to your library.`
            : `${track.title} removed from your library.`;
    });
    info.append(title, artist);
    card.append(artwork(track.art, "track-art"), info, button);
    return card;
}

function artistCard(artist) {
    const card = element("li", "artist-card");
    const info = element("div", "artist-info");
    info.append(element("h3", "card-title", artist.name), element("p", "card-detail", artist.style));
    card.append(artwork(artist.art, "artist-art"), info);
    return card;
}

function renderCatalog() {
    const query = search.value.trim().toLowerCase();
    const matchingTracks = tracks.filter(track =>
        (genre === "all" || track.genre === genre) &&
        `${track.title} ${track.artist} ${track.genre}`.toLowerCase().includes(query)
    );
    const matchingArtists = artists.filter(artist =>
        `${artist.name} ${artist.style}`.toLowerCase().includes(query)
    );

    trackGrid.replaceChildren(...matchingTracks.map(trackCard));
    artistGrid.replaceChildren(...matchingArtists.map(artistCard));
    noTracks.hidden = matchingTracks.length > 0;
    noArtists.hidden = matchingArtists.length > 0;
    if (query || genre !== "all") {
        status.textContent = `${matchingTracks.length} tracks and ${matchingArtists.length} artists found.`;
    } else {
        status.textContent = "";
    }
}

search.addEventListener("input", renderCatalog);
filters.addEventListener("click", event => {
    const button = event.target.closest("button[data-genre]");
    if (!button) return;

    genre = button.dataset.genre;
    for (const choice of filters.querySelectorAll("button")) {
        choice.setAttribute("aria-pressed", String(choice === button));
    }
    renderCatalog();
});

renderCatalog();
renderLibrary();
