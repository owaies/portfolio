import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdtempSync, rmSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import path from 'node:path'
import ts from 'typescript'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)

test('populated Organic Intelligence cards reflow without covering text or links', () => {
  const temp = mkdtempSync(path.join(tmpdir(), 'portfolio-layout-'))
  // Compile the same server components used by the homepage with the project's JSX runtime.
  const input = readFileSync('components/portfolio-cards.tsx', 'utf8')
  const { outputText } = ts.transpileModule(input, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } })
  const moduleExports = {}
  new Function('require', 'exports', outputText)(require, moduleExports)
  const card = (component, props) => renderToStaticMarkup(React.createElement(component, props))
  const project = { title: 'AI Job Tracker', short_description: 'Track applications and follow up on interviews.', technologies: ['Python'], live_demo_url: '/', github_url: '/', deployment_type: 'deployed' }
  const education = { degree: 'PUC in Science (PCMB)', institution: 'Imperial PU College of Commerce & Science, Shimoga, Karnataka', period: '2021–2023', details: 'Total: 493 · Percentage: 82.17%' }
  const projects = [null, 'data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='18'/%3E'].map(thumbnail => card(moduleExports.ProjectCard, {project: {...project, thumbnail}})).join('')
  const cssRoot = '.next/static'
  const compiled = readdirSync(cssRoot, {recursive:true}).filter(p => p.endsWith('.css')).map(p => readFileSync(path.join(cssRoot,p),'utf8'))
  const layout = readFileSync('app/layout.tsx', 'utf8')
  const publicStyles = Array.from(layout.matchAll(/href="\/(.*?)\.css(?:\?[^"]*)?"/g), m => readFileSync('public/'+m[1]+'.css','utf8'))
  const styles = [...compiled, ...publicStyles].map(s => '<style>'+s+'</style>').join('')
  const fixture = '<main class="target-site"><section id="projects" class="target-section"><div class="target-project-grid">'+projects+'</div></section><section class="target-section"><div class="target-timeline">'+card(moduleExports.EducationCard,{item:education})+'</div></section></main>'
  try {
    for (const width of [320, 768, 1440]) {
      // An iframe gives Chrome an exact CSS viewport even below its minimum window width.
      const checks = `const failures=[]; for(const card of document.querySelectorAll('.portfolio-project')) {
        const rect=s=>card.querySelector(s).getBoundingClientRect()
        if(rect('.portfolio-project-media').bottom > rect('h3').top+1 || rect('p').bottom > rect('.portfolio-project-actions').top+1) failures.push('overlap')
        if(card.getBoundingClientRect().right > innerWidth+1) failures.push('overflow')
      }
      const details=document.querySelector('.education-result')
      if(details.clientWidth < document.querySelector('.portfolio-education').clientWidth * .65) failures.push('narrow result column')
      parent.document.body.dataset.result=failures.join(',') || 'pass'`
      const inner = '<!doctype html>'+styles+'<body data-ui-experience="organic-intelligence">'+fixture+'<script>'+checks+'</script></body>'
      writeFileSync(path.join(temp,'cards.html'),inner)
      writeFileSync(path.join(temp,'index.html'),'<body><iframe width="'+width+'" height="900" src="cards.html"></iframe></body>')
      const html=execFileSync('google-chrome',['--headless','--no-sandbox','--disable-gpu','--allow-file-access-from-files','--virtual-time-budget=1500','--dump-dom','file://'+path.join(temp,'index.html')],{encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:30000})
      assert.match(html,/data-result="pass"/,width+'px: '+html)
    }
  } finally { rmSync(temp,{recursive:true,force:true}) }
})
