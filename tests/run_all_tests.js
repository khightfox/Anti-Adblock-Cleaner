/**
 * Anti-Adblock Cleaner 2.0 - Test Runner CLI
 * Menjalankan suite ujian dan memaparkan laporan yang mudah difahami.
 */

const { spawn } = require('child_process');
const path = require('path');

console.log('====================================================');
console.log('   Anti-Adblock Cleaner 2.0 — Test Verification');
console.log('====================================================\n');

const testFile = path.join(__dirname, 'test_cases.test.js');
const runner = spawn(process.execPath, ['--test', testFile], { stdio: 'inherit' });

runner.on('close', (code) => {
  console.log('\n----------------------------------------------------');
  if (code === 0) {
    console.log('   KEPUTUSAN: SEMUA 15 UJIAN AUTOMATIK LULUS (PASS)');
    console.log('   STATUS: READY FOR DEVICE TESTING (FASA 7)');
  } else {
    console.error(`   KEPUTUSAN: Ujian Gagal dengan kod ralat: ${code}`);
  }
  console.log('----------------------------------------------------\n');
  process.exit(code);
});
