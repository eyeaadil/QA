#!/usr/bin/env node

import { Command } from 'commander';
import { generateCommand } from './commands/generate.js';
import { agentCommand } from './commands/agent.js';
import { initCommand } from './commands/init.js';
import { runCommand } from './commands/run.js';
import { loginCommand } from './commands/login.js';

const program = new Command();

program
  .name('qa-tester')
  .description('Local AST parser and test generator for QA-Tester (Zero Data Egress)')
  .version('1.0.0');

program
  .command('generate')
  .description('Analyze the local codebase and generate Playwright tests')
  .option('-d, --dir <directory>', 'Directory to analyze', './src')
  .action(async (options) => {
    await generateCommand(options.dir);
  });

program
  .command('agent')
  .description('Run the autonomous AI agent to generate, execute, and auto-heal Playwright tests')
  .option('-d, --dir <directory>', 'Directory to analyze', './src')
  .requiredOption('-u, --url <url>', 'Target base URL to test against (e.g., http://localhost:3000)')
  .action(async (options) => {
    await agentCommand(options.dir, options.url);
  });

program
  .command('init')
  .description('Initialize QA-Tester CI/CD Integration')
  .action(async () => {
    await initCommand();
  });

program
  .command('run')
  .description('Execute Playwright tests and automatically heal any failures')
  .action(async () => {
    await runCommand();
  });

program
  .command('login')
  .description('Authenticate your local CLI with your QA-Tester account')
  .action(async () => {
    await loginCommand();
  });

program.parse(process.argv);
