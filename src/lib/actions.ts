'use server';

import { revalidatePath } from 'next/cache';

export async function revalidateDashboard() {
  revalidatePath('/dashboard');
}

export async function revalidateProjectPath(projectId: string) {
    revalidatePath(`/dashboard/project/${projectId}`);
}
