import { Project, SourceFile, SyntaxKind } from 'ts-morph';

export interface ExtractedRoute {
  route: string;
  elements: string[];
  forms: string[];
}

export class LocalRouteExtractor {
  private project: Project;

  constructor() {
    this.project = new Project({
      compilerOptions: {
        allowJs: true,
        jsx: 1 // React
      }
    });
  }

  async extractRoutes(directory: string): Promise<ExtractedRoute[]> {
    this.project.addSourceFilesAtPaths(`${directory}/**/*.{tsx,jsx}`);
    const sourceFiles = this.project.getSourceFiles();
    const routes: ExtractedRoute[] = [];

    for (const file of sourceFiles) {
      const fileName = file.getBaseNameWithoutExtension();
      
      // Heuristic: Capitalized file names are usually routes/pages in React
      if (/^[A-Z]/.test(fileName)) {
        const routeStr = `/${fileName}`;
        const elements = this.extractElements(file);
        const forms = this.extractForms(file);

        routes.push({
          route: routeStr,
          elements,
          forms
        });
      }
    }

    return routes;
  }

  private extractElements(file: SourceFile): string[] {
    const elements: string[] = [];
    const jsxElements = file.getDescendantsOfKind(SyntaxKind.JsxElement);
    const jsxSelfClosing = file.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement);
    
    [...jsxElements, ...jsxSelfClosing].forEach(element => {
      // Look for id or data-testid
      const openingElement = element.getKind() === SyntaxKind.JsxElement 
        ? element.asKind(SyntaxKind.JsxElement)!.getOpeningElement()
        : element.asKind(SyntaxKind.JsxSelfClosingElement)!;
        
      for (const attr of openingElement.getAttributes()) {
        if (attr.getKind() === SyntaxKind.JsxAttribute) {
          const jsxAttr = attr.asKind(SyntaxKind.JsxAttribute)!;
          const name = jsxAttr.getNameNode().getText();
          if (name === 'id' || name === 'data-testid') {
            const initializer = jsxAttr.getInitializer();
            if (initializer && initializer.getKind() === SyntaxKind.StringLiteral) {
              elements.push(initializer.getText().replace(/["']/g, ''));
            }
          }
        }
      }
    });

    return elements;
  }

  private extractForms(file: SourceFile): string[] {
    const forms: string[] = [];
    const jsxElements = file.getDescendantsOfKind(SyntaxKind.JsxElement);
    
    jsxElements.forEach(element => {
      if (element.getOpeningElement().getTagNameNode().getText() === 'form') {
        let formId = 'anonymous-form';
        for (const attr of element.getOpeningElement().getAttributes()) {
           if (attr.getKind() === SyntaxKind.JsxAttribute) {
              const name = attr.asKind(SyntaxKind.JsxAttribute)!.getNameNode().getText();
              if (name === 'id' || name === 'name') {
                 formId = attr.asKind(SyntaxKind.JsxAttribute)!.getInitializer()?.getText().replace(/["']/g, '') || formId;
              }
           }
        }
        forms.push(formId);
      }
    });

    return forms;
  }
}
