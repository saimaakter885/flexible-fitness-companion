# Flexible Fitness Companion
Mobile fitness app for busy students. It finds free time from the user’s schedule and suggests workouts based on their time, location, fitness goal, and preferences. If the user skips or misses a workout, the app finds another available time and adjusts the plan. Users can also track their workouts, goals, and progress.

The project uses Django for the backend, PostgreSQL for the database, and React Native with Expo for the frontend.

## Changes made and Updates
### Backend
- Connected PostgreSQL with Django using Docker.
- Imported exercises into PostgreSQL.
- Created the Exercise model to store exercise info.
- Created an API to get exercises from the database.
- Added CORS support for frontend and backend communication.

### Frontend
- Connected the React Native frontend with the Django Exercise API.
- Added Exercise Library and Exercise Details screens to display data from the backend.

## 1. Run the Backend and Database
Make sure Docker Desktop is running.
Open the terminal in the project root.
Go to the backend folder:

```powershell
cd backend
```
Build and start Django and PostgreSQL:

```powershell
docker compose up -d --build
```
Check the running containers:

```powershell
docker compose ps
```
Apply database migrations:

```powershell
docker compose exec web python manage.py migrate
```
Check the Django configuration:

```powershell
docker compose exec web python manage.py check
```
The backend runs at:
http://localhost:8000/

## 2. Exercise Database
The prepared dataset is stored in:

```text
data/exercises_prepared.json
```
### Import Exercise Data
The import command is located in:

```text
backend/exercises/management/commands/import_exercises.py
```
When you clone the repository and create a new PostgreSQL database, you need to import the exercise dataset.

After starting Docker and applying database migrations, run the following command from the `backend` folder:

```powershell
docker compose exec web python manage.py import_exercises
```
After importing the dataset into an empty database, the terminal should display:

```text
Imported 871 new exercises.
Total exercises in database: 871
```
If all 871 exercises already exist, it should display:

```text
Imported 0 new exercises.
Total exercises in database: 871
```
## 3. Exercise API
After starting the backend and importing the data, open:

http://localhost:8000/api/exercises/

This API returns exercise information from PostgreSQL in JSON format.

## 4. Run the Frontend
Keep the backend and PostgreSQL containers running.
Open another terminal in the project root.
Go to the frontend folder:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Start Expo:

```powershell
npx expo start --web
```

Expo will display the local frontend URL in the terminal. In our development setup, it runs at:

http://localhost:8081/

Open the Exercise Library:

http://localhost:8081/explore

Both the frontend and backend must be running to load exercises.

## 5. Frontend and Backend Integration
The frontend API service is located in:

```text
frontend/src/services/api.ts
```
The Exercise Library screen is located in:

```text
frontend/src/app/explore.tsx
```
When a user selects an exercise, the app opens:

```text
frontend/src/app/exercise/[id].tsx
```
added CORS configuration in Django so the frontend running on port 8081 can communicate with the backend running on port 8000.

## 6. Creating admin account
Execute the following:

```powershell
docker compose exec web python manage.py createsuperuser
```

Follow the instructions, noting that the username and email should be the same.
