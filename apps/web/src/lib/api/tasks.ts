import {
	TaskFilter,
	CreateTaskInput,
	UpdateTaskInput,
	Task
} from '@tasks/shared'
import { cookies } from 'next/headers'
import { SESSION_TOKEN_COOKIE } from '@/constants/cookies'
import { FetchClient } from '@/lib/api/index'

const API_URL: string = process.env.NEXT_PUBLIC_API_URL || ''

async function getSessionTokenFromCookie(): Promise<string | undefined> {
	const cookieStore = await cookies()
	return cookieStore.get(SESSION_TOKEN_COOKIE)?.value
}

const apiClient = new FetchClient({
	baseUrl: API_URL,
	getAuthToken: getSessionTokenFromCookie
})

export async function getTasks(
	filters?: Partial<TaskFilter>
): Promise<Array<Task>> {
	return apiClient.get('/tasks', {
		query: filters as Record<string, string | undefined>,
		auth: true
	})
}

export async function getTaskById(id: string): Promise<Task> {
	return apiClient.get(`/tasks/${id}`, {
		auth: true
	})
}

export async function createTask(payload: CreateTaskInput): Promise<Task> {
	return apiClient.post('/tasks', payload, {
		auth: true
	})
}

export async function updateTask(
	id: string,
	payload: UpdateTaskInput
): Promise<Task> {
	return apiClient.patch(`/tasks/${id}`, payload, {
		auth: true
	})
}

export async function deleteTask(id: string) {
	await apiClient.delete(`/tasks/${id}`, {
		auth: true,
		parseAs: 'void'
	})
}
export interface TaskStatistics {
	byStatus: Record<string, number>
	byPriority: Record<string, number>
}

export async function getTaskStatistics(): Promise<TaskStatistics> {
	return apiClient.get('/tasks/statistics', {
		auth: true
	})
}
