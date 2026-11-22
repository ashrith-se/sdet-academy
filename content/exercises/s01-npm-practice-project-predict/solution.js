export function predictNpmRun(jsonText, scriptName) {
  const pkg = JSON.parse(jsonText);
  const scripts = pkg.scripts ?? {};
  if (!Object.hasOwn(scripts, scriptName)) {
    return {
      stdout: [],
      stderr: ['npm error Missing script: "' + scriptName + '"', 'npm error', 'npm error To see a list of scripts, run:', 'npm error   npm run'],
    };
  }
  return { stdout: ['', '> ' + pkg.name + '@' + pkg.version + ' ' + scriptName, '> ' + scripts[scriptName], ''], stderr: [] };
}
