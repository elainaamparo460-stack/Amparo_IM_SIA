# Movie API Documentation #

This API allows you to browse and manage movies, genres, directors, actors, cast and reviews.

The API is available at `http://localhost:3000`

## Endpoints ##

### Status ###

GET `/`

Returns the status of the API.

## Movies ##

### List of movies ###

GET `/api/movies`

Returns a list of movies.

Optional query parameters:

- title: text contained in the title
- genreId: a number
- directorId: a number
- search: matches the title, genre, director or any actor in the cast


### Get a single movie ###

GET `/api/movies/:movieId`

Retrieve detailed information about a movie.

GET `/api/movies/:movieId/cast`

Returns the cast of a movie, with the details of each actor.

GET `/api/movies/:movieId/reviews`

Returns the reviews of a movie and their average rating.


### Add a movie ###

POST `/api/movies`

Allows you to add a new movie. Requires authentication.

The request body needs to be in JSON format and include the following properties:

 - `title` - String - Required
 - `releaseYear` - Integer (1888 to 2100) - Required
 - `genreId` - Integer (the genre must exist) - Required
 - `directorId` - Integer (the director must exist) - Required
 - `duration` - Number, in minutes - Required
 - `rating` - Number (0 to 10) - Required
 - `receivedOscar` - Boolean
 - `description` - String
 - `posterURL` - String
 - `trailerUrl` - String

Example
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
  "description": "A poor family schemes to become employed by a wealthy household."
}
```

The response body will contain the new movie, including its `movieId`.

### Update a movie ###

PUT `/api/movies/:movieId`

Replace an existing movie. Send all the required properties. Requires authentication.

PATCH `/api/movies/:movieId`

Update an existing movie. Requires authentication.

The request body needs to be in JSON format and allows you to update any of the movie properties.

 Example
```
PATCH /api/movies/29
Authorization: Bearer <YOUR TOKEN>

{
  "rating": 9
}
```

Only the user who added the movie can update it.

### Delete a movie ###

DELETE `/api/movies/:movieId`

Delete an existing movie, together with its cast and reviews. Requires authentication.

The request body needs to be empty.

 Example
```
DELETE /api/movies/29
Authorization: Bearer <YOUR TOKEN>
```

Only the user who added the movie can delete it.

## Genres ##

GET `/api/genres` - list of genres

GET `/api/genres/:genreId` - get a single genre

POST `/api/genres` - add a genre. Requires authentication.

 - `genreName` - String - Required (must be unique)
 - `description` - String

 Example
```
POST /api/genres
Authorization: Bearer <YOUR TOKEN>

{
  "genreName": "Thriller",
  "description": "Suspenseful films"
}
```

PUT `/api/genres/:genreId` - replace a genre. Requires authentication.

PATCH `/api/genres/:genreId` - update a genre. Requires authentication.

DELETE `/api/genres/:genreId` - delete a genre. Requires authentication. It cannot be deleted while a movie uses it.

## Directors and actors ##

Directors and actors have the same properties and the same routes.

GET `/api/directors` - list of directors

GET `/api/directors/:directorId` - get a single director

POST `/api/directors` - add a director. Requires authentication.

 - `firstName` - String - Required
 - `lastName` - String - Required
 - `nationality` - String - Required
 - `birthyear` - Integer (1850 to 2100) - Required
 - `photoURL` - String

 Example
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

PUT, PATCH and DELETE `/api/directors/:directorId` - replace, update and delete a director. Requires authentication. A director cannot be deleted while a movie uses them.

The same routes exist for actors: `/api/actors` and `/api/actors/:actorId`. An actor cannot be deleted while in the cast of a movie.

## Cast ##

GET `/api/cast` - list of cast entries.

Optional query parameters:

- movieId: a number
- actorId: a number

GET `/api/cast/:movieActorId` - get a single cast entry

POST `/api/cast` - add an actor to a movie. Requires authentication.

 - `movieId` - Integer - Required
 - `actorId` - Integer - Required
 - `characterName` - String - Required

 Example
```
POST /api/cast
Authorization: Bearer <YOUR TOKEN>

{
  "movieId": 29,
  "actorId": 1,
  "characterName": "Ki-woo"
}
```

PUT and PATCH `/api/cast/:movieActorId` - update a cast entry. Only `characterName` can change. Requires authentication.

DELETE `/api/cast/:movieActorId` - remove an actor from a movie. Requires authentication.

Only the user who added the movie can add, change or remove its cast. An actor can be in the cast of a movie only once.

## Reviews ##

GET `/api/reviews` - list of reviews.

Optional query parameters:

- movieId: a number

GET `/api/reviews/:reviewId` - get a single review

POST `/api/reviews` - add a review. Requires authentication.

 - `movieId` - Integer - Required
 - `reviewerName` - String - Required
 - `rating` - Integer (1 to 10) - Required
 - `comment` - String

 Example
```
POST /api/reviews
Authorization: Bearer <YOUR TOKEN>

{
  "movieId": 29,
  "reviewerName": "Elaina Amparo",
  "rating": 9,
  "comment": "Brilliant and unpredictable."
}
```

The review date is set by the server.

PUT, PATCH and DELETE `/api/reviews/:reviewId` - replace, update and delete a review. Requires authentication.

## API Authentication ##

To add, update or delete anything, you need to log in. Reading (GET) does not need a login.

POST `/api/auth/login`

The request body needs to be in JSON format and include the following properties:

 - `email` - String
 - `password` - String

 Example

 ```
 {
    "email": "user@example.com",
    "password": "your password"
}
 ```

The user must already exist in Firebase Authentication.

The response body will contain the access token (`token`, the same value as `idToken`). The access token is valid for 1 hour.

 Example response (200)

 ```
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

Send the token in the `Authorization` header: `Authorization: Bearer <YOUR TOKEN>`

**Possible errors**

Status code 400 - Bad input, or a genre, director, movie or actor that does not exist.

Status code 401 - Not logged in, wrong email or password, or the token is invalid or expired. Log in again.

Status code 403 - The movie belongs to another user.

Status code 404 - The record was not found.

Status code 409 - A duplicate (for example a genre name), or the record is still in use.
