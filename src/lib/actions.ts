'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/firebase-admin';
import { db } from '@/lib/firebase-admin';
import { headers } from 'next/headers';
import { mockChat } from '@/lib/mock-data';
import type { TranscriptionItem } from './types';
import { analyzeConsolidatedChat } from '@/ai/flows/analyze-consolidated-chat';
import { FieldValue } from 'firebase-admin/firestore';

async function getUserId() {
  const authorization = headers().get('Authorization');
  if (authorization?.startsWith('Bearer ') && auth) {
    const idToken = authorization.split('Bearer ')[1];
    try {
      const decodedToken = await auth.verifyIdToken(idToken);
      return decodedToken.uid;
    } catch (error) {
      console.error('Error verifying auth token:', error);
      return null;
    }
  }
  return null;
}

export async function createProject(name: string): Promise<string | null> {
  const userId = await getUserId();
  if (!userId) {
    throw new Error('User not authenticated.');
  }
  if (!db) {
    throw new Error('Firestore is not initialized.');
  }

  const originalChat = mockChat;
  
  const audioPlaceholders = [...originalChat.matchAll(/<(.*?-AUDIO-.*?\.opus)>/g)];
  const transcriptions: TranscriptionItem[] = audioPlaceholders.map(match => ({
    id: match[1],
    text: '',
  }));
  
  let chatWithPlaceholders = originalChat;
  audioPlaceholders.forEach(match => {
    chatWithPlaceholders = chatWithPlaceholders.replace(match[0], `<${match[1]}>`);
  });

  const projectData = {
    userId,
    name,
    originalChat: chatWithPlaceholders,
    transcriptions,
    analysisResult: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  const projectRef = await db.collection('projects').add(projectData);
  revalidatePath('/dashboard');
  return projectRef.id;
}


export async function updateProjectTranscriptions(projectId: string, transcriptions: TranscriptionItem[]) {
    const userId = await getUserId();
    if (!userId) {
        throw new Error('User not authenticated.');
    }
    if (!db) {
        throw new Error('Firestore is not initialized.');
    }

    const projectRef = db.collection('projects').doc(projectId);
    const doc = await projectRef.get();

    if (!doc.exists || doc.data()?.userId !== userId) {
        throw new Error('Project not found or access denied.');
    }
    
    await projectRef.update({ 
        transcriptions,
        updatedAt: FieldValue.serverTimestamp(),
    });
    
    revalidatePath(`/dashboard/project/${projectId}`);
}

export async function runAiAnalysis(projectId: string, consolidatedChat: string): Promise<string> {
    const userId = await getUserId();
    if (!userId) {
        throw new Error('User not authenticated.');
    }
    if (!db) {
        throw new Error('Firestore is not initialized.');
    }

    const projectRef = db.collection('projects').doc(projectId);
    const doc = await projectRef.get();

    if (!doc.exists || doc.data()?.userId !== userId) {
        throw new Error('Project not found or access denied.');
    }

    const result = await analyzeConsolidatedChat({ consolidatedChat });
    const analysisResult = result.analysisResult;
    
    await projectRef.update({ 
        analysisResult,
        updatedAt: FieldValue.serverTimestamp(),
    });
    
    revalidatePath(`/dashboard/project/${projectId}`);
    return analysisResult;
}
