import test from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

test('Parcours du tableau de bord',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'})
  t.after(()=>browser.close())
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(3000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://fonts.googleapis.com/**',r=>r.abort())
  await page.route("http://partflow.test/**",route=>{
    const path=new URL(route.request().url()).pathname
    return route.fulfill({path:"dist"+(path==="/"?"/index.html":path)})
  })
  await page.goto("http://partflow.test/")
  const click=name=>page.getByRole('button',{name,exact:true}).first().click()
  await page.getByText('Vue d’ensemble').waitFor()
  for(const width of [1440,1280,1024,768,390,320]){
    await t.test('Largeur '+width,async()=>{
      await page.setViewportSize({width,height:940})
      await page.waitForTimeout(250)
      if(process.env.CAPTURE)await page.screenshot({path:'/tmp/dashboard'+width+'.png'})
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
    })
  }
  await click('Menu')
  await click('Tableau de bord')
  await click('Changer de thème')
  await page.reload()
  await page.locator('html.dark main').waitFor()
  await page.keyboard.press('Control+k')
  await page.getByRole('textbox').fill('PF-932')
  await page.getByRole('dialog').getByText(/Filtre à huile/).click()
  await page.keyboard.press('Escape')
  await click('Nouvelle vente')
  await page.getByRole('spinbutton').fill('2')
  await click('Valider la vente')
  await page.getByText('75 factures validées').waitFor()
  await page.getByText('57,000 TND',{exact:true}).waitFor()
  await page.getByLabel('Période commerciale').selectOption('1')
  await page.getByText('64 factures validées').waitFor()
  await page.getByLabel('Type de graphique').selectOption('Courbes')
  await page.getByLabel('N-1').check()
  await page.getByText('CA N-1').waitFor()
  await click('Widgets')
  await page.getByLabel('Indicateurs KPI').uncheck()
  await page.keyboard.press('Escape')
  assert.equal(await page.getByText('64 factures validées').count(),0)
  assert.deepEqual(errors,[])
})
