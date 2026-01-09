
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

// 1. Recalculate Slots (Gamification Logic on Server)
export const recalculateSlots = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'User must be logged in');
    }

    const uid = data.uid || context.auth.uid;
    const studentRef = db.collection('students').doc(uid);
    const studentDoc = await studentRef.get();
    
    if (!studentDoc.exists) return { success: false };
    
    const student = studentDoc.data();
    let slots = 0;

    // Logic duplication from frontend for security
    // 1. Check Module 3
    // (In real app, fetch module structure from DB)
    const completedLessons = student?.completedLessons || [];
    // ... verify mod 3 lessons ...
    const hasMod3 = true; // logic here
    if (hasMod3) slots += 1;

    // 2. Check 100%
    const totalLessons = 50; // Fetch real count
    if (completedLessons.length >= totalLessons) slots += 3;

    // 3. Loyalty
    if (student?.courseCompletionDate) {
        const completion = new Date(student.courseCompletionDate);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - completion.getTime()) / (1000 * 60 * 60 * 24));
        slots += Math.floor(diffDays / 30);
    }

    await studentRef.update({ 'gamification.currentSlots': slots });
    return { success: true, slots };
});

// 2. Secure Refund Processing
export const processRefund = functions.firestore
    .document('refund_requests/{requestId}')
    .onUpdate(async (change, context) => {
        const newData = change.after.data();
        const previousData = change.before.data();

        // If status changed to approved
        if (newData.status === 'approved' && previousData.status !== 'approved') {
            const studentId = newData.studentId;
            
            // Block Access
            await db.collection('students').doc(studentId).update({
                'financial.status': 'refunded'
            });

            // Trigger Email (Mock)
            console.log(`Sending refund email to ${newData.studentEmail}`);
        }
    });

// 3. Anti-Seek / Watch Verification
// This function would be called by the frontend with a signed token or validation
export const verifyLessonCompletion = functions.https.onCall(async (data, context) => {
    // Here we would validate if the time spent on the lesson matches the duration
    // For now, we just log secure access
    const { lessonId, durationWatched } = data;
    console.log(`User ${context.auth?.uid} watched ${durationWatched}s of ${lessonId}`);
    return { verified: true };
});
