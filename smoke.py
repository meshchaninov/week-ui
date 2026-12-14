import os, shutil, subprocess, tempfile
from pathlib import Path
chrome=os.getenv('CHROME') or shutil.which('google-chrome') or shutil.which('chromium')
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)/'site'
    shutil.copytree('site',root)
    page=root/'index.html'
    page.write_text(page.read_text()+'''<script>
    function check(value){if(!value)throw Error('check failed on page '+s.page)}
    function fits(){check(document.documentElement.scrollWidth<=innerWidth)}
    document.querySelector('.store').click();
    for(let i=0;i<11;i++){check(s.page===i);fits();document.querySelector('.next').click()}
    setTimeout(()=>{check(s.page===11);fits();check(document.querySelectorAll('.day').length===7);
    if(innerWidth>=1200)check(new Set([...document.querySelectorAll('.day')].map(el=>el.offsetLeft)).size===7);
    document.querySelector('.dish').click();document.querySelector('#cook').click();document.querySelector('#steps').click();fits();week();document.querySelector('#shopping').click();document.querySelector('input[type=checkbox]').click();fits();check(s.done.length===1);document.title='SMOKE_OK'},2500)
    </script>''')
    for width in [1440,390]:
        run=subprocess.run([chrome,'--headless','--disable-gpu','--no-first-run','--user-data-dir='+tmp+'/profile'+str(width),'--window-size='+str(width)+',900','--virtual-time-budget=4500','--dump-dom',page.as_uri()],capture_output=True,timeout=20)
        if b'<title>SMOKE_OK</title>' not in run.stdout:
            print(run.stderr[-250:],run.stdout[:180]);raise SystemExit('failed: '+str(width))
        print('OK',width)
