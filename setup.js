const { execSync } = require('child_process');

function run(cmd) {
  console.log(`\n▶ Running: ${cmd}`);
  try {
    execSync(cmd, { stdio: 'inherit' });
    console.log(`✅ Done: ${cmd}`);
  } catch (error) {
    console.error(`❌ Failed: ${cmd}`);
  }
}

console.log("=== Starting Setup ===");
run('npm install');
run('npx prisma generate');
run('npm run build');
console.log("=== Setup Finished! ===");