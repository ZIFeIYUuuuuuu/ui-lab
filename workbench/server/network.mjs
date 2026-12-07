import {spawnSync} from 'node:child_process';

// The macOS GUI and its child CLI do not always inherit the same proxy.
export function cliEnvironment(){
  const env={...process.env};
  if(process.platform!=='darwin'||env.HTTPS_PROXY||env.https_proxy)return env;
  const config=spawnSync('/usr/sbin/scutil',['--proxy'],{encoding:'utf8'}).stdout||'';
  const get=name=>config.match(new RegExp('^\\s*'+name+' : (\\S+)','m'))?.[1];
  const host=get('HTTPSProxy'),port=get('HTTPSPort');
  if(get('HTTPSEnable')==='1'&&host&&/^\d+$/.test(port||'')){
    env.HTTPS_PROXY='http://'+host+':'+port;
    env.HTTP_PROXY=env.HTTPS_PROXY;
    env.NO_PROXY=env.NO_PROXY||'localhost,127.0.0.1,::1';
  }
  return env;
}
