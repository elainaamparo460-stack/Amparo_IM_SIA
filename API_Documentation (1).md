# Movie API Documentation

REST API for a Movie Management website. It sits between the website and Firestore and lets you browse and manage movies, genres, directors, actors, cast and reviews.

| | |
|---|---|
| **Base URL** | `http://localhost:3000` |
| **Resource prefix** | `/api` |
| **Format** | JSON (send `Content-Type: application/json` on requests with a body) |
| **Authentication** | Firebase login token, sent as a Bearer token |
| **Reading (GET)** | Public, no login needed |
| **Changing (POST, PUT, PATCH, DELETE)** | Login required |

## Table of Contents

1. [Quick Reference](#quick-reference)
2. [Authentication](#authentication)
   - [Log in](#log-in)
   - [Using the token](#using-the-token)
3. [Status](#status)
4. [Movies](#movies)
   - [Movie fields](#movie-fields)
   - [List of movies](#list-of-movies)
   - [Get a single movie](#get-a-single-movie)
   - [Get the cast of a movie](#get-the-cast-of-a-movie)
   - [Get the reviews of a movie](#get-the-reviews-of-a-movie)
   - [Add a movie](#add-a-movie)
   - [Replace a movie](#replace-a-movie)
   - [Update a movie](#update-a-movie)
   - [Delete a movie](#delete-a-movie)
5. [Genres](#genres)
6. [Directors](#directors)
7. [Actors](#actors)
8. [Cast](#cast)
9. [Reviews](#reviews)
10. [Rules and Validation](#rules-and-validation)
11. [Errors](#errors)
12. [Postman Guide](#postman-guide)

---

## Quick Reference

Every endpoint at a glance. **Auth** means a Bearer token is required.

| Resource | Method | Endpoint | Auth | Description |
|---|---|---|---|---|
| Status | GET | `/` | No | Server status |
| Login | POST | `/api/auth/login` | No | Get a token |
| [Movies](#movies) | GET | `/api/movies` | No | List movies |
| | GET | `/api/movies/:movieId` | No | One movie |
| | GET | `/api/movies/:movieId/cast` | No | Cast of a movie |
| | GET | `/api/movies/:movieId/reviews` | No | Reviews of a movie |
| | POST | `/api/movies` | Yes | Add a movie |
| | PUT | `/api/movies/:movieId` | Yes | Replace a movie |
| | PATCH | `/api/movies/:movieId` | Yes | Update some fields |
| | DELETE | `/api/movies/:movieId` | Yes | Delete a movie |
| [Genres](#genres) | GET | `/api/genres` | No | List genres |
| | GET | `/api/genres/:genreId` | No | One genre |
| | POST | `/api/genres` | Yes | Add a genre |
| | PUT / PATCH | `/api/genres/:genreId` | Yes | Replace / update a genre |
| | DELETE | `/api/genres/:genreId` | Yes | Delete a genre |
| [Directors](#directors) | GET | `/api/directors` | No | List directors |
| | GET | `/api/directors/:directorId` | No | One director |
| | POST | `/api/directors` | Yes | Add a director |
| | PUT / PATCH | `/api/directors/:directorId` | Yes | Replace / update a director |
| | DELETE | `/api/directors/:directorId` | Yes | Delete a director |
| [Actors](#actors) | GET | `/api/actors` | No | List actors |
| | GET | `/api/actors/:actorId` | No | One actor |
| | POST | `/api/actors` | Yes | Add an actor |
| | PUT / PATCH | `/api/actors/:actorId` | Yes | Replace / update an actor |
| | DELETE | `/api/actors/:actorId` | Yes | Delete an actor |
| [Cast](#cast) | GET | `/api/cast` | No | List cast entries |
| | GET | `/api/cast/:movieActorId` | No | One cast entry |
| | POST | `/api/cast` | Yes | Add an actor to a movie |
| | PUT / PATCH | `/api/cast/:movieActorId` | Yes | Change the character name |
| | DELETE | `/api/cast/:movieActorId` | Yes | Remove an actor from a movie |
| [Reviews](#reviews) | GET | `/api/reviews` | No | List reviews |
| | GET | `/api/reviews/:reviewId` | No | One review |
| | POST | `/api/reviews` | Yes | Add a review |
| | PUT / PATCH | `/api/reviews/:reviewId` | Yes | Replace / update a review |
| | DELETE | `/api/reviews/:reviewId` | Yes | Delete a review |

[Back to top](#movie-api-documentation)

---

## Authentication

Reading is public. To add, change or delete anything you must log in first and send the token you receive.

### Log in

**POST** `/api/auth/login`

| Field | Type | Required | Description |
|---|---|---|---|
| `email` | String | Yes | Email of a user in Firebase Authentication |
| `password` | String | Yes | The user's password |

**Example request**

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "your password"
}
```

**Example response (200)**

```json
{
  "success": true,
  "message": "Login successful",
  "email": "user@example.com",
  "token": "eyJhbGciOiJSUzI1NiIs...",
  "idToken": "eyJhbGciOiJSUzI1NiIs...",
  "refreshToken": "AMf-vBz...",
  "expiresIn": 3600
}
```

| Response field | Description |
|---|---|
| `success` | `true` when the login worked |
| `token` | The access token (same value as `idToken`) |
| `idToken` | The access token (use either one) |
| `refreshToken` | Not needed to call this API |
| `expiresIn` | Seconds until the token expires (3600 = 1 hour) |

### Using the token

Send the token in the `Authorization` header of every POST, PUT, PATCH and DELETE request:

```
Authorization: Bearer <YOUR TOKEN>
```

The token lasts **1 hour**. After that the API answers `401`, so log in again.

[Back to top](#movie-api-documentation)

---

## Status

**GET** `/`

Returns the status of the API.

```json
{
  "message": "SIA101 REST API Server is running!",
  "status": "Online",
  "endpoints": ["/api/movies", "/api/genres", "/api/directors", "/api/actors", "/api/cast", "/api/reviews"]
}
```

[Back to top](#movie-api-documentation)

---

## Movies

### Movie fields

| Field | Type | Required | Rules |
|---|---|---|---|
| `title` | String | Yes | Not empty |
| `releaseYear` | Integer | Yes | 1888 to 2100 |
| `genreId` | Integer | Yes | The genre must exist |
| `directorId` | Integer | Yes | The director must exist |
| `duration` | Number | Yes | Minutes, more than 0 |
| `rating` | Number | Yes | 0 to 10 |
| `receivedOscar` | Boolean | No | `true` or `false` (default `false`) |
| `description` | String | No | Default empty |
| `posterURL` | String | No | An http or https link |
| `trailerUrl` | String | No | An http or https link |

The API adds these when it answers: `movieId` (the ID), `docId`, `legacy`, and `canEdit` (`true` if the logged-in user owns the movie).

### List of movies

**GET** `/api/movies`

| Query parameter | Type | Description |
|---|---|---|
| `title` | String | Movies whose title contains the text |
| `genreId` | Integer | Movies of one genre |
| `directorId` | Integer | Movies of one director |
| `search` | String | Matches the title, genre, director or any actor in the cast |

**Example:** `GET /api/movies?search=nolan`

**Response (200)**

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

### Get a single movie

**GET** `/api/movies/:movieId`

Returns one movie (same fields as above). Answers `404` if it does not exist.

### Get the cast of a movie

**GET** `/api/movies/:movieId/cast`

```json
[
  {
    "movieActorId": 1,
    "movieId": 1,
    "actorId": 7,
    "characterName": "Rose DeWitt Bukater",
    "actor": { "actorId": 7, "firstName": "Kate", "lastName": "Winslet", "nationality": "British", "birthyear": 1975 }
  }
]
```

### Get the reviews of a movie

**GET** `/api/movies/:movieId/reviews`

```json
{
  "movieId": 1,
  "count": 1,
  "average": 8,
  "reviews": [
    {
      "reviewId": 1,
      "movieId": 1,
      "reviewerName": "Bea Mendoza",
      "rating": 8,
      "comment": "A heartbreaking love story.",
      "reviewDate": "2026-12-08T00:00:00.000Z"
    }
  ]
}
```

### Add a movie

**POST** `/api/movies` (auth required)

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
  "receivedOscar": true,
  "description": "A poor family schemes to become employed by a wealthy household.",
  "posterURL": "",
  "trailerUrl": ""
}
```

**Response (201)**

```json
{
  "message": "Movie created successfully",
  "movie": { "movieId": 30, "title": "Parasite", "...": "...", "canEdit": true }
}
```

The user who adds the movie becomes its owner.

### Replace a movie

**PUT** `/api/movies/:movieId` (auth required)

Send **all** the required fields again. Answers `200` with `"Movie updated successfully"`.

```
PUT /api/movies/30
Authorization: Bearer <YOUR TOKEN>

{
  "title": "Parasite",
  "releaseYear": 2019,
  "genreId": 1,
  "directorId": 1,
  "duration": 133,
  "rating": 8.8,
  "receivedOscar": true,
  "description": "Greed and class discrimination threaten a symbiotic relationship.",
  "posterURL": "",
  "trailerUrl": ""
}
```

### Update a movie

**PATCH** `/api/movies/:movieId` (auth required)

Send only the fields to change.

```
PATCH /api/movies/30
Authorization: Bearer <YOUR TOKEN>

{
  "rating": 9
}
```

### Delete a movie

**DELETE** `/api/movies/:movieId` (auth required)

The request body must be empty. The movie's cast entries and reviews are deleted with it.

```
DELETE /api/movies/30
Authorization: Bearer <YOUR TOKEN>
```

Only the owner of a movie can replace, update or delete it (see [Rules and Validation](#rules-and-validation)).

[Back to top](#movie-api-documentation)

---

## Genres

| Field | Type | Required | Rules |
|---|---|---|---|
| `genreName` | String | Yes | Must be unique |
| `description` | String | No | Default empty |

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/genres` | No | List genres |
| GET | `/api/genres/:genreId` | No | One genre |
| POST | `/api/genres` | Yes | Add a genre |
| PUT | `/api/genres/:genreId` | Yes | Replace a genre |
| PATCH | `/api/genres/:genreId` | Yes | Update some fields |
| DELETE | `/api/genres/:genreId` | Yes | Delete a genre (not while a movie uses it) |

```
POST /api/genres
Authorization: Bearer <YOUR TOKEN>

{
  "genreName": "Thriller",
  "description": "Suspenseful films"
}
```

**Response (201)**

```json
{
  "message": "Genre created successfully",
  "genre": { "genreId": 2, "genreName": "Thriller", "description": "Suspenseful films", "docId": "2" }
}
```

[Back to top](#movie-api-documentation)

---

## Directors

| Field | Type | Required | Rules |
|---|---|---|---|
| `firstName` | String | Yes | Not empty |
| `lastName` | String | Yes | Not empty |
| `nationality` | String | Yes | Not empty |
| `birthyear` | Integer | Yes | 1850 to 2100 |
| `photoURL` | String | No | An http or https link |

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/directors` | No | List directors |
| GET | `/api/directors/:directorId` | No | One director |
| POST | `/api/directors` | Yes | Add a director |
| PUT | `/api/directors/:directorId` | Yes | Replace a director |
| PATCH | `/api/directors/:directorId` | Yes | Update some fields |
| DELETE | `/api/directors/:directorId` | Yes | Delete a director (not while a movie uses them) |

```
POST /api/directors
Authorization: Bearer <YOUR TOKEN>

{
  "firstName": "Christopher",
  "lastName": "Nolan",
  "nationality": "British",
  "birthyear": 1970
}
```

The same first and last name cannot be added twice (`409`).

[Back to top](#movie-api-documentation)

---

## Actors

Actors have the same fields as [directors](#directors).

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/actors` | No | List actors |
| GET | `/api/actors/:actorId` | No | One actor |
| POST | `/api/actors` | Yes | Add an actor |
| PUT | `/api/actors/:actorId` | Yes | Replace an actor |
| PATCH | `/api/actors/:actorId` | Yes | Update some fields |
| DELETE | `/api/actors/:actorId` | Yes | Delete an actor (not while in a cast) |

```
POST /api/actors
Authorization: Bearer <YOUR TOKEN>

{
  "firstName": "Zendaya",
  "lastName": "Coleman",
  "nationality": "American",
  "birthyear": 1996
}
```

[Back to top](#movie-api-documentation)

---

## Cast

A cast entry links one actor to one movie, with the character the actor plays.

| Field | Type | Required | Rules |
|---|---|---|---|
| `movieId` | Integer | Yes | The movie must exist |
| `actorId` | Integer | Yes | The actor must exist |
| `characterName` | String | Yes | Not empty |

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/cast` | No | List cast entries (optional `?movieId=` `?actorId=`) |
| GET | `/api/cast/:movieActorId` | No | One cast entry |
| POST | `/api/cast` | Yes | Add an actor to a movie |
| PUT | `/api/cast/:movieActorId` | Yes | Change the character name |
| PATCH | `/api/cast/:movieActorId` | Yes | Change the character name |
| DELETE | `/api/cast/:movieActorId` | Yes | Remove an actor from a movie |

```
POST /api/cast
Authorization: Bearer <YOUR TOKEN>

{
  "movieId": 30,
  "actorId": 1,
  "characterName": "Ki-woo"
}
```

- Only `characterName` can change after the entry is created.
- An actor can be in the cast of a movie only once (`409`).
- Only the owner of the movie can add, change or remove its cast.

[Back to top](#movie-api-documentation)

---

## Reviews

| Field | Type | Required | Rules |
|---|---|---|---|
| `movieId` | Integer | Yes | The movie must exist (cannot change later) |
| `reviewerName` | String | Yes | Not empty |
| `rating` | Integer | Yes | Whole number, 1 to 10 |
| `comment` | String | No | Default empty |

The review date (`reviewDate`) is set by the server.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/reviews` | No | List reviews (optional `?movieId=`) |
| GET | `/api/reviews/:reviewId` | No | One review |
| POST | `/api/reviews` | Yes | Add a review |
| PUT | `/api/reviews/:reviewId` | Yes | Replace a review |
| PATCH | `/api/reviews/:reviewId` | Yes | Update some fields |
| DELETE | `/api/reviews/:reviewId` | Yes | Delete a review |

```
POST /api/reviews
Authorization: Bearer <YOUR TOKEN>

{
  "movieId": 30,
  "reviewerName": "Elaina Amparo",
  "rating": 9,
  "comment": "Brilliant and unpredictable."
}
```

[Back to top](#movie-api-documentation)

---

## Rules and Validation

| Rule | What happens |
|---|---|
| IDs are numbers generated by the server | You never send `movieId`, `genreId` and so on when adding |
| A movie needs an existing genre and director | `400` if they do not exist |
| A cast entry needs an existing movie and actor | `400` if they do not exist |
| A review needs an existing movie | `400` if it does not exist |
| Genre names are unique | `409` if repeated |
| Director and actor names are unique | `409` if repeated |
| A genre or director used by a movie cannot be deleted | `409` |
| An actor in a cast cannot be deleted | `409`, remove them from the cast first |
| Deleting a movie deletes its cast and reviews | Done automatically |
| Only the owner of a movie can change or delete it, or change its cast | `403` for other users |
| A movie with no owner can be edited by any logged-in user | The first user who saves it becomes the owner |

[Back to top](#movie-api-documentation)

---

## Errors

Every error answers `{ "message": "..." }`.

| Status | Meaning | Example message |
|---|---|---|
| 400 | Bad input, or a referenced record does not exist | `Rating must be from 0 to 10.` |
| 401 | Not logged in, wrong email or password, or the token is invalid or expired | `Please log in to make changes.` |
| 403 | The movie belongs to another user | `Only the user who added this movie can change or delete it.` |
| 404 | The record or route was not found | `Movie not found.` |
| 409 | Duplicate, or the record is still in use | `Cannot delete: 2 movie(s) still use this genre.` |
| 413 | The request is too large | `The request is too large.` |
| 500 | Server problem | `Something went wrong on the server.` |

Other `401` messages: `Wrong email or password.` and `Your login is invalid or has expired. Please log in again.`

[Back to top](#movie-api-documentation)

---

## Postman Guide

1. **Log in:** `POST /api/auth/login` with your email and password. Copy the `token` from the response.
2. **Set the token:** in the request's **Authorization** tab, choose **Bearer Token** and paste the token.
3. **Send the request:** for POST, PUT and PATCH, open the **Body** tab, choose **raw** and **JSON**, and paste the JSON.
4. **If you get `401`:** the token expired. Log in again and replace the token.

[Back to top](#movie-api-documentation)
