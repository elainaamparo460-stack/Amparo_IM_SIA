# Movie API

**Overview:** Lets you browse and manage movies, genres, directors, actors, cast and reviews.
It sits between a website and Firestore.

**Base URL:** `http://localhost:3000`  (all resources are under `/api`)

All requests and responses use JSON. Send `Content-Type: application/json` on requests with a body.

## Endpoints

### Status
- **GET** `/`: Returns the API's status.
- **Response (200):**
```json
{
  "message": "SIA101 REST API Server is running!",
  "status": "Online",
  "endpoints": ["/api/movies", "/api/genres", "/api/directors", "/api/actors", "/api/cast", "/api/reviews"]
}
```

---

## Movies

### List of Movies
- **GET** `/api/movies`: Returns a list of movies.
- **Optional query parameters:**
  - `title`: text contained in the title
  - `genreId`: integer
  - `directorId`: integer
  - `search`: matches the title, genre, director or any actor in the cast
- **Response (200):** an array of movies.
```json
[
  {
    "movieId": 1,
    "title": "Titanic",
    "description": "A young woman from a wealthy family falls in love with a poor artist.",
    "releaseYear": 1997,
    "genreId": 1,
    "directorId": 5,
    "duration": 194,
    "rating": 7.9,
    "receivedOscar": true,
    "posterURL": "https://example.com/titanic.jpg",
    "trailerUrl": "https://youtu.be/I7c1etV7D7g",
    "docId": "1",
    "legacy": false,
    "canEdit": false
  }
]
```
`canEdit` is `true` when the logged-in user owns the movie (send the token on reads to get this).

### Get a Single Movie
- **GET** `/api/movies/:movieId`: Returns one movie (same fields as above).
- **GET** `/api/movies/:movieId/cast`: Returns the movie's cast, each entry with the actor's details.
```json
[
  {
    "movieActorId": 1, "movieId": 1, "actorId": 7, "characterName": "Rose DeWitt Bukater",
    "actor": { "actorId": 7, "firstName": "Kate", "lastName": "Winslet", "nationality": "British", "birthyear": 1975 }
  }
]
```
- **GET** `/api/movies/:movieId/reviews`: Returns the movie's reviews and their average rating.
```json
{
  "movieId": 1, "count": 1, "average": 7.9,
  "reviews": [
    { "reviewId": 1, "movieId": 1, "reviewerName": "Bea Mendoza", "rating": 8,
      "comment": "A heartbreaking love story.", "reviewDate": "2026-12-08T00:00:00.000Z" }
  ]
}
```

### Add a Movie
- **POST** `/api/movies` (auth required)
- **Request body (JSON):**
  - `title`: String, required
  - `releaseYear`: Integer, required (1888 to 2100)
  - `genreId`: Integer, required (the genre must exist)
  - `directorId`: Integer, required (the director must exist)
  - `duration`: Number, required (minutes, more than 0)
  - `rating`: Number, required (0 to 10)
  - `receivedOscar`: Boolean, optional (default `false`)
  - `description`: String, optional
  - `posterURL`: String, optional (http or https link)
  - `trailerUrl`: String, optional (http or https link)
- **Example:**
```json
{
  "title": "Parasite",
  "releaseYear": 2019,
  "genreId": 1,
  "directorId": 1,
  "duration": 132,
  "rating": 8.5,
  "receivedOscar": true,
  "description": "A poor family schemes to become employed by a wealthy household."
}
```
- **Response (201):**
```json
{ "message": "Movie created successfully", "movie": { "movieId": 29, "title": "Parasite", "...": "...", "canEdit": true } }
```
The movie belongs to the user who added it.

### Update a Movie
- **PUT** `/api/movies/:movieId` (auth required): send all the required fields again.
- **PATCH** `/api/movies/:movieId` (auth required): send only the fields to change.
- **Example (PATCH):**
```json
{ "rating": 9 }
```
- **Response (200):** `{ "message": "Movie updated successfully", "movie": { ... } }`
- Only the movie's owner can update it. A movie with no owner can be edited by any logged-in user, and the first user who saves it becomes its owner.

### Delete a Movie
- **DELETE** `/api/movies/:movieId` (auth required)
- **Request body:** Must be empty.
- Also deletes the movie's cast entries and reviews. Only the owner can delete it.

---

## Genres

