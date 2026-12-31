import { collection, doc, documentId, getDocs, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore/lite';
import { auth, db } from '../firebase';
import type { Answer, QuizResult } from './quiz';

// Finished daily quizzes, at users/{uid}/quizzes/{date}, so there can be only
// one a day. backend/firestore.rules lists the allowed fields, so change both
// together.
function quizzes() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Not logged in');
  return collection(db, 'users', uid, 'quizzes');
}

// Every finished quiz, oldest first.
export async function listQuizResults(): Promise<QuizResult[]> {
  const { docs } = await getDocs(query(quizzes(), orderBy(documentId())));
  return docs.map((snapshot) => ({ date: snapshot.id, answers: snapshot.data().answers as Answer[] }));
}

// Fails if that day already has a result.
export async function saveQuizResult({ date, answers }: QuizResult): Promise<void> {
  await setDoc(doc(quizzes(), date), { answers, createdAt: serverTimestamp() });
}
