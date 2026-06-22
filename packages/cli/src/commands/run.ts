import { execSync } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs';
import path from 'path';
import axios from 'axios';
import { generateCommand } from './generate.js';
import { getApiKey } from './login.js';

const API_URL = process.env.QA_TESTER_API || 'http://localhost:3001';

function printReport(riskLevel: string, affectedRoutes: string[], generated: number, passed: number, failed: number, rootCause: string, autoHealed: boolean) {
  const report = `
==============================
   QA Agent Final Report
==============================
Risk Level: ${riskLevel === 'High' ? chalk.red('High') : riskLevel === 'Medium' ? chalk.yellow('Medium') : chalk.green('Low')}

Affected Routes:
${affectedRoutes.map(r => `- ${r}`).join('\n')}

Generated Tests: ${generated}
Passed: ${passed}
Failed: ${failed}

Root Cause Diagnosis:
${rootCause || 'N/A'}

Auto-Healed: ${autoHealed ? chalk.green('Yes') : chalk.red('No')}
==============================
`;
  console.log(report);

  if (process.env.GITHUB_ACTIONS && process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.replace(/\x1B\[\d+m/g, '')); // Strip ansi
  }
}

export async function runCommand(directory: string = process.cwd()) {
  console.log(chalk.blue.bold('\n🚀 QA-Tester CLI - Test Execution & Auto-Healing'));
  
  const apiKey = getApiKey();
  if (!apiKey) {
    console.log(chalk.red.bold('❌ Error: API Key not found.'));
    console.log(chalk.gray('Please run `qa-tester login` to authenticate, or set the QA_TESTER_API_KEY environment variable.'));
    process.exit(1);
  }

  // Phase 1: Generation
  const genMetrics = await generateCommand(directory);
  const riskLevel = genMetrics?.riskLevel || 'Unknown';
  const affectedRoutes = genMetrics?.affectedRoutes || [];
  const testsGenerated = genMetrics?.testsGenerated || 0;

  // Phase 2: Execution & Healing
  let attempts = 0;
  const maxAttempts = 3;
  let passed = 0;
  let failed = testsGenerated > 0 ? testsGenerated : 1; // Default to at least 1 for display if running existing
  let rootCause = '';
  let autoHealed = false;

  while (attempts < maxAttempts) {
    attempts++;
    console.log(chalk.gray(`\n[Attempt ${attempts}/${maxAttempts}] Running Playwright tests...`));
    
    try {
      // Run playwright and force output to terminal
      execSync('npx playwright test', { stdio: 'inherit' });
      console.log(chalk.green.bold('\n✨ All tests passed successfully!'));
      passed = failed; // All passed
      failed = 0;
      printReport(riskLevel, affectedRoutes, testsGenerated, passed, failed, rootCause, autoHealed);
      return; // Success, break the loop
    } catch (error: any) {
      console.log(chalk.red.bold('\n❌ Tests failed. Initiating Autonomous Healing...'));
      
      const spinner = ora('Analyzing failure logs...').start();
      
      // Since stdio was inherited, error.stdout is null. We need to run it again silently to capture the log, 
      // or we can run with a reporter to save to a file. Let's run silently to get the error log.
      let errorLog = '';
      try {
         execSync('npx playwright test', { stdio: 'pipe' });
      } catch (e: any) {
         errorLog = e.stdout ? e.stdout.toString() : e.message;
      }

      // Simple heuristic to find the failed spec file from the log
      const match = errorLog.match(/(.*\.spec\.ts)/);
      if (!match) {
        spinner.fail('Could not identify the broken .spec.ts file from the error log. Manual intervention required.');
        console.error(errorLog);
        process.exit(1);
      }

      const brokenFilePath = match[1].trim();
      const fullPath = path.resolve(process.cwd(), brokenFilePath);
      
      if (!fs.existsSync(fullPath)) {
        spinner.fail(`Identified broken file ${brokenFilePath}, but it does not exist at ${fullPath}.`);
        process.exit(1);
      }

      const brokenCode = fs.readFileSync(fullPath, 'utf8');
      
      spinner.text = `Contacting MAS Healing Swarm for ${chalk.yellow(brokenFilePath)}...`;
      
      try {
        const response = await axios.post(`${API_URL}/mas/heal`, {
          errorLog,
          brokenCode
        }, {
          headers: {
            'Authorization': `Bearer ${apiKey}`
          }
        });

        const { fixedCode, diagnosis } = response.data;
        
        spinner.succeed('Received fix from Healing Swarm.');
        console.log(chalk.magenta('Diagnosis: ') + diagnosis);
        rootCause = diagnosis;
        autoHealed = true;
        
        fs.writeFileSync(fullPath, fixedCode);
        console.log(chalk.green(`✓ Overwrote ${brokenFilePath} with healed code.`));
        
        console.log(chalk.gray('Restarting execution loop...'));
      } catch (healError: any) {
        spinner.fail(`Healing Swarm failed to process the request: ${healError.response?.data?.error || healError.message}`);
        printReport(riskLevel, affectedRoutes, testsGenerated, passed, failed, rootCause, autoHealed);
        process.exit(1);
      }
    }
  }

  console.log(chalk.red.bold(`\n❌ Failed to heal tests after ${maxAttempts} attempts. Aborting.`));
  printReport(riskLevel, affectedRoutes, testsGenerated, passed, failed, rootCause, autoHealed);
  process.exit(1);
}
