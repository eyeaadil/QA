import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';

export async function initCommand() {
  console.log(chalk.blue.bold('\n🚀 QA-Tester CLI - Initialization'));
  
  const answers = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'enableCi',
      message: 'Would you like to enable autonomous AI testing on every Pull Request via GitHub Actions?',
      default: true
    }
  ]);

  if (!answers.enableCi) {
    console.log(chalk.gray('Skipping CI/CD integration. You can always run this again later.'));
    return;
  }

  const spinner = ora('Setting up GitHub Actions Workflow...').start();

  const githubDir = path.join(process.cwd(), '.github', 'workflows');
  if (!fs.existsSync(githubDir)) {
    fs.mkdirSync(githubDir, { recursive: true });
  }

  const workflowPath = path.join(githubDir, 'qa-tester.yml');
  const workflowContent = `name: QA-Tester MAS Agent
on: [pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0 # Needed for git diff
          
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Install QA-Tester CLI
        run: npm install -g @qa-tester/cli
        
      - name: Install Playwright Browsers
        run: npx playwright install --with-deps chromium
        
      - name: Run MAS Generation & Testing
        run: qa-tester run --ci
        env:
          QA_TESTER_API: \${{ secrets.QA_TESTER_API }}
          QA_TESTER_API_KEY: \${{ secrets.QA_TESTER_API_KEY }}
`;

  fs.writeFileSync(workflowPath, workflowContent);
  spinner.succeed(`Created ${chalk.green(workflowPath)}`);
  
  console.log(chalk.green.bold('\n✨ Setup Complete!'));
  console.log(chalk.gray('Next steps:'));
  console.log(chalk.gray('1. Commit and push this file to GitHub.'));
  console.log(chalk.red.bold('2. IMPORTANT: You MUST add your API Key to GitHub Secrets.'));
  console.log(chalk.gray('   Go to your repository Settings > Secrets and Variables > Actions.'));
  console.log(chalk.gray('   Add a new secret named: ') + chalk.yellow('QA_TESTER_API_KEY'));
  console.log(chalk.gray('   Paste the API Key from your dashboard as the value.'));
  console.log(chalk.gray('3. GitHub will automatically run the AI testing agent on every PR!\n'));
}
