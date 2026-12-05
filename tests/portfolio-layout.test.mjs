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
  const projects = [null, 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='].map(thumbnail => card(moduleExports.ProjectCard, {project: {...project, thumbnail}})).join('')
  const styles = portfolioStyles()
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
      checkViewport(temp, width, 'organic-intelligence', styles, fixture, checks)
    }
  } finally { rmSync(temp,{recursive:true,force:true}) }
})

function portfolioStyles() {
  const cssRoot = '.next/static'
  const compiled = readdirSync(cssRoot, {recursive:true}).filter(p => p.endsWith('.css')).map(p => readFileSync(path.join(cssRoot,p),'utf8'))
  const layout = readFileSync('app/layout.tsx', 'utf8')
  const publicStyles = Array.from(layout.matchAll(/href="\/(.*?)\.css(?:\?[^"]*)?"/g), m => readFileSync('public/'+m[1]+'.css','utf8'))
  return [...compiled, ...publicStyles].map(s => '<style>'+s+'</style>').join('')
}

function checkViewport(temp, width, theme, styles, fixture, checks) {
  const inner = '<!doctype html>'+styles+'<body data-ui-experience="'+theme+'">'+fixture+'<script>'+checks+'</script></body>'
  writeFileSync(path.join(temp,'cards.html'),inner)
  writeFileSync(path.join(temp,'index.html'),'<body><iframe width="'+width+'" height="900" src="cards.html"></iframe></body>')
  const html=execFileSync('google-chrome',['--headless','--no-sandbox','--disable-gpu','--allow-file-access-from-files','--virtual-time-budget=1500','--dump-dom','file://'+path.join(temp,'index.html')],{encoding:'utf8',stdio:['ignore','pipe','ignore'],timeout:30000})
  assert.match(html,/data-result="pass"/,width+'px: '+html)
}

test('Field Notes keeps entries readable and annotations operable across viewport sizes', () => {
  const temp = mkdtempSync(path.join(tmpdir(), 'field-notes-layout-'))
  try {
    const { outputText } = ts.transpileModule(readFileSync('app/field-notes.tsx', 'utf8'), {compilerOptions: {
      module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
    }})
    const exports = {}
    new Function('require','exports',outputText)(require,exports)
    const portrait = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='
    const project = {id:'gesture', title:'Hand Gesture Navigator', thumbnail:portrait, short_description:'Gesture controls', detailed_description:'Track the hand to update the cursor.', technologies:['OpenCV'], created_at:'2026-01-01'}
    const fixture = renderToStaticMarkup(React.createElement(exports.default, {
      content:{hero_subtitle:'AI/ML engineering notebook',contact_email:'hello@example.com'}, portrait, projects:[project],
      skills:[], education:[], experience:[], certificates:[], languages:[], resume:null, unavailable:false,
    }))
    const styles = portfolioStyles()
    const interactionCode = ts.transpileModule(readFileSync('app/notebook-interactions.ts','utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText
    const checks = `const exports={}; ${interactionCode}; exports.bindNotebook(document.querySelector('.field-notes'));
      const errors=[]; const entry=document.querySelector('.fn-entry');
      if(document.documentElement.scrollWidth>innerWidth+1) errors.push('horizontal overflow');
      if(entry.querySelector('.fn-screenshot').getBoundingClientRect().bottom>entry.querySelector('h3').getBoundingClientRect().top+1) errors.push('image overlaps heading');
      entry.querySelector('summary').click();
      if(!entry.querySelector('details').open || !entry.querySelector('li').getBoundingClientRect().height) errors.push('annotation hidden');
      entry.querySelector('.fn-expand').click();
      const viewer=document.querySelector('.fn-viewer');
      if(!viewer.open || !viewer.querySelector('img')) errors.push('screenshot viewer failed');
      viewer.close();
      document.querySelector('.fn-chapters a').click();
      if(location.hash!=='#projects') errors.push('chapter link failed');
      if(!document.querySelector(document.querySelector('.fn-button').getAttribute('href'))) errors.push('missing featured entry');
      parent.document.body.dataset.result=errors.join(',') || 'pass'`
    for(const width of [320,768,1440]) checkViewport(temp,width,'field-notes',styles,fixture,checks)
  } finally { rmSync(temp,{recursive:true,force:true}) }
})
