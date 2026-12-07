const q=new URLSearchParams(location.search);
if(q.get("studioProject")==="native-2c429b6263c76f93"&&q.has("studioVersion")){
  import("./index.js").then(({connectStudio})=>connectStudio({project:"native-2c429b6263c76f93",parentOrigin:"http://127.0.0.1:5783",doc:"/workbench/sdk/README.md",loadVersion:async version=>{
    const url=new URL("http://127.0.0.1:5783/api/project-host-version");url.searchParams.set("project","native-2c429b6263c76f93");url.searchParams.set("version",version);
    const response=await fetch(url,{cache:"no-store"});if(!response.ok)throw Error("工作台未提供该版本。");
    const record=await response.json();document.querySelector("link[data-ui-lab-theme]").disabled=true;return record;
  }}));
}
