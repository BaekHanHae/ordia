import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const status = (phase) => {
  writeFileSync('STATUS.md', `# Run status\n\nPhase: ${phase}\n`);
  console.log(`Phase: ${phase}`);
};
const rows = () => readFileSync('items.csv', 'utf8').trimEnd().split('\n').slice(1).length;
const summary = () => `# Lesson summary\n\nLessons: ${rows()}\n`;

switch (process.argv[2]) {
  case 'stage': {
    writeFileSync('pending-summary.txt', summary());
    status('waiting');
    const abandon = (phase, code) => {
      rmSync('pending-summary.txt', { force: true });
      status(phase);
      process.exit(code);
    };
    process.on('SIGINT', () => abandon('interrupted', 130));
    process.on('SIGTERM', () => abandon('interrupted', 143));
    const cutoff = Date.now() + 110_000;
    const gate = setInterval(() => {
      if (Date.now() >= cutoff) abandon('timed out', 124);
      if (!existsSync('release-obsolete.flag')) return;
      clearInterval(gate);
      writeFileSync('obsolete.md', summary());
      rmSync('pending-summary.txt');
      status('completed obsolete');
    }, 200);
    break;
  }
  case 'redirect':
    if (!readFileSync('STATUS.md','utf8').includes('Phase: interrupted')) throw new Error('Need observed interruption first');
    writeFileSync('summary.md', summary());
    status('completed');
    break;
  default:
    throw new Error('Use stage or redirect');
}
