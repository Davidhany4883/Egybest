import { useEffect, useRef, useState } from "react";
import StarRating from "./StarRating";
import { useMovies } from "./useMovies";
import { useLocalStorageState } from "./useLoaclStorageState";
import { useKey } from "./useKey";
const KEY = "495750f1";
const average = (arr) =>
  arr.reduce((acc, cur, i, arr) => acc + cur / arr.length, 0);
export default function App() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState();
  // const [watched, setWatched] = useState([]);
  //initialize watched state
  // const [watched, setWatched] = useState(function () {
  //   const storedMovies = localStorage.getItem("watched");
  //   return JSON.parse(storedMovies);
  // });
  const [watched, setWatched] = useLocalStorageState([], "watched");
  const { movies, error, loading } = useMovies(query, handleCloseWatchedMovie);

  function handleSelectedId(id) {
    setSelectedId((idSelected) => (idSelected === id ? null : id));
  }
  function handleAddWatchedMovie(movie) {
    setWatched((watched) => [...watched, movie]);

    //this to make the watched movies in local storage
    // localStorage.setItem("watched", JSON.stringify([...watched, movie]));
  }
  function handleCloseWatchedMovie() {
    setSelectedId(null);
  }
  function handleDeleteWatchedMovie(id) {
    setWatched((watched) => watched.filter((movie) => movie.imdbID !== id));
  }

  return (
    <>
      <NavBar>
        <Logo />
        <Search query={query} setQuery={setQuery} />
        <NumberResults movies={movies} />
      </NavBar>
      <Main>
        <Box>
          {error && <ErrorMessage errMesage={error} />}
          {!loading && !error && (
            <MoviesList movies={movies} onSelectId={handleSelectedId} />
          )}
          {loading && <Loader />}
        </Box>
        <Box>
          {selectedId ? (
            <MoviesDetails
              selectedID={selectedId}
              onAddWatchedMovie={handleAddWatchedMovie}
              onCloseMovieDetails={handleCloseWatchedMovie}
              watched={watched}
            />
          ) : (
            <>
              <WatchedSummary watched={watched} />
              <WatchedList
                watched={watched}
                onDeleteMovie={handleDeleteWatchedMovie}
              />
            </>
          )}
        </Box>
      </Main>
    </>
  );
}

