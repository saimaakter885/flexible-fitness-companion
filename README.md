# Flexible Fitness Companion
Mobile fitness app for busy students. It finds free time from the user’s schedule and suggests workouts based on their time, location, fitness goal, and preferences. If the user skips or misses a workout, the app finds another available time and adjusts the plan. Users can also track their workouts, goals, and progress.

The project uses Django for the backend, PostgreSQL for the database, and React Native with Expo for the frontend.

## Features and Functionality
- User registration and login.
- Personal schedule management.
- Adding, editing, and deleting schedule activities.
- Exercise library with 871 exercises.
- Exercise search, filtering, details, and favorites.
- Personalized workout generation.
- Available workout time calculation.
- Workout saving and deletion.
- Workout completion and missed workout tracking.
- Missed workout rescheduling.
- Weekly fitness goals and progress tracking.
- Administrator access to add, edit, and delete exercises.

## Technology Stack
| Component | Technology |
|---|---|
| Frontend | React Native, Expo, TypeScript |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL |
| Authentication | Django REST Knox |
| Database Operations | Django ORM |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |
| Project Management | Jira |

The project follows a three-tier architecture with a monolithic backend. The frontend communicates with the backend through REST APIs using JSON. Django ORM handles database operations.

## Prerequisites
Make sure the following software is installed:

- Git
- Docker Desktop with Docker Compose
- Node.js (LTS version compatible with the project)
- npm
- A web browser such as Google Chrome or Microsoft Edge

Download links:

- Git: https://git-scm.com/downloads
- Docker Desktop: https://www.docker.com/products/docker-desktop/
- Node.js: https://nodejs.org/

Make sure Docker Desktop is running before starting the backend.

Python, Django, and PostgreSQL do not need to be installed separately because the backend and database run inside Docker containers.

## 1. Clone the Repository

Open a terminal and run:

```powershell
git clone https://github.com/saimaakter885/flexible-fitness-companion.git
```
Go to the project folder:

```powershell
cd flexible-fitness-companion
```

## 2. Run the Backend and Database

Make sure Docker Desktop is running.

Open a terminal in the project root and go to the backend folder:

```powershell
cd backend
```

Build and start the Docker containers:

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
The expected result is:

```text
System check identified no issues (0 silenced).
```
The backend runs at:

http://localhost:8000/

## 3. Import the Exercise Dataset

The prepared exercise dataset is stored in:

```text
data/exercises_prepared.json
```
The Django import command is located in:

```text
backend/exercises/management/commands/import_exercises.py
```
After starting the Docker containers and applying database migrations, run the following command from the backend folder:

```powershell
docker compose exec web python manage.py import_exercises
```

When importing into an empty database, the expected result is:

```text
Imported 871 new exercises.
Total exercises in database: 871
```
If all exercises already exist in the database, the expected result is:

```text
Imported 0 new exercises.
Total exercises in database: 871
```

The exercise dataset must be imported when setting up a new database.

## 4. Run the Frontend
Keep the backend and database containers running.
Open a new terminal in the project root.
Go to the frontend folder:

```powershell
cd frontend
```
Install the frontend dependencies:
```bash
npm install
```
For Windows PowerShell, use:

```powershell
npm.cmd install
```
Start the Expo web application:

```bash
npx expo start --web
```
For Windows PowerShell, use:

```powershell
npx.cmd expo start --web
```
The default frontend URL is:

http://localhost:8081/

## 5. User Registration and Login

create a new account using:
- Full name
- Email address
- Password
- Confirm password
After registration, log in using the registered email address and password.

## 6. Using the Application
### Personal Schedule

- Open My Schedule.
- Add activities with their names, days, start times, and end times.
- Edit or delete existing activities when needed.

### Exercise Library

Open the Exercise Library:

http://localhost:8081/explore

Users can browse exercises, search by name, filter exercises, view exercise details, and manage favorites.

### Workout Generation

- Open My Schedule and select a day.
- Open the workout generation feature.
- Select workout duration, preferred time, fitness goal, experience level, location, equipment, and muscle focus.
- Generate a personalized workout.
- Review the workout and suggested time.
- Keep the workout or change the suggested plan or time.

Select a day with enough available time to generate a workout.

### Workout Management

Saved workouts appear in the personal schedule. 
Users can open workout details and mark workouts as completed or missed.
Missed workouts can be rescheduled when another available time is found.

### Fitness Goals and Progress

Open My Progress from the schedule screen.
Users can set weekly workout and duration goals and view:
- Weekly workout progress.
- Weekly workout minutes.
- Completed workouts.
- Missed workouts.
- Scheduled workouts.
- Total workout minutes.
- Workout completion rate.

## 7. Creating an Administrator Account
Administrator accounts have additional access to manage the Exercise Library.
Open a terminal in the backend folder while Docker is running.
Run:

```powershell
docker compose exec web python manage.py createsuperuser
```
Follow the instructions displayed in the terminal.

Use the same email address for both the username and email fields.

For example:
```text
Username: james.wilson@example.com
Email address: james.wilson@example.com
```
Create a password when prompted.
After creating the administrator account, log in to the frontend using the administrator email address and password.
Open the Exercise Library.
Administrators can:

- Add new exercises.
- Edit existing exercises.
- Delete exercises.

Regular users do not have access to these administrator controls.

## 8. Software Testing
### Backend Tests

From the backend folder, run:

```powershell
docker compose exec web python manage.py test
```

The automated backend tests should complete successfully and display `OK`.

Check the Django configuration:

```powershell
docker compose exec web python manage.py check
```

Check for missing database migrations:

```powershell
docker compose exec web python manage.py makemigrations --check --dry-run
```
The expected result is:

```text
No changes detected
```

### Frontend TypeScript Check

Open a terminal in the frontend folder after installing dependencies.
Run:

```powershell
npx tsc --noEmit
```
If the command finishes without displaying errors, the TypeScript check passed.

For Windows PowerShell execution policy issues, use:

```powershell
npx.cmd tsc --noEmit
```

## 9. Troubleshooting
### Docker is not running
Open Docker Desktop and wait until the Docker engine starts.

From the backend folder, run:

```powershell
docker compose up -d --build
```

### Backend is not responding

Check the containers:

```powershell
docker compose ps
```

Check the backend logs:

```powershell
docker compose logs web
```
Make sure the backend is running on port 8000.

### Database connection error

Wait until PostgreSQL finishes starting, then run:

```powershell
docker compose exec web python manage.py migrate
```

### Exercise Library is empty

Make sure the user is logged in.
Make sure the exercise dataset has been imported:

```powershell
docker compose exec web python manage.py import_exercises
```

### Frontend cannot connect to the backend
Make sure both the frontend and backend are running.
The backend should be available on port 8000 and the frontend on port 8081.
Check that these ports are not being used by another application.

### Authentication or session expired
Log in again using the registered email address and password.
Authentication tokens can expire after inactivity.

### No available workout time
Select another day, reduce the workout duration, or check the existing schedule activities and saved workouts.
The system only generates workouts when a suitable available time is found.
