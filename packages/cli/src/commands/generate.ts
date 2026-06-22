import { LocalRouteExtractor } from '../analyzer/route-extractor.js';
import axios from 'axios';
import ora from 'ora';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { getApiKey } from './login.js';

const API_URL = process.env.QA_TESTER_API || 'http://localhost:3001';

export async function generateCommand(directory: string) {
  console.log(chalk.blue.bold('\n🚀 QA-Tester CLI - Zero Data Egress Mode'));

  const apiKey = getApiKey();
  if (!apiKey) {
    console.log(chalk.red.bold('❌ Error: API Key not found.'));
    console.log(chalk.gray('Please run `qa-tester login` to authenticate, or set the QA_TESTER_API_KEY environment variable.'));
    return { riskLevel: 'Unknown', affectedRoutes: [], testsGenerated: 0 };
  }

  console.log(chalk.gray(`Analyzing directory: ${directory}\n`));

  const spinner = ora('Parsing local AST to extract routes and UI elements...').start();
  
  try {
    const extractor = new LocalRouteExtractor();
    const routes = await extractor.extractRoutes(directory);
    
    if (routes.length === 0) {
      spinner.fail('No React routes/components found.');
      return { riskLevel: 'Low', affectedRoutes: [], testsGenerated: 0 };
    }
    
    let diff = '';
    try {
      diff = execSync('git diff').toString();
      if (!diff) {
         console.log(chalk.gray('  No git diff found. Analyzing all routes...'));
      }
    } catch (e) {
      console.log(chalk.gray('  Git not initialized or no diff available. Analyzing all routes...'));
    }

    spinner.succeed(`Found ${routes.length} potential routes/components.`);
    console.log(chalk.gray('  Sending AST and Git Diff to MAS Backend...'));

    const testsDir = path.join(process.cwd(), 'e2e');
    if (!fs.existsSync(testsDir)) {
      fs.mkdirSync(testsDir, { recursive: true });
    }

    let existingTests: string[] = [];
    try {
      existingTests = fs.readdirSync(testsDir).filter(f => f.endsWith('.spec.ts'));
    } catch (e) {
      console.log(chalk.gray('  Could not read existing tests.'));
    }

    const genSpinner = ora(`Generating Playwright tests via AI Swarm...`).start();
      
    try {
      const response = await axios.post(`${API_URL}/mas/generate`, {
        diff,
        astMetadata: routes,
        existingTests
      }, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      const tests = response.data.tests;
      const riskLevel = response.data.riskLevel || 'Medium';
      const affectedRoutes = response.data.affectedRoutes || [];
      
      if (!tests || tests.length === 0) {
         genSpinner.info('No tests needed to be generated based on diff.');
         return { riskLevel, affectedRoutes, testsGenerated: 0 };
      } else {
         genSpinner.succeed(`Generated ${tests.length} tests via AI Swarm!`);
         for (const test of tests) {
           const testName = test.route.replace('/', '') || 'index';
           const filePath = path.join(testsDir, `${testName}.spec.ts`);
           fs.writeFileSync(filePath, test.code);
           console.log(`  ${chalk.green('✓')} Wrote ${filePath}`);
         }
         return { riskLevel, affectedRoutes, testsGenerated: tests.length };
      }
    } catch (err: any) {
      genSpinner.fail(`Failed to generate tests: ${err.response?.data?.error || err.message}`);
      return { riskLevel: 'Unknown', affectedRoutes: [], testsGenerated: 0 };
    }
    
  } catch (error: any) {
    spinner.fail(`Analysis failed: ${error.message}`);
    return { riskLevel: 'Unknown', affectedRoutes: [], testsGenerated: 0 };
  }
}
