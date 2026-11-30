
const admin = require('firebase-admin');

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function analyzeUsers() {
  try {
    console.log('Fetching all users from Firestore...');
    const usersSnapshot = await db.collection('users').get();

    if (usersSnapshot.empty) {
      console.log('No users found in the "users" collection.');
      return;
    }

    // Updated roleCounts to include all roles
    const roleCounts = {
      'Medical Student': 0,
      'Intern': 0,
      'Medical Officer': 0,
      'Resident': 0,
      'Consultant': 0,
      'Other': 0,
      'Unspecified': 0 
    };

    let totalUsers = 0;

    usersSnapshot.forEach(doc => {
      totalUsers++;
      const user = doc.data();
      
      if (user.role && roleCounts.hasOwnProperty(user.role)) {
        roleCounts[user.role]++;
      } else {
        roleCounts['Unspecified']++;
      }
    });

    console.log('\n--- User Data Overview ---');
    console.log(`Total number of users: ${totalUsers}`);
    console.log('\nBreakdown by Role:');
    console.log(`- Medical Students: ${roleCounts['Medical Student']}`);
    console.log(`- Interns: ${roleCounts['Intern']}`);
    console.log(`- Medical Officers: ${roleCounts['Medical Officer']}`);
    console.log(`- Residents: ${roleCounts['Resident']}`);
    console.log(`- Consultants: ${roleCounts['Consultant']}`);
    console.log(`- Other: ${roleCounts['Other']}`);
    console.log(`- Unspecified: ${roleCounts['Unspecified']}`);
    console.log('--------------------------\n');

  } catch (error) {
    console.error('Error fetching or analyzing users:', error);
  }
}

analyzeUsers();
