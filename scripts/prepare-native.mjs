import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import sharp from 'sharp';

const root = fileURLToPath(new URL('../',import.meta.url));
const platform = process.argv[2];
if (!['android','ios'].includes(platform)) throw new Error('Usage: npm run mobile:android or npm run mobile:ios');
function run(script,args){
  const result=spawnSync(process.execPath,[join(root,script),...args],{cwd:root,stdio:'inherit'});
  if(result.error||result.status!==0)throw result.error||new Error(script+' exited '+result.status);
}
const cli='node_modules/@capacitor/cli/bin/capacitor';
await import('./build-mobile.mjs');
const project=join(root,platform);
let exists=true;
try{await access(project)}catch{exists=false}
if(!exists)run(cli,['add',platform,...(platform==='ios'?['--packagemanager','SPM']:[])]);
const art=join(root,'mobile/artwork');
await mkdir(art,{recursive:true});
const svg=await readFile(join(root,'mobile/icon.svg'),'utf8');
const logo=Buffer.from(svg);
const background='#0b0d13';
await sharp(logo).png().toFile(join(art,'icon-only.png'));
const fgSvg=svg.replace('<rect width="1024" height="1024" fill="#0b0d13"/>','');
const fg=await sharp(Buffer.from(fgSvg)).resize(820,820).png().toBuffer();
await sharp({create:{width:1024,height:1024,channels:4,background:{r:0,g:0,b:0,alpha:0}}}).composite([{input:fg,gravity:'centre'}]).png().toFile(join(art,'icon-foreground.png'));
await sharp({create:{width:1024,height:1024,channels:3,background}}).png().toFile(join(art,'icon-background.png'));
const splashLogo=await sharp(logo).resize(600,600).png().toBuffer();
for(const name of ['splash.png','splash-dark.png']){
  await sharp({create:{width:2732,height:2732,channels:3,background}}).composite([{input:splashLogo,gravity:'centre'}]).png().toFile(join(art,name));
}
run('node_modules/@capacitor/assets/bin/capacitor-assets',['generate','--'+platform,'--assetPath','mobile/artwork']);
if(platform==='android'){
  const activity=join(project,'app/src/main/java/com/danh164/gameshelf/MainActivity.java');
  const java=await readFile(activity,'utf8');
  if(!java.includes('EdgeToEdge.enable')){
    await writeFile(activity,java.replace('import com.getcapacitor.BridgeActivity;','import com.getcapacitor.BridgeActivity;\nimport android.os.Bundle;\nimport androidx.activity.EdgeToEdge;').replace('extends BridgeActivity {}','extends BridgeActivity {\n    @Override public void onCreate(Bundle savedInstanceState) {\n        EdgeToEdge.enable(this);\n        super.onCreate(savedInstanceState);\n    }\n}'));
  }
  const styleFile=join(project,'app/src/main/res/values/styles.xml');
  const style=await readFile(styleFile,'utf8');
  if(!style.includes('windowSplashScreenBackground')){
    await writeFile(styleFile,style.replace('<item name="android:background">@drawable/splash</item>','<item name="android:background">@drawable/splash</item>\n        <item name="windowSplashScreenBackground">#0b0d13</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>'));
  }
}
run(cli,['sync',platform]);
console.log('Native project ready:', project);
