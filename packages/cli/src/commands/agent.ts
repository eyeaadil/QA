import { LocalRouteExtractor } from '../analyzer/route-extractor.js';
import axios from 'axios';
import ora from 'ora';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);
const API_URL = process.env.QA_TESTER_API || 'http://localhost:3001';

export async function agentCommand(directory: string, url: string) {
  console.log(chalk.magenta.bold('\n🤖 QA-Tester Autonomous Agent'));
  console.log(chalk.gray(`Analyzing directory: ${directory}`));
  console.log(chalk.gray(`Target URL: ${url}\n`));

  const spinner = ora('Parsing local AST...').start();
  
  try {
    const extractor = new LocalRouteExtractor();
    const routes = await extractor.extractRoutes(directory);
    
    if (routes.length === 0) {
      spinner.fail('No React routes/components found.');
      return;
    }
    spinner.succeed(`Found ${routes.length} potential routes/components.`);

    const testsDir = path.join(process.cwd(), 'e2e');
    if (!fs.existsSync(testsDir)) {
      fs.mkdirSync(testsDir, { recursive: true });
    }

    for (const route of routes) {
      const testName = route.route.replace('/', '') || 'index';
      const filePath = path.join(testsDir, `${testName}.spec.ts`);
      
      console.log(chalk.blue.bold(`\n▶ Working on route: ${route.route}`));

      let testCode = '';

      // Check if test already exists
      if (fs.existsSync(filePath)) {
        testCode = fs.readFileSync(filePath, 'utf-8');
        console.log(chalk.gray(`  Loaded existing test from ${filePath}`));
      } else {
        const genSpinner = ora('Generating initial Playwright test...').start();
        try {
          const response = await axios.post(`${API_URL}/cli/generate`, { routeContext: route });
          testCode = response.data.testCode;
          fs.writeFileSync(filePath, testCode);
          genSpinner.succeed('Initial test generated.');
        } catch (err: any) {
          genSpinner.fail(`Failed to generate test: ${err.message}`);
          continue;
        }
      }

      // Autonomous Healing Loop
      const MAX_RETRIES = 3;
      let passed = false;

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        const execSpinner = ora(`[Attempt ${attempt}/${MAX_RETRIES}] Running test in Playwright...`).start();
        
        try {
          // Add PLAYWRIGHT_TEST_BASE_URL to environment so Playwright can use it if configured
          // We will run the test and capture stdout/stderr. If it throws, the catch block catches the exit code.
          await execAsync(`npx playwright test ${filePath} --reporter=json`, {
             env: { ...process.env, PLAYWRIGHT_TEST_BASE_URL: url }
          });
          execSpinner.succeed(chalk.green('Test passed successfully!'));
          passed = true;
          break; // Test passed, exit the healing loop!
        } catch (execError: any) {
          execSpinner.fail(chalk.red('Test failed.'));
          
          if (attempt === MAX_RETRIES) {
             console.log(chalk.red.bold(`  ❌ Max retries reached for ${route.route}. Moving on.`));
             break;
          }

          const healSpinner = ora('Sending error logs to AI Debugger for auto-healing...').start();
          
          try {
             // execError.stdout contains the JSON if we used --reporter=json
             // but if it completely crashes, it might be in stderr. Let's just pass the raw output.
             const errorLog = execError.stdout || execError.stderr || execError.message;

             const response = await axios.post(`${API_URL}/cli/heal`, {
                testCode,
                errorLog,
                routeContext: route
             });

             testCode = response.data.testCode;
             fs.writeFileSync(filePath, testCode);
             healSpinner.succeed('Test code healed and overwritten.');
          } catch (healError: any) {
             healSpinner.fail(`AI Debugger failed to heal: ${healError.message}`);
             break;
          }
        }
      }
      
      if (passed) {
         console.log(chalk.green(`  ✔ Route ${route.route} is secured.`));
      }

      // Sync results to the Dashboard
      const syncSpinner = ora('Syncing results to Dashboard...').start();
      try {
         // Assuming we are in a local git repo or just use the current folder name
         const projectName = path.basename(process.cwd());
         
         await axios.post(`${API_URL}/runs/sync`, {
            projectName,
            route: route.route,
            testName,
            status: passed ? 'passed' : 'failed',
            errorLog: passed ? null : 'Failed after max retries.', // We could pass the last execError if we stored it
            baseUrl: url
         });
         syncSpinner.succeed('Results synced to Dashboard.');
      } catch (syncError: any) {
         syncSpinner.fail(`Failed to sync results: ${syncError.message}`);
      }
    }

    console.log(chalk.magenta.bold('\n✨ Agent finished all routes!'));
    
  } catch (error: any) {
    spinner.fail(`Agent crashed: ${error.message}`);
  }
}
