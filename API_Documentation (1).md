# Movie API Documentation

REST API for a Movie Management website, built with Express and Firebase. It manages movies, genres, directors, actors, cast and reviews.

| | |
|---|---|
| **Base URL** | `http://localhost:3000` |
| **Format** | JSON |
| **Reading (GET)** | Public, no login needed |
| **Changing (POST, PUT, PATCH, DELETE)** | Login required (Bearer token) |

## Table of Contents

1. [Installation and Setup](#installation-and-setup)
   - [Requirements](#requirements)
   - [Install the dependencies](#install-the-dependencies)
   - [Firebase setup](#firebase-setup)
   - [Environment configuration](#environment-configuration)
   - [Run the API](#run-the-api)
   - [Project structure](#project-structure)
2. [Authentication](#authentication)
3. [Status Codes](#status-codes)
4. [Path and Query Parameters](#path-and-query-parameters)
   - [Path parameters](#path-parameters)
   - [Query parameters](#query-parameters)
5. [Movies](#movies)
6. [Genres](#genres)
7. [Directors](#directors)
8. [Actors](#actors)
9. [Cast](#cast)
10. [Reviews](#reviews)
11. [Editing and Deleting](#editing-and-deleting)
12. [Record IDs](#record-ids)
13. [Testing in Postman](#testing-in-postman)
14. [Troubleshooting](#troubleshooting)
15. [Security Notes](#security-notes)

---

## Installation and Setup

### Requirements

| Tool | Version | Used for |
|---|---|---|
| [Node.js](https://nodejs.org) | 18 or newer | Runs the API |
| npm | Comes with Node.js | Installs the dependencies |
| Firebase project | | Cloud Firestore (database) and Authentication (login) |
| [Postman](https://www.postman.com) | Any | Testing the API |

### Install the dependencies

Open a terminal in the project folder and run:

```
npm install
```

| Package | Purpose |
|---|---|
| `express` | REST API framework |
| `firebase-admin` | Connects to Firestore and checks login tokens |
| `cors` | Allows the website to call the API |
| `dotenv` | Loads the `.env` file |

### Firebase setup

1. In the [Firebase console](https://console.firebase.google.com), create or open your project.
2. **Firestore Database:** click **Create database**.
3. **Authentication:** click **Get started**, then turn on **Email/Password** under **Sign-in method**.
4. **Authentication, Users:** click **Add user** and enter an email and password. You use these to log in.
5. **Service account key:** go to **Project settings**, **Service accounts**, then click **Generate new private key**. Save the file as `credentials/serviceAccountKey.json` in the project folder.

### Environment configuration

Copy `.env.example` to `.env` and fill it in:

| Variable | Required | Description |
|---|---|---|
| `FIREBASE_API_KEY` | Yes | Web API key. Find it in **Project settings**, **General**, **Your apps** (`apiKey`) |
| `PORT` | No | Port of the API (default `3000`) |
| `CORS_ORIGIN` | No | Website allowed to call the API, for example `http://localhost:5173` |

```
FIREBASE_API_KEY=your web api key
```

`credentials/` and `.env` hold secrets. They are listed in `.gitignore`, so never upload them to GitHub.

### Run the API

| Command | What it does |
|---|---|
| `npm run test:firestore` | Checks the connection. It prints `Successfully connected to Firestore!` |
| `npm start` | Starts the API at `http://localhost:3000` |
| `npm run dev` | Starts the API and restarts it when a file changes |
| `npm run set-owner -- <email> --all` | Makes that user the owner of every movie |

Open `http://localhost:3000/api/movies` in a browser. A list of movies means the API works.

### Project structure

| Path | Purpose |
|---|---|
| `server.js` | App setup, routes and error handler |
| `routes/` | URL to controller |
| `controllers/` | Request handling |
| `services/` | Firestore access, validation, ownership rules |
| `middleware/` | Token check and error handler |
| `configuration/` | Firebase Admin and Auth setup |
| `credentials/` | Service account key (not uploaded to GitHub) |

---

## Authentication

**POST** `/api/auth/login`

| Field | Type | Required |
|---|---|---|
| `email` | String | Yes |
| `password` | String | Yes |

```
POST /api/auth/login

{ "email": "elaiash@example.com", "password": "123456" }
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
## Endpoints

| Resource | Routes |
|---|---|
| Movies | `GET /api/movies` (`?title=` `?genreId=` `?directorId=` `?search=`), `GET /api/movies/:id`, `GET /api/movies/:id/cast`, `GET /api/movies/:id/reviews`, `POST`, `PUT /:id`, `PATCH /:id`, `DELETE /:id` |
| Genres | `GET /api/genres`, `GET /:id`, `POST`, `PUT /:id`, `PATCH /:id`, `DELETE /:id` |
| Directors | same five routes under `/api/directors` |
| Actors | same five routes under `/api/actors` |
| Cast (movie ↔ actor) | `/api/cast` (`?movieId=` `?actorId=`) with the same routes. Only `characterName` can change |
| Reviews | `/api/reviews` (`?movieId=`) with the same routes. The review date is set by the server |
| Maintenance | `POST /api/admin/migrate-legacy`, `POST /api/admin/remove-duplicates` (login needed) |

`:id` is the document ID (the same number as `movieId`, `genreId`, ...).
`?search=` matches a movie's title, genre, director or any actor in its cast, like the website's search box.
Deleting a movie also deletes its cast entries and reviews.

## Path and Query Parameters

### Path parameters

A path parameter is part of the URL. It is **required** and identifies one record. Replace the `:name` with the record's ID (a whole number).

```
GET /api/movies/30
```

| Parameter | Used in | Type | Description |
|---|---|---|---|
| `:movieId` | `/api/movies/:movieId`<br>`/api/movies/:movieId/cast`<br>`/api/movies/:movieId/reviews` | Integer | ID of the movie |
| `:genreId` | `/api/genres/:genreId` | Integer | ID of the genre |
| `:directorId` | `/api/directors/:directorId` | Integer | ID of the director |
| `:actorId` | `/api/actors/:actorId` | Integer | ID of the actor |
| `:movieActorId` | `/api/cast/:movieActorId` | Integer | ID of the cast entry. This is **not** the `movieId` or `actorId` |
| `:reviewId` | `/api/reviews/:reviewId` | Integer | ID of the review |

Path parameters work on GET (one record), PUT, PATCH and DELETE. If no record has that ID, the API answers `404` with a message such as `Movie not found.`, `Genre not found.`, `Director not found.`, `Actor not found.`, `Cast entry not found.` or `Review not found.`

### Query parameters

A query parameter is **optional**. It goes after `?` at the end of the URL. Join several with `&`.

```
GET /api/movies?genreId=1&directorId=5
```

- They only work on GET list endpoints (`GET /api/movies`, `GET /api/cast`, `GET /api/reviews`).
- When you use more than one, a record must match all of them.
- A parameter that is not listed below is ignored.
- Single-record endpoints (for example `GET /api/movies/:movieId`) and the endpoints under `/api/movies/:movieId/` take no query parameters.
- `GET /api/genres`, `GET /api/directors` and `GET /api/actors` take no query parameters. They always return every record.

| Path | Parameter | Type | Description |
|---|---|---|---|
| `/api/movies` | `title` | String | Movies whose title contains this text (not case sensitive) |
| | `genreId` | Integer | Only movies of this genre |
| | `directorId` | Integer | Only movies of this director |
| | `search` | String | Movies whose title, genre, director or an actor matches this text (not case sensitive) |
| `/api/cast` | `movieId` | Integer | Only cast entries of this movie |
| | `actorId` | Integer | Only cast entries of this actor |
| `/api/reviews` | `movieId` | Integer | Only reviews of this movie |

**Examples**

```
GET /api/movies?title=dark
GET /api/movies?genreId=1&directorId=5
GET /api/movies?search=nolan
GET /api/cast?movieId=30
GET /api/cast?movieId=30&actorId=1
GET /api/reviews?movieId=30
```

A filter that matches nothing is not an error. The API answers `200` with an empty list `[]`.

---

## Movies

The database  has 6 collections:
  1. movies
  2. genres
  3. directors
  4. actors
  5. movieActors   (called "cast" in the API)
  6. reviews

 ------------------------------------
1. MOVIES   (API path: /api/movies)
-------------------------------------
ID field: movieId
 
  Field            Type      Required   Rules
  ---------------  --------  ---------  ---------------------------------
  movieId          Integer   Auto       Given by the server
  title            String    Yes        Not empty
  releaseYear      Integer   Yes        1888 to 2100
  genreId          Integer   Yes        The genre must exist
  directorId       Integer   Yes        The director must exist
  duration         Number    Yes        Minutes, more than 0
  rating           Number    Yes        0 to 10
  receivedOscar    Boolean   No         Default false
  description      String    No
  posterURL        String    No         http or https link
  trailerUrl       String    No         http or https link
 
Notes:
  - The user who adds a movie becomes its owner. Only the owner can
    change or delete it, or change its cast.
  - Deleting a movie also deletes its cast entries and reviews.
 
 
-------------------------------------
2. GENRES   (API path: /api/genres)
-------------------------------------
ID field: genreId
 
  Field            Type      Required   Rules
  ---------------  --------  ---------  ---------------------------------
  genreId          Integer   Auto       Given by the server
  genreName        String    Yes        Must be unique
  description      String    No
 
Notes:
  - A genre used by a movie cannot be deleted (409).
 
-------------------------------------
3. DIRECTORS   (API path: /api/directors)
-------------------------------------
ID field: directorId
 
  Field            Type      Required   Rules
  ---------------  --------  ---------  ---------------------------------
  directorId       Integer   Auto       Given by the server
  firstName        String    Yes
  lastName         String    Yes
  nationality      String    Yes
  birthyear        Integer   Yes        1850 to 2100
  photoURL         String    No         http or https link
 
Notes:
  - The same first and last name cannot be added twice (409).
  - A director used by a movie cannot be deleted (409).
 
 
-------------------------------------
4. ACTORS   (API path: /api/actors)
-------------------------------------
ID field: actorId
 
Same fields as directors (firstName, lastName, nationality, birthyear,
photoURL), with actorId as the ID.
 
Notes:
  - The same first and last name cannot be added twice (409).
  - An actor who is in a cast cannot be deleted (409). Remove them from
    the cast first.
 
 
-------------------------------------
5. MOVIEACTORS / CAST   (API path: /api/cast)
-------------------------------------
ID field: movieActorId
Links one actor to one movie.
 
  Field            Type      Required   Rules
  ---------------  --------  ---------  ---------------------------------
  movieActorId     Integer   Auto       Given by the server
  movieId          Integer   Yes        The movie must exist
  actorId          Integer   Yes        The actor must exist
  characterName    String    Yes        Only this can change later
 
Notes:
  - An actor can be in the cast of a movie only once (409).
  - Only the movie's owner can add, change or remove its cast (403).
 
 
-------------------------------------
6. REVIEWS   (API path: /api/reviews)
-------------------------------------
ID field: reviewId
 
  Field            Type      Required   Rules
  ---------------  --------  ---------  ---------------------------------
  reviewId         Integer   Auto       Given by the server
  movieId          Integer   Yes        The movie must exist
  reviewerName     String    Yes
  rating           Integer   Yes        1 to 10
  comment          String    No
  reviewDate       Date      Auto       Set by the server
 
Notes:
  - A review stays with its movie. Only reviewerName, rating and comment
    can change.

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

`GET /api/movies` accepts the optional query parameters `title`, `genreId`, `directorId` and `search`. See [Query parameters](#query-parameters).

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

---

## Editing and Deleting

**PUT** replaces a record: send all the required fields. **PATCH** changes only the fields you send. **DELETE** needs an empty body. All three need a [token](#authentication).

| Resource | What can change |
|---|---|
| Movies | Every field. PUT needs all the required fields |
| Genres, Directors, Actors | Every field. PUT needs all the required fields |
| Cast | Only `characterName`. The movie and actor of a cast entry stay fixed |
| Reviews | `reviewerName`, `rating` and `comment`. The movie stays fixed |

**Who can edit**

- Only the user who added a movie can replace, update or delete it, or add, change or remove its cast. Anyone else gets `403`.
- A movie added before owners were recorded has no owner. Any logged-in user can edit it, and the first user who saves it becomes its owner.
- Genres, directors, actors and reviews have no owner. Any logged-in user can change or delete them.
- Every movie in a response has `canEdit` (`true` or `false`) for the user who asked. To get the right value, send your token on GET requests too.

**What happens when you delete**

| Record | Result |
|---|---|
| Movie | Deleted together with its cast entries and reviews |
| Genre | `409` if a movie still uses it |
| Director | `409` if a movie still uses them |
| Actor | `409` if they are in the cast of a movie. Remove them from the cast first |
| Cast entry, Review | Deleted |

A deleted record cannot be brought back.

---

## Record IDs

Every record has a whole-number ID that the server gives it. It starts at `1` and goes up by one for each new record of the same kind. IDs of deleted records are not used again.

| Record | ID field | Used in the URL as |
|---|---|---|
| Movie | `movieId` | `:movieId` |
| Genre | `genreId` | `:genreId` |
| Director | `directorId` | `:directorId` |
| Actor | `actorId` | `:actorId` |
| Cast entry | `movieActorId` | `:movieActorId` |
| Review | `reviewId` | `:reviewId` |

- You cannot choose an ID. If you send one in the body, the server ignores it.
- The ID in the URL is the same number as the ID field. For example, `GET /api/movies/30` returns the movie with `movieId` `30`.
- Other records point to a record by its ID. A movie has `genreId` and `directorId`. A cast entry has `movieId` and `actorId`. A review has `movieId`. The record they point to must exist (`400` if not).

---

## Testing in Postman

1. Start the API with `npm start`.
2. **Log in.** Create a `POST` request to `http://localhost:3000/api/auth/login`. In **Body**, choose **raw** and **JSON**, then send:
   ```json
   { "email": "user@example.com", "password": "your password" }
   ```
3. Copy the value of `idToken` from the response.
4. **Make a change.** Create a `POST`, `PUT`, `PATCH` or `DELETE` request. In the **Authorization** tab, choose **Bearer Token** and paste the token.
5. For POST, PUT and PATCH, set **Body** to **raw** and **JSON**, then write the fields. For DELETE, leave the body empty.
6. Click **Send** and check the status code and the `message`.

GET requests need no token. The token lasts 1 hour. After that, log in again and paste the new one.

---

## Troubleshooting

| Problem | Cause | What to do |
|---|---|---|
| The API does not start | `credentials/serviceAccountKey.json` is missing or wrong | Generate a new private key in Firebase and save it in `credentials/` |
| `npm run test:firestore` fails | Wrong key, or Firestore is not created | Check the key file, and make sure **Create database** was done in Firebase |
| Port already in use | Another program uses port `3000` | Close it, or set `PORT` in `.env` |
| `FIREBASE_API_KEY is not set` (`500`) | The `.env` file is missing or empty | Add `FIREBASE_API_KEY` to `.env` and restart the API |
| `Wrong email or password.` (`401`) | The user is not in Firebase, or the password is wrong | Add the user under **Authentication, Users**. Check that **Email/Password** is on |
| `Login failed (...)` (`502`) | Firebase refused the login request | Check that `FIREBASE_API_KEY` is the correct Web API key |
| `Please log in to make changes.` (`401`) | No `Authorization` header | Add `Authorization: Bearer <YOUR TOKEN>` |
| `Your login is invalid or has expired...` (`401`) | The token is wrong or older than 1 hour | Log in again and use the new `idToken` |
| `Only the user who added this movie can change or delete it.` (`403`) | The movie belongs to another user | Log in as the user who added it |
| `The request body is not valid JSON.` (`400`) | A typo in the JSON, or Postman body is not set to JSON | Check quotes and commas. Set **Body** to **raw** and **JSON** |
| `Genre #5 does not exist.` (`400`) | A `genreId`, `directorId`, `movieId` or `actorId` that is not in the database | Create that record first, or use an ID that exists |
| `409` on POST or PUT | The name already exists, or an actor is already in that cast | Use a different name, or edit the existing record |
| `409` on DELETE | The record is still in use | Remove or change the records that use it first |
| `Route not found` (`404`) | Wrong URL | Check the spelling, and that the path starts with `/api` |
| `Movie not found.` (`404`) | No record has that ID | Check the ID with the list endpoint |
| `The request is too large.` (`413`) | The body is bigger than 2 MB | Send a smaller body, for example a smaller poster image |
| The website shows a CORS error | The website's address is not allowed | Set `CORS_ORIGIN` in `.env` to the website's address and restart the API |
| `Something went wrong on the server.` (`500`) | An unexpected error | Read the message in the terminal where the API runs |

---

## Security Notes

- `credentials/serviceAccountKey.json` and `.env` hold secrets. They are listed in `.gitignore`. Never upload, zip, share or commit them. If one is shared by mistake, generate a new key in Firebase and delete the old one.
- Reading is public. Every change needs a Firebase login token, and the API checks the token with Firebase on each request.
- Tokens expire after 1 hour. Do not share your token. Anyone who has it can make changes as you until it expires.
- The API runs on `http://localhost` for development. If you put it online, use HTTPS, so that passwords and tokens are not sent in plain text.
- Set `CORS_ORIGIN` to your website's address so that other websites cannot call the API from a browser.
- The website does not read or write Firestore directly, so you can close the database to the outside. In **Firestore, Rules**, publish a rule that denies all reads and writes. The API still works because the Admin SDK ignores these rules.
- The owner's ID (`createdBy`) is never sent in a response. Only `canEdit` is.
- Server errors show a general message. The details are only written in the terminal.