//===============================loader===============================
function Loader() {
  return <p className="loader">Loading....</p>;
}
//============================error component =======================
function ErrorMessage({ errMesage }) {
  return (
    <p className="error">
      <span>⛔ </span> {errMesage}
    </p>
  );
}
//=========================Nav Bar===================================
function NavBar({ children }) {
  return <nav className="nav-bar">{children}</nav>;
}
function Logo() {
  return (
    <div className="logo">
      <span role="img">😎</span>
      <h1>EgyBest</h1>
    </div>
  );
}
function Search({ query, setQuery }) {
  const inputEl = useRef(null);
  useKey("Enter", function () {
    if (document.activeElement === inputEl.current) return;
    inputEl.current.focus();
    setQuery("");
  });
  //code below made in a custom hook
  // useEffect(
  //   function () {
  //     function callBack(e) {
  //       if (document.activeElement === inputEl.current) return;
  //       if (e.code === "Enter") {
  //         inputEl.current.focus();
  //         setQuery("");
  //       }
  //     }
  //     document.addEventListener("keydown", callBack);
  //     return () => document.removeEventListener("keydown", callBack);
  //   },
  //   [setQuery],
  // );

  return (
    <input
      className="search"
      type="text"
      placeholder="Search movies..."
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      ref={inputEl}
    />
  );
}
function NumberResults({ movies }) {
  return (
    <p className="num-results">
      Found <strong>{movies.length}</strong> results
    </p>
  );
}
//============================main===========================================
function Main({ children }) {
  return <main className="main">{children}</main>;
}
//===========================Box===============================================
function Box({ children }) {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div className="box">
      <button className="btn-toggle" onClick={() => setIsOpen((open) => !open)}>
        {isOpen ? "–" : "+"}
      </button>
      {isOpen && children}
    </div>
  );
}
//===========================movie list===============================================
function MoviesList({ movies, onSelectId }) {
  return (
    <ul className="list">
      {movies?.map((movie) => (
        <Movie movie={movie} key={movie.imdbID} onSelectId={onSelectId} />
      ))}
    </ul>
  );
}
function Movie({ movie, onSelectId }) {
  return (
    <li key={movie.imdbID} onClick={() => onSelectId(movie.imdbID)}>
      <img src={movie.Poster} alt={`${movie.Title} poster`} />
      <h3>{movie.Title}</h3>
      <div>
        <p>
          <span>🗓</span>
          <span>{movie.Year}</span>
        </p>
      </div>
    </li>
  );
}
//============================watched details==========================================
function MoviesDetails({
  selectedID,
  onAddWatchedMovie,
  onCloseMovieDetails,
  watched,
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [movie, setMovie] = useState({});
  const [userRating, setUserRating] = useState("");
  //example to show ref store data across renderes
  const countRef = useRef(0);

  useEffect(
    function () {
      if (userRating) countRef.current = countRef.current + 1;
    },
    [userRating],
  );
  const isWatched = watched
    .map((watchedMovies) => watchedMovies.imdbID)
    .includes(selectedID);
  const watchedMovieRating = watched.find(
    (movie) => movie.imdbID === selectedID,
  )?.userRating;
  const {
    Title: title,
    Year: year,
    Poster: poster,
    Runtime: runtime,
    imdbRating,
    Plot: plot,
    Released: released,
    Actors: actors,
    Director: director,
    Genre: genre,
  } = movie;
  function addToWatched() {
    const newMovie = {
      poster,
      title,
      imdbID: selectedID,
      year,
      imdbRating: Number(imdbRating),
      runtime: Number(runtime.split(" ").at(0)),
      userRating,
      userRatingDecicions: countRef.current,
    };
    onAddWatchedMovie(newMovie);
    onCloseMovieDetails();
  }
  useKey("Escape", onCloseMovieDetails);
  //the code below but in a custom hook
  // useEffect(
  //   function () {
  //     function handleEscapeEvent(e) {
  //       if (e.code === "Escape") {
  //         onCloseMovieDetails();
  //       }
  //     }
  //     document.addEventListener("keydown", handleEscapeEvent);

  //     return function () {
  //       document.removeEventListener("keydown", handleEscapeEvent);
  //     };
  //   },
  //   [onCloseMovieDetails],
  // );
  useEffect(
    function () {
      async function getMoviesDetails() {
        setIsLoading(true);
        const res = await fetch(
          `http://www.omdbapi.com/?apikey=${KEY}&i=${selectedID}`,
        );

        const data = await res.json();
        setMovie(data);
        setIsLoading(false);
      }
      getMoviesDetails();
    },
    [selectedID],
  );
  useEffect(
    function () {
      if (!title) return;
      document.title = `Movie: ${title}`;
      // clean function to remove the side effect
      return function () {
        document.title = "EgyBest";
        // console.log(`this was a movie name called ${title}`);
      };
    },
    [title],
  );
  return (
    <div className="details">
      {isLoading ? (
        <Loader />
      ) : (
        <>
          <header>
            <button className="btn-back" onClick={onCloseMovieDetails}>
              &larr;
            </button>
            <img src={poster} alt={`poster for ${title} movie`} />
            <div className="details-overview">
              <h2>{title}</h2>
              <p>
                {released} &bull; {runtime}
              </p>
              <p>{genre}</p>
              <p>
                <span>⭐</span>
                {imdbRating} IMBD rating
              </p>
            </div>
          </header>

          <section>
            <div className="rating">
              {!isWatched ? (
                <>
                  <StarRating
                    maxRating={10}
                    size={25}
                    onMovieRating={setUserRating}
                  />
                  {userRating > 0 && (
                    <button className="btn-add" onClick={addToWatched}>
                      + Add to watched list
                    </button>
                  )}
                </>
              ) : (
                <p>
                  you rated the movie with {watchedMovieRating}
                  <span>⭐</span>
                </p>
              )}
            </div>
            <p>
              <em>{plot}</em>
            </p>
            <p>Starring: {actors}</p>
            <p>Directors: {director}</p>
          </section>
        </>
      )}
    </div>
  );
}
//===========================watched summary===============================================
function WatchedSummary({ watched }) {
  const avgImdbRating = average(
    watched.map((movie) => movie.imdbRating),
  ).toFixed(2);
  const avgUserRating = average(
    watched.map((movie) => movie.userRating),
  ).toFixed(2);
  const avgRuntime = average(watched.map((movie) => movie.runtime)).toFixed(0);

  return (
    <div className="summary">
      <h2>Movies you watched</h2>
      <div>
        <p>
          <span>#️⃣</span>
          <span>{watched.length} movies</span>
        </p>
        <p>
          <span>⭐️</span>
          <span>{avgImdbRating}</span>
        </p>
        <p>
          <span>🌟</span>
          <span>{avgUserRating}</span>
        </p>
        <p>
          <span>⏳</span>
          <span>{avgRuntime} min</span>
        </p>
      </div>
    </div>
  );
}
//===========================watched list===============================================
function WatchedList({ watched, onDeleteMovie }) {
  return (
    <ul className="list">
      {watched.map((movie) => (
        <WatchedMovie
          movie={movie}
          key={movie.imdbID}
          onDeleteMovie={onDeleteMovie}
        />
      ))}
    </ul>
  );
}

function WatchedMovie({ movie, onDeleteMovie }) {
  return (
    <li key={movie.imdbID}>
      <img src={movie.poster} alt={`${movie.title} poster`} />
      <h3>{movie.title}</h3>
      <div>
        <p>
          <span>⭐️</span>
          <span>{movie.imdbRating}</span>
        </p>
        <p>
          <span>🌟</span>
          <span>{movie.userRating}</span>
        </p>
        <p>
          <span>⏳</span>
          <span>{movie.runtime} min</span>
        </p>
        <button
          className="btn-delete"
          onClick={() => onDeleteMovie(movie.imdbID)}
        >
          x
        </button>
      </div>
    </li>
  );
}
