(()=>{
 const en=document.documentElement.lang==='en'
 const history=[]
 const files={
  'hello.c':'#include <stdio.h>\nint main(void) { puts("Hello, World!"); return 0; }',
  'README.txt':"Welcome to our F**kin' Site!\n"+(en?'We are always waiting for you to join. The enrollment fee and annual fee are now $810!':'いつでも入信お待ちしております。今なら入会金・年会費が￥114514!')
 }
 const os='C言語教 OS 11.45.14'
 const commands={
  help:()=>['ls   pwd   whoami   uname   date   hello   hist','cat("hello.c")   cat("README.txt")   echo("Hello")'].join('\n'),
  whoami:()=>'guest',pwd:()=>'/home/guest',ls:()=>Object.keys(files).join('   '),
  cat:name=>Object.hasOwn(files,name)?files[name]:'cat: '+name+': No such file or directory',
  uname:()=>os,date:()=>new Date().toString(),echo:text=>text,hello:()=>'Hello, World!',
  history:()=>history.map((line,i)=>String(i+1).padStart(3)+'  '+line).join('\n')
 }
 const mono='background:#080d14;font:600 13px/1.6 Consolas,monospace;padding:3px 0;color:'
 const green=mono+'#83efb3',cyan=mono+'#61eafa',white=mono+'#e2ebfa',pink=mono+'#ff83ce'
 const log=(line,output,style=white)=>console.log('%c guest@cgengokyo%c:~%c$ %s  \n%c %s ',green,cyan,white,line,style,output)
 function shortcut(name,arg){
  const line=arg===undefined?name:name+'('+JSON.stringify(arg)+')'
  history.push(line)
  if(history.length>50)history.shift()
  const result=commands[name==='hist'?'history':name](arg)
  console.log('%c guest@cgengokyo%c:~%c$ %s',green,cyan,white,line)
  return result
 }
 for(const name of ['ls','pwd','whoami','uname','date','hello','help','hist']){
  if(!(name in window))Object.defineProperty(window,name,{configurable:true,get:()=>shortcut(name)})
 }
 for(const name of ['cat','echo']){
  if(!(name in window))Object.defineProperty(window,name,{configurable:true,value:(arg='')=>shortcut(name,String(arg))})
 }
 window.cgengokyo=(text='/help')=>{
  const line=String(text).trim()
  const [cmd,...args]=line.replace(/^\//,'').split(/\s+/)
  history.push(line)
  if(history.length>50)history.shift()
  const ok=Object.hasOwn(commands,cmd)
  log(line,ok?commands[cmd](args.join(' ')):cmd+': command not found',ok?white:pink)
 }
 console.log('%c  C言語教 OS 11.45.14  %c  tty01  ',cyan,pink)
 log('cat("README.txt")',files['README.txt'].replace('\n','\n '),pink)
 console.log('%c guest@cgengokyo%c:~%c$ %chelp %c ▌',green,cyan,white,cyan,green)
})()
