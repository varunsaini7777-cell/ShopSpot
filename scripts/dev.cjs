const { spawn } = require('node:child_process');
const path = require('node:path');
const children = ['server', 'client'].map(dir =>
  spawn(process.execPath, [process.env.npm_execpath, 'run', 'dev'], {
    cwd: path.resolve(__dirname, '..', dir), stdio: 'inherit'
  })
);
for (const child of children) {
  child.once('exit', code => {
    if (code) process.exitCode = code;
    for (const other of children) if (other !== child) other.kill();
  });
}
