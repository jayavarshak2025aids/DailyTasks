# Student Management API

A basic Express REST API that stores students in memory. Data is cleared when the server restarts.

## Run

```sh
npm start
```

The API listens on `http://localhost:3000` by default. Set `PORT` to use a different port.

## Endpoints

All student endpoints use `/students`. Send JSON with `Content-Type: application/json`.

| Method | Path | Success status | Description |
| --- | --- | --- | --- |
| POST | `/students` | 201 | Create a student. Send a non-empty JSON object, for example `{"name":"Alex","age":20,"course":"Science"}`. The API assigns the ID. |
| GET | `/students` | 200 | Return all students. |
| GET | `/students/:id` | 200 | Return one student. |
| PUT | `/students/:id` | 200 | Replace a student's fields with the submitted non-empty JSON object. The ID remains unchanged. |
| DELETE | `/students/:id` | 204 | Delete a student. |

Invalid student data returns `400`; requests for a missing student return `404`.

## Test with Postman

Start the server, then import [Student Management System.postman_collection.json](postman/Student%20Management%20System.postman_collection.json) into Postman and run the collection in order. It creates a student, checks list/read/update/delete, and verifies the deleted student returns `404`.
