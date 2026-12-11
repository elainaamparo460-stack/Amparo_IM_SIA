# Movie API Documentation

REST API for a Movie Management website, built with Express and Firebase. It manages movies, genres, directors, actors, cast and reviews.

| | |
|---|---|
| **Base URL** | `http://localhost:3000` |
| **Format** | JSON |
| **Reading (GET)** | Public, no login needed |
| **Changing (POST, PUT, PATCH, DELETE)** | Login required (Bearer token) |

## Table of Contents

1. [Authentication](#authentication)
2. [Status Codes](#status-codes)
3. [Movies](#movies)
4. [Genres](#genres)
5. [Directors](#directors)
6. [Actors](#actors)
7. [Cast](#cast)
8. [Reviews](#reviews)

---

## Authentication

**POST** `/api/auth/login`

| Field | Type | Required |
|---|---|---|
| `email` | String | Yes |
| `password` | String | Yes |

```
POST /api/auth/login

{ "email": "user@example.com", "password": "your password" }
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJSUzI1NiIs...",
  "idToken": "eyJhbGciOiJSUzI1NiIs...",
  "expiresIn": 3600
}
```

Send the token in the `Authorization` header of every POST, PUT, PATCH and DELETE request. It expires after 1 hour (`expiresIn` is in seconds).

```
Authorization: Bearer <YOUR TOKEN>
```

| Token scenario | Status | Message |
|---|---|---|
| Valid token | `200` / `201` | The request succeeds |
| Missing token | `401` | `Please log in to make changes.` |
| Invalid or expired token | `401` | `Your login is invalid or has expired. Please log in again.` |
| Wrong email or password (login) | `401` | `Wrong email or password.` |

---

## Status Codes

| Code | Name | When it happens |
|---|---|---|
| `200` | OK | A GET, PUT, PATCH or DELETE worked |
| `201` | Created | A POST created a new record |
| `400` | Bad Request | Missing or invalid field, or a referenced genre, director, movie or actor does not exist |
| `401` | Unauthorized | No token, or the token is invalid or expired |
| `403` | Forbidden | The movie belongs to another user |
| `404` | Not Found | The record or route does not exist |
| `409` | Conflict | A duplicate, or the record is still in use |
| `500` | Server Error | Something went wrong on the server |

Every error answers with a message:

```json
{ "message": "Rating must be from 0 to 10." }
```

---

## Movies

### Endpoints

| Method | Endpoint | Auth | Success | Errors | Description |
|---|---|---|---|---|---|
| GET | `/api/movies` | No | `200` | | List movies |
| GET | `/api/movies/:movieId` | No | `200` | `404` | One movie |
| GET | `/api/movies/:movieId/cast` | No | `200` | `404` | Cast of a movie |
| GET | `/api/movies/:movieId/reviews` | No | `200` | `404` | Reviews of a movie |
| POST | `/api/movies` | Yes | `201` | `400` `401` | Add a movie |
| PUT | `/api/movies/:movieId` | Yes | `200` | `400` `401` `403` `404` | Replace a movie |
| PATCH | `/api/movies/:movieId` | Yes | `200` | `400` `401` `403` `404` | Update some fields |
| DELETE | `/api/movies/:movieId` | Yes | `200` | `401` `403` `404` | Delete a movie |

### Fields

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | String | Yes | Not empty |
| `releaseYear` | Integer | Yes | 1888 to 2100 |
| `genreId` | Integer | Yes | The genre must exist |
| `directorId` | Integer | Yes | The director must exist |
| `duration` | Number | Yes | Minutes, more than 0 |
| `rating` | Number | Yes | 0 to 10 |
| `receivedOscar` | Boolean | No | Default `false` |
| `description` | String | No | |
| `posterURL` | String | No | http or https link |
| `trailerUrl` | String | No | http or https link |

`GET /api/movies` accepts the optional query parameters `title`, `genreId`, `directorId` and `search` (matches the title, genre, director or an actor).

### Examples

**GET** `/api/movies` response `200 OK`

```json
[
  {
    "movieId": 1,
    "title": "Titanic",
    "releaseYear": 1997,
    "genreId": 1,
    "directorId": 5,
    "duration": 194,
    "rating": 7.9,
    "receivedOscar": true,
    "canEdit": false
  }
]
```

**POST** `/api/movies`

```
POST /api/movies
Authorization: Bearer <YOUR TOKEN>

{
  "title": "Parasite",
  "releaseYear": 2019,
  "genreId": 1,
  "directorId": 1,
  "duration": 132,
  "rating": 8.5,
  "receivedOscar": true
}
```

Response `201 Created`

```json
{
  "message": "Movie created successfully",
  "movie": { "movieId": 30, "title": "Parasite", "rating": 8.5, "canEdit": true }
}
```

**PATCH** `/api/movies/30` sends only the fields to change. **PUT** sends all the required fields.

```
PATCH /api/movies/30
Authorization: Bearer <YOUR TOKEN>

{ "rating": 9 }
```

Response `200 OK`

```json
{ "message": "Movie updated successfully", "movie": { "movieId": 30, "rating": 9 } }
```

**DELETE** `/api/movies/30` (the body must be empty). Its cast and reviews are deleted with it.

Response `200 OK`

```json
{ "message": "Movie deleted successfully", "movie": { "movieId": 30, "title": "Parasite" } }
```

Only the user who added a movie can replace, update or delete it (`403` for others).

---

## Genres

| Method | Endpoint | Auth | Success | Errors | Description |
|---|---|---|---|---|---|
| GET | `/api/genres` | No | `200` | | List genres |
| GET | `/api/genres/:genreId` | No | `200` | `404` | One genre |
| POST | `/api/genres` | Yes | `201` | `400` `401` `409` | Add a genre |
| PUT | `/api/genres/:genreId` | Yes | `200` | `400` `401` `404` `409` | Replace a genre |
| PATCH | `/api/genres/:genreId` | Yes | `200` | `400` `401` `404` `409` | Update a genre |
| DELETE | `/api/genres/:genreId` | Yes | `200` | `401` `404` `409` | Delete a genre |

| Field | Type | Required | Rules |
|---|---|---|---|
| `genreName` | String | Yes | Must be unique |
| `description` | String | No | |

```
POST /api/genres
Authorization: Bearer <YOUR TOKEN>

{ "genreName": "Thriller", "description": "Suspenseful films" }
```

Response `201 Created`

```json
{ "message": "Genre created successfully", "genre": { "genreId": 2, "genreName": "Thriller", "description": "Suspenseful films" } }
```

A genre used by a movie cannot be deleted (`409`).

---

## Directors

| Method | Endpoint | Auth | Success | Errors | Description |
|---|---|---|---|---|---|
| GET | `/api/directors` | No | `200` | | List directors |
| GET | `/api/directors/:directorId` | No | `200` | `404` | One director |
| POST | `/api/directors` | Yes | `201` | `400` `401` `409` | Add a director |
| PUT | `/api/directors/:directorId` | Yes | `200` | `400` `401` `404` `409` | Replace a director |
| PATCH | `/api/directors/:directorId` | Yes | `200` | `400` `401` `404` `409` | Update a director |
| DELETE | `/api/directors/:directorId` | Yes | `200` | `401` `404` `409` | Delete a director |

| Field | Type | Required | Rules |
|---|---|---|---|
| `firstName` | String | Yes | |
| `lastName` | String | Yes | |
| `nationality` | String | Yes | |
| `birthyear` | Integer | Yes | 1850 to 2100 |
| `photoURL` | String | No | http or https link |

```
POST /api/directors
Authorization: Bearer <YOUR TOKEN>

{ "firstName": "Christopher", "lastName": "Nolan", "nationality": "British", "birthyear": 1970 }
```

Response `201 Created`

```json
{ "message": "Director created successfully", "director": { "directorId": 6, "firstName": "Christopher", "lastName": "Nolan" } }
```

The same name cannot be added twice (`409`). A director used by a movie cannot be deleted (`409`).

---

## Actors

Actors have the same fields as [directors](#directors).

| Method | Endpoint | Auth | Success | Errors | Description |
|---|---|---|---|---|---|
| GET | `/api/actors` | No | `200` | | List actors |
| GET | `/api/actors/:actorId` | No | `200` | `404` | One actor |
| POST | `/api/actors` | Yes | `201` | `400` `401` `409` | Add an actor |
| PUT | `/api/actors/:actorId` | Yes | `200` | `400` `401` `404` `409` | Replace an actor |
| PATCH | `/api/actors/:actorId` | Yes | `200` | `400` `401` `404` `409` | Update an actor |
| DELETE | `/api/actors/:actorId` | Yes | `200` | `401` `404` `409` | Delete an actor |

```
POST /api/actors
Authorization: Bearer <YOUR TOKEN>

{ "firstName": "Zendaya", "lastName": "Coleman", "nationality": "American", "birthyear": 1996 }
```

An actor who is in a cast cannot be deleted (`409`). Remove them from the cast first.

---

## Cast

Links one actor to one movie.

| Method | Endpoint | Auth | Success | Errors | Description |
|---|---|---|---|---|---|
| GET | `/api/cast` | No | `200` | | List cast entries (`?movieId=` `?actorId=`) |
| GET | `/api/cast/:movieActorId` | No | `200` | `404` | One cast entry |
| POST | `/api/cast` | Yes | `201` | `400` `401` `403` `409` | Add an actor to a movie |
| PUT | `/api/cast/:movieActorId` | Yes | `200` | `400` `401` `403` `404` | Change the character name |
| PATCH | `/api/cast/:movieActorId` | Yes | `200` | `400` `401` `403` `404` | Change the character name |
| DELETE | `/api/cast/:movieActorId` | Yes | `200` | `401` `403` `404` | Remove an actor from a movie |

| Field | Type | Required | Rules |
|---|---|---|---|
| `movieId` | Integer | Yes | The movie must exist |
| `actorId` | Integer | Yes | The actor must exist |
| `characterName` | String | Yes | Only this can change later |

```
POST /api/cast
Authorization: Bearer <YOUR TOKEN>

{ "movieId": 30, "actorId": 1, "characterName": "Ki-woo" }
```

Response `201 Created`

```json
{ "message": "Cast entry created successfully", "cast": { "movieActorId": 12, "movieId": 30, "actorId": 1, "characterName": "Ki-woo" } }
```

Only the movie's owner can add, change or remove its cast. An actor can be in a movie's cast only once (`409`).

---

## Reviews

| Method | Endpoint | Auth | Success | Errors | Description |
|---|---|---|---|---|---|
| GET | `/api/reviews` | No | `200` | | List reviews (`?movieId=`) |
| GET | `/api/reviews/:reviewId` | No | `200` | `404` | One review |
| POST | `/api/reviews` | Yes | `201` | `400` `401` | Add a review |
| PUT | `/api/reviews/:reviewId` | Yes | `200` | `400` `401` `404` | Replace a review |
| PATCH | `/api/reviews/:reviewId` | Yes | `200` | `400` `401` `404` | Update a review |
| DELETE | `/api/reviews/:reviewId` | Yes | `200` | `401` `404` | Delete a review |

| Field | Type | Required | Rules |
|---|---|---|---|
| `movieId` | Integer | Yes | The movie must exist |
| `reviewerName` | String | Yes | |
| `rating` | Integer | Yes | 1 to 10 |
| `comment` | String | No | |

```
POST /api/reviews
Authorization: Bearer <YOUR TOKEN>

{ "movieId": 30, "reviewerName": "Elaina Amparo", "rating": 9, "comment": "Brilliant." }
```

Response `201 Created`

```json
{ "message": "Review created successfully", "review": { "reviewId": 5, "movieId": 30, "rating": 9, "reviewDate": "2026-12-11T00:00:00.000Z" } }
```

The review date is set by the server.
