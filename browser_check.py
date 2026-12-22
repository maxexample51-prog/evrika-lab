from playwright.sync_api import sync_playwright
from pathlib import Path
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 for width in [380,1100]:
  p=b.new_page(viewport={'width':width,'height':865},offline=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.set_default_timeout(3200)
  p.goto(Path('index.html').resolve().as_uri())
  assert '#10' in p.inner_text('#found')
  p.select_option('#mode','main')
  assert '#10' not in p.inner_text('#found')
  p.select_option('#mode','split')
  p.click('#toBank')
  row=['Архив звуков','Проверили частоты','Дельфины распознают новый сигнал','<b>Личный тест</b>']
  for name,item in zip(['title','outcome','note','src'],row):p.fill('#'+name,item)
  p.click('#add button:first-child')
  assert p.locator('#library article').count()==17
  p.reload();p.click('[data-tab=bank]')
  assert p.locator('#library article').count()==17
  p.uncheck('#demo')
  assert p.locator('#library article').count()==1
  with p.expect_download() as downloaded:p.click('#save')
  path=downloaded.value.path()
  assert json.loads(path.read_text())==[row]
  p.get_by_text('Удалить',exact=True).click()
  assert p.locator('#library article').count()==0
  for _ in range(2):p.set_input_files('#file',{'name':'backup.json','mimeType':'application/json','buffer':path.read_bytes()})
  p.locator('#library article').first.wait_for()
  assert p.locator('#library article').count()==1
  p.get_by_text('Изменить',exact=True).click();p.fill('#title','Море');p.click('#add button:first-child')
  p.click('[data-tab=find]');p.fill('#question','дельфины');p.click('#go')
  assert 'Море' in p.inner_text('#found') and p.locator('#found b').count()==0
  p.click('[data-tab=study]');p.click('#rerun')
  assert p.locator('#cases details').count()==4
  p.uncheck('#errors')
  assert p.locator('#cases details').count()==24
  p.locator('#cases summary').first.click()
  for tab in ['bank','find','study']:
   p.click('[data-tab='+tab+']')
   assert p.evaluate('document.documentElement.scrollWidth')<=width
  assert not errors,errors
  print(width,'OK')
 b.close()
