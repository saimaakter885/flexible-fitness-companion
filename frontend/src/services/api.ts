const API_BASE_URL = 'http://localhost:8000/api';
export async function getExercises() {
    const response = await fetch(`${API_BASE_URL}/exercises/`);

    if (!response.ok) {
    throw new Error(`Failed to load exercises: ${response.status}`);
    }
    return response.json();
}