import { runValidationMatrix } from './ui/searchUI.js';
import { setupSiteShell } from './ui/siteShell.js';

setupSiteShell('theory');

document.querySelector('#run-validation').addEventListener('click', () => {
  const output = document.querySelector('#validation-output');
  const result = runValidationMatrix();
  const passed = result.failures.length === 0;
  output.textContent = passed ? `${result.total} / ${result.total} APROVADOS` : `FALHAS: ${result.failures.join(', ')}`;
  output.className = passed ? 'success' : 'failure';
});
