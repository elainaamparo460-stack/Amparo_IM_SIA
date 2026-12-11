// Sets the owner (createdBy) of movies to the Firebase user with the given email.
//
//   npm run set-owner -- you@example.com          only movies that have no owner yet
//   npm run set-owner -- you@example.com --all    every movie (replaces existing owners)
const db = require('./configuration/firebaseConfig');
const auth = require('./configuration/firebaseAuth');

const args = process.argv.slice(2);
const all = args.includes('--all');
const email = args.find((a) => !a.startsWith('--'));

async function main() {
  if (!email) {
    console.error('Usage: npm run set-owner -- <email> [--all]');
    process.exit(1);
  }

  const user = await auth.getUserByEmail(email.trim());
  console.log(`Owner: ${user.email} (uid ${user.uid})`);

  const snap = await db.collection('movies').get();
  let batch = db.batch();
  let pending = 0;
  let changed = 0;

  for (const doc of snap.docs) {
    const current = doc.get('createdBy');
    if (!all && current) continue;
    if (current === user.uid) continue;
    batch.update(doc.ref, { createdBy: user.uid });
    changed++;
    if (++pending === 400) {
      await batch.commit();
      batch = db.batch();
      pending = 0;
    }
  }
  if (pending) await batch.commit();

  console.log(`Done. ${changed} of ${snap.size} movie(s) now belong to ${user.email}.`);
}

main().then(() => process.exit(0)).catch((err) => {
  if (err.code === 'auth/user-not-found') console.error(`No Firebase user with the email "${email}".`);
  else console.error(err);
  process.exit(1);
});