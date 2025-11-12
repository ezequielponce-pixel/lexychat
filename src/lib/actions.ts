'use server';

import { revalidatePath } from 'next/cache';
// Server-side admin SDK is removed to prevent initialization errors.
// All Firebase operations will be handled on the client side.

export async function revalidateDashboard() {
  revalidatePath('/dashboard');
}

export async function revalidateProjectPath(projectId: string) {
    revalidatePath(`/dashboard/project/${projectId}`);
}