- **GET** `/api/genres`: Returns all genres.
- **GET** `/api/genres/:genreId`: Returns one genre.
- **POST** `/api/genres` (auth required). Body: `genreName` (String, required, must be unique), `description` (String, optional)
```json
{ "genreName": "Thriller", "description": "Suspenseful films" }
```
- **Response (201):** `{ "message": "Genre created successfully", "genre": { "genreId": 2, "genreName": "Thriller", "description": "Suspenseful films" } }`
- **PUT** / **PATCH** `/api/genres/:genreId` (auth required)
- **DELETE** `/api/genres/:genreId` (auth required): fails with 409 while a movie still uses the genre.

## Directors and Actors

Directors and actors have the same fields and the same five routes: `/api/directors` and `/api/actors`
(`:directorId` / `:actorId`).

- **GET** `/api/directors`, **GET** `/api/directors/:directorId`
- **POST** `/api/directors` (auth required). Body:
  - `firstName`: String, required
  - `lastName`: String, required
  - `nationality`: String, required
  - `birthyear`: Integer, required (1850 to 2100)
  - `photoURL`: String, optional
```json
{ "firstName": "Christopher", "lastName": "Nolan", "nationality": "British", "birthyear": 1970 }
```
- **PUT** / **PATCH** / **DELETE** `/api/directors/:directorId` (auth required)
- A director cannot be deleted while a movie uses them. An actor cannot be deleted while in a cast.
- The same first and last name cannot be added twice (409).

## Cast (movie and actor link)

- **GET** `/api/cast`: Returns all cast entries. Optional: `?movieId=` `?actorId=`
- **GET** `/api/cast/:movieActorId`: Returns one cast entry.
- **POST** `/api/cast` (auth required). Body, all required: `movieId` (Integer), `actorId` (Integer), `characterName` (String)
```json
{ "movieId": 29, "actorId": 1, "characterName": "Ki-woo" }
```
- **PUT** / **PATCH** `/api/cast/:movieActorId` (auth required): only `characterName` can change.
- **DELETE** `/api/cast/:movieActorId` (auth required)
- Only the movie's owner can add, change or remove its cast. An actor can be in a movie's cast only once (409).

## Reviews

- **GET** `/api/reviews`: Returns all reviews. Optional: `?movieId=`
- **GET** `/api/reviews/:reviewId`: Returns one review.
- **POST** `/api/reviews` (auth required). Body:
  - `movieId`: Integer, required (the movie must exist)
  - `reviewerName`: String, required
  - `rating`: Integer, required (1 to 10)
  - `comment`: String, optional
```json
{ "movieId": 29, "reviewerName": "Elaina Amparo", "rating": 9, "comment": "Brilliant and unpredictable." }
```
- The review date is set by the server.
- **PUT** / **PATCH** `/api/reviews/:reviewId` (auth required): `movieId` cannot change.
- **DELETE** `/api/reviews/:reviewId` (auth required)

---

## API Authentication

Reading (GET) is public. POST, PUT, PATCH and DELETE need a login.

**Auth flow:**
1. **Log in:** **POST** `/api/auth/login` with a JSON body containing:
   - `email`: String
   - `password`: String

   The user must already exist in Firebase Authentication.
2. **Receive a token:** The response contains `idToken`, which is valid for 1 hour.
```json
{
  "message": "Login successful",
  "email": "user@example.com",
  "idToken": "eyJhbGciOi...",
  "refreshToken": "AMf-vB...",
  "expiresIn": 3600
}
```
3. **Authorize requests:** Send the token in the `Authorization` header as a Bearer token:
```
Authorization: Bearer <idToken>
```

**Example:**
```bash
curl -X POST http://localhost:3000/api/genres \
  -H "Authorization: Bearer <idToken>" \
  -H "Content-Type: application/json" \
  -d '{"genreName":"Comedy","description":"Funny films"}'
```

## Possible errors

Every error answers `{ "message": "..." }`.

| Status | Meaning |
|---|---|
| 400 | Bad input, or a referenced genre, director, movie or actor does not exist. |
| 401 | Not logged in, wrong email or password, or the token is invalid or expired. Log in again. |
| 403 | The movie belongs to another user. |
| 404 | The record or route was not found. |
| 409 | Duplicate (for example a genre name), or the record is still in use. |
| 500 | Server problem. |
